#!/usr/bin/env python3
"""AI资讯 同步脚本：读多维表格来源 → 抓取 RSS → 过滤/分类/去重 → 写回多维表格 → 导出前台 JSON。

用法：
  python3 sync.py            # 全量同步 + 导出
  python3 sync.py --export   # 仅从多维表格导出前台 JSON
依赖：lark-cli（已登录）、feedparser、python-dateutil
"""
import hashlib
import html
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import feedparser
from dateutil import parser as dateparser

BASE = "GZwZbPvxMavWjLsLxPvcyYtunob"
HERE = os.path.dirname(os.path.abspath(__file__))
APP_PUBLIC = os.path.join(HERE, "..", "ai-news-app", "public", "data")
STATE_DIR = os.path.join(HERE, ".state")
os.makedirs(STATE_DIR, exist_ok=True)
os.makedirs(APP_PUBLIC, exist_ok=True)

CATEGORIES = ["大模型·产品动态", "AI工具教程与测评", "开源项目与论文", "行业融资与政策"]

# 需要包含 AI 相关词才会被收录（对综合类来源生效；AI 专题来源默认视为相关）
AI_WORDS = [
    r"\bAI\b", "人工智能", "大模型", r"\bLLM\b", r"\bGPT", "ChatGPT", "OpenAI", "Anthropic", r"\bClaude\b",
    r"\bGemini\b", "Antigravity", "反重力", "DeepSeek", "智能体", r"\bAgent", "机器学习", "Machine Learning", "生成式", r"\bAIGC\b",
    "文心", "通义", "千问", "Kimi", "智谱", r"\bGLM\b", "Sora", "文生图", "文生视频", "Midjourney",
    "即梦", "可灵", "NVIDIA", "英伟达", "算力", "芯片", "推理模型", "多模态", "机器人",
]
AI_RE = re.compile("|".join(AI_WORDS), re.IGNORECASE)

# 栏目关键词（命中计分，最高者胜；平分用来源默认栏目）
CAT_WORDS = {
    "行业融资与政策": ["融资", "亿元", "估值", "收购", "并购", "投资", "IPO", "上市", "政策", "监管", "法案", "合规",
                 "禁令", "出口管制", "反垄断", "罚款", "funding", "raises", "acquisition", "regulation", "ban"],
    "开源项目与论文": ["开源", "GitHub", "arXiv", "论文", "研究", "框架", "权重", "Hugging Face", "HuggingFace", "仓库",
                 "star", "benchmark", "训练", "推理", "模型架构", "论文解读", "paper", "open-source", "open source"],
    "AI工具教程与测评": ["教程", "测评", "评测", "实测", "提示词", "prompt", "怎么用", "如何用", "使用技巧", "上手",
                  "对比", "体验", "工具", "效率", "拆解", "玩法", "保姆级", "指南", "hands-on", "review", "tutorial"],
    "大模型·产品动态": ["大模型", "LLM", "GPT", "ChatGPT", "Claude", "Gemini", "OpenAI", "Anthropic", "DeepSeek",
                 "文心", "通义", "千问", "Kimi", "智谱", "GLM", "豆包", "Sora", "发布", "推出", "上线", "新版",
                 "智能体", "Agent", "Copilot", "硬件", "眼镜", "手机", "launch", "release", "announce"],
}

MAX_PER_SOURCE = 40
SUMMARY_LEN = 120
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"


# ---------- lark-cli 封装 ----------
def lark(args, expect_ok=True):
    cmd = ["lark-cli", *args, "--as", "user", "--format", "json"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    out = (r.stdout or "").strip() or (r.stderr or "").strip()
    try:
        data = json.loads(out)
    except json.JSONDecodeError:
        raise RuntimeError(f"lark-cli 非 JSON 输出: {out[:500]}")
    if expect_ok and not data.get("ok"):
        raise RuntimeError(f"lark-cli 失败: {json.dumps(data.get('error'), ensure_ascii=False)[:800]}")
    return data


def list_records(table, fields, page=200):
    """按字段投影读取整表，返回 [{field: value, '_id': record_id}]"""
    rows, offset = [], 0
    while True:
        args = ["base", "+record-list", "--base-token", BASE, "--table-id", table,
                "--limit", str(page), "--offset", str(offset)]
        for f in fields:
            args += ["--field-id", f]
        d = lark(args)["data"]
        names = d["fields"]
        for rid, row in zip(d.get("record_id_list", []), d["data"]):
            rec = {names[i]: row[i] if i < len(row) else None for i in range(len(names))}
            rec["_id"] = rid
            rows.append(rec)
        if not d.get("has_more") or not d["data"]:
            break
        offset += len(d["data"])
    return rows


def unwrap(v):
    """单元格取值：select/多值 → 首项；URL 文本 '[u](u)' → u；其余原样"""
    if isinstance(v, list):
        v = v[0] if v else None
    if isinstance(v, str):
        m = re.match(r"^\[(.*)\]\((.*)\)$", v)
        if m:
            return m.group(2)
    return v


def batch_create(table, records):
    for i in range(0, len(records), 100):
        chunk = records[i:i + 100]
        lark(["base", "+record-batch-create", "--base-token", BASE, "--table-id", table,
              "--json", json.dumps({"create_records": chunk}, ensure_ascii=False)])


def batch_update(table, updates):
    """updates: [{"record_id":..., "fields": {...}}]"""
    for i in range(0, len(updates), 100):
        chunk = updates[i:i + 100]
        lark(["base", "+record-batch-update", "--base-token", BASE, "--table-id", table,
              "--json", json.dumps({"update_records": chunk}, ensure_ascii=False)])


# ---------- 工具 ----------
def strip_html(s):
    if not s:
        return ""
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def make_summary(entry):
    text = strip_html(getattr(entry, "summary", "") or getattr(entry, "description", ""))
    text = re.sub(r"^arXiv:\S+\s+Announce Type:\s+\w+\s+Abstract:\s*", "", text)
    if not text:
        text = strip_html(getattr(entry, "title", "") or "")
    return text[:SUMMARY_LEN]


def classify(title, summary, default_cat):
    text = f"{title} {summary}"
    scores = {}
    for cat, words in CAT_WORDS.items():
        scores[cat] = sum(1 for w in words if w.lower() in text.lower())
    best = max(scores.items(), key=lambda kv: kv[1])
    return best[0] if best[1] > 0 else default_cat


def parse_date(entry):
    for attr in ("published", "updated"):
        raw = getattr(entry, attr, None)
        if not raw:
            continue
        try:
            dt = dateparser.parse(raw)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt
        except Exception:
            continue
    return datetime.now(timezone.utc)


def norm_hash(title, link):
    t = re.sub(r"[\s\W_]+", "", (title or "").lower())
    return hashlib.sha1((t or link).encode("utf-8")).hexdigest()


def fetch_feed(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=25) as resp:
        raw = resp.read()
    return feedparser.parse(raw)


def load_state(key):
    p = os.path.join(STATE_DIR, f"{key}.json")
    if os.path.exists(p):
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    return None


def save_state(key, value):
    with open(os.path.join(STATE_DIR, f"{key}.json"), "w", encoding="utf-8") as f:
        json.dump(value, f, ensure_ascii=False, indent=1)


# ---------- 主流程 ----------
def sync():
    started = time.time()
    sources = list_records("来源", ["名称", "类型", "地址", "默认栏目", "启用"])
    existing = list_records("文章", ["内容哈希", "原文链接", "标题"])
    seen_hash = {unwrap(r.get("内容哈希")) for r in existing if r.get("内容哈希")}
    seen_url = {unwrap(r.get("原文链接")) for r in existing if r.get("原文链接")}
    seen_title = {re.sub(r"[\s\W_]+", "", (unwrap(r.get("标题")) or "").lower()) for r in existing}

    now_ms = int(time.time() * 1000)
    new_records, stats, failures = [], [], []
    for src in sources:
        name = unwrap(src.get("名称"))
        url = unwrap(src.get("地址"))
        enabled = bool(src.get("启用"))
        default_cat = unwrap(src.get("默认栏目")) or CATEGORIES[0]
        if not enabled or not url:
            continue
        dedicated = name in ("量子位", "OpenAI", "HuggingFace Blog", "arXiv cs.AI", "The Verge AI", "雷锋网")
        added = dup = skipped = 0
        try:
            feed = fetch_feed(url)
            limit = 20 if name.startswith("arXiv") else MAX_PER_SOURCE
            entries = list(feed.entries)[:limit]
            for e in entries:
                title = strip_html(getattr(e, "title", "") or "")
                link = getattr(e, "link", "") or ""
                if not title or not link:
                    continue
                summary = make_summary(e)
                if not dedicated and not AI_RE.search(f"{title} {summary}"):
                    skipped += 1
                    continue
                h = norm_hash(title, link)
                tkey = re.sub(r"[\s\W_]+", "", title.lower())
                if h in seen_hash or link in seen_url or tkey in seen_title:
                    dup += 1
                    continue
                seen_hash.add(h); seen_url.add(link); seen_title.add(tkey)
                dt = parse_date(e)
                cover = ""
                for m in re.finditer(r'<img[^>]+src="([^"]+)"', getattr(e, "summary", "") or "", re.I):
                    cover = m.group(1); break
                new_records.append({
                    "标题": title,
                    "摘要": summary,
                    "栏目": [classify(title, summary, default_cat)],
                    "来源": name,
                    "原文链接": link,
                    "发布时间": int(dt.timestamp() * 1000),
                    "状态": ["已发布"],
                    "置顶": False,
                    "内容哈希": h,
                    "封面图": cover,
                    "阅读数": 0,
                    "_default_cat": default_cat,
                })
                added += 1
            stats.append((src["_id"], f"抓取 {len(entries)} 条，新增 {added}，重复 {dup}，非AI跳过 {skipped}", True))
        except Exception as ex:  # noqa: BLE001
            failures.append(name)
            stats.append((src["_id"], f"失败：{ex}", False))

    if new_records:
        try:
            import translate as T
            idx = [i for i, r in enumerate(new_records)
                   if not T.is_chinese(r["标题"]) or not T.is_chinese(r["摘要"])]
            if idx:
                print(f"[translate] 本次新增 {len(idx)} 篇为英文，翻译中…")
                titles = T.translate_many([new_records[i]["标题"] for i in idx], log=print)
                summaries = T.translate_many([new_records[i]["摘要"] for i in idx], log=print)
                for i, t, s in zip(idx, titles, summaries):
                    rec = new_records[i]
                    rec["原文标题"] = rec["标题"]
                    rec["原文摘要"] = rec["摘要"]
                    rec["标题"] = t[:200]
                    rec["摘要"] = s[:500]
                    rec["栏目"] = [classify(t, s, rec.pop("_default_cat", CATEGORIES[0]))]
        except Exception as ex:  # noqa: BLE001  翻译失败不影响入库
            print(f"[translate] 跳过翻译：{ex}")
        for r in new_records:
            r.pop("_default_cat", None)
        batch_create("文章", new_records)
    batch_update("来源", [{
        "record_id": rid,
        "fields": {"最后同步": now_ms, "最后错误": None if ok else msg},
    } for rid, msg, ok in stats])

    total_added = len(new_records)
    batch_create("同步日志", [{
        "开始时间": int(started * 1000), "结束时间": int(time.time() * 1000),
        "新增": total_added, "去重跳过": sum(int(re.search(r"重复 (\d+)", m).group(1)) for _, m, ok in stats if ok and re.search(r"重复 (\d+)", m)),
        "失败": len(failures), "说明": "；".join(m for _, m, _ in stats)[:2000] or "无",
    }])
    print(f"[sync] 来源 {len(sources)}，新增 {total_added}，失败 {len(failures)} {failures}")
    return total_added


def export():
    rows = list_records("文章", ["标题", "摘要", "栏目", "来源", "原文链接", "发布时间", "状态", "置顶", "封面图", "阅读数"])
    articles = []
    for r in rows:
        if unwrap(r.get("状态")) != "已发布":
            continue
        ms = r.get("发布时间")
        try:
            dt = datetime.fromtimestamp(ms / 1000, tz=timezone.utc) if isinstance(ms, (int, float)) else datetime.now(timezone.utc)
        except Exception:
            dt = datetime.now(timezone.utc)
        articles.append({
            "id": r["_id"],
            "title": unwrap(r.get("标题")) or "",
            "summary": unwrap(r.get("摘要")) or "",
            "category": unwrap(r.get("栏目")) or CATEGORIES[0],
            "source": unwrap(r.get("来源")) or "",
            "url": unwrap(r.get("原文链接")) or "",
            "published_at": dt.isoformat(),
            "cover": unwrap(r.get("封面图")) or "",
            "is_top": bool(r.get("置顶")),
            "views": r.get("阅读数") or 0,
        })
    ordered = [a for a in articles if a["is_top"]] + sorted([a for a in articles if not a["is_top"]], key=lambda a: a["published_at"], reverse=True)

    src_rows = list_records("来源", ["名称", "地址", "启用"])
    sources = [{"name": unwrap(s.get("名称")), "url": unwrap(s.get("地址"))} for s in src_rows if s.get("启用")]

    data = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "categories": CATEGORIES,
        "articles": ordered,
        "sources": sources,
    }
    out = os.path.join(APP_PUBLIC, "articles.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"[export] 文章 {len(ordered)} 篇 → {out}")


if __name__ == "__main__":
    if "--export" not in sys.argv:
        sync()
    export()
