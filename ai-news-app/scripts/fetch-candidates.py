#!/usr/bin/env python3
"""Tiered zero-token RSS/Atom & HN candidate scanner for Next AI 2.1."""

import argparse
import html
import json
import os
import re
import socket
import ssl
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from pathlib import Path
import feedparser

AI_WHITELIST_RE = re.compile(
    r"(openai|anthropic|claude|gemini|deepmind|grok|xai|gpt|chatgpt|codex|sora|deepseek|qwen|千问|"
    r"minimax|llama|meta ai|mistral|cohere|hugging\s?face|cursor|windsurf|agent|智能体|大模型|模型|"
    r"推理|算力|gpu|tpu|nvidia|英伟达|amd|芯片|ai|llm|transformer|moe|rlhf|benchmark|开源)",
    re.I,
)

# (name, url, max_per_feed, require_ai_filter)
TIER1_FEEDS = [
    ("OpenAI News", "https://openai.com/news/rss.xml", 8, False),
    ("OpenAI Engineering", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_openai_engineering.xml", 6, False),
    ("OpenAI Research", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_openai_research.xml", 6, False),
    ("OpenAI Developer", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_openai_developer.xml", 6, False),
    ("Anthropic News", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_anthropic_news.xml", 8, False),
    ("Anthropic Research", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_anthropic_research.xml", 6, False),
    ("Anthropic Engineering", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_anthropic_engineering.xml", 6, False),
    ("Claude Blog", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_claude.xml", 6, False),
    ("Claude Changelog", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_claude_changelog.xml", 6, False),
    ("Google DeepMind", "https://deepmind.google/blog/rss.xml", 8, False),
    ("Google AI Blog", "https://blog.google/technology/ai/rss/", 8, False),
]

TIER2_FEEDS = [
    ("xAI News", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_xainews.xml", 6, False),
    ("Meta AI", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_meta_ai.xml", 5, False),
    ("Mistral AI", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_mistral.xml", 5, False),
    ("Cohere", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_cohere.xml", 5, False),
    ("Cursor Blog", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_cursor.xml", 5, False),
    ("Windsurf Blog", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_windsurf_blog.xml", 5, False),
    ("Ollama Blog", "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_ollama.xml", 5, False),
    ("HuggingFace Blog", "https://huggingface.co/blog/feed.xml", 6, False),
]

TIER3_FEEDS = [
    ("Simon Willison", "https://simonwillison.net/atom/everything/", 10, False),
    ("The Decoder", "https://the-decoder.com/feed/", 10, False),
    ("The Verge AI", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", 10, False),
    ("TechCrunch AI", "https://techcrunch.com/category/artificial-intelligence/feed/", 10, False),
    ("VentureBeat AI", "https://venturebeat.com/category/ai/feed/", 8, True),
    ("MIT Tech Review AI", "https://www.technologyreview.com/topic/artificial-intelligence/feed", 6, False),
    ("arXiv cs.AI", "https://rss.arxiv.org/rss/cs.AI", 8, False),
    ("NVIDIA Blog", "https://blogs.nvidia.com/feed/", 6, True),
    ("量子位", "https://www.qbitai.com/feed", 10, True),
    ("机器之心", "https://www.jiqizhixin.com/rss", 8, True),
]

TAG_RE = re.compile(r"<[^>]+>")
SPACE_RE = re.compile(r"\s+")


def maybe_enable_local_proxy():
    if any(k in os.environ for k in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY")):
        return
    try:
        with socket.create_connection(("127.0.0.1", 7890), timeout=0.3):
            os.environ["http_proxy"] = "http://127.0.0.1:7890"
            os.environ["https_proxy"] = "http://127.0.0.1:7890"
    except OSError:
        pass


def clean_text(raw: str, limit: int = 120) -> str:
    txt = html.unescape(TAG_RE.sub(" ", raw or ""))
    txt = SPACE_RE.sub(" ", txt).strip()
    if len(txt) > limit:
        return txt[: limit - 1].rstrip() + "…"
    return txt


def fetch_rss_feed(tier: int, name: str, url: str, max_items: int, require_ai: bool, cutoff_ts: float):
    ctx = ssl.create_default_context()
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 NextAI-EditorialScanner/2.2"})
    backoffs = (1.5, 3.0)
    raw = None
    last_exc = None
    for attempt in range(len(backoffs) + 1):
        try:
            with urllib.request.urlopen(req, timeout=12, context=ctx) as resp:
                raw = resp.read()
            break
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code in (429, 503) and attempt < len(backoffs):
                time.sleep(backoffs[attempt])
                continue
            return tier, name, [], str(exc)[:80]
        except Exception as exc:
            last_exc = exc
            err_str = str(exc).lower()
            is_timeout = isinstance(exc, (TimeoutError, socket.timeout)) or "timed out" in err_str
            if is_timeout and attempt < len(backoffs):
                time.sleep(backoffs[attempt])
                continue
            return tier, name, [], str(exc)[:80]

    if raw is None:
        return tier, name, [], str(last_exc)[:80]

    try:
        parsed = feedparser.parse(raw)
        items = []
        for entry in parsed.entries[:40]:
            t_struct = entry.get("published_parsed") or entry.get("updated_parsed")
            ts = time.mktime(t_struct) if t_struct else time.time()
            if ts < cutoff_ts:
                continue
            title = clean_text(entry.get("title", ""), 110)
            link = (entry.get("link") or "").strip()
            summary = clean_text(entry.get("summary") or entry.get("description") or "", 130)
            if not title or not link:
                continue
            if require_ai and not AI_WHITELIST_RE.search(f"{title} {summary}"):
                continue
            dt = datetime.fromtimestamp(ts, tz=timezone(timedelta(hours=8))).strftime("%m-%d %H:%M")
            items.append((tier, ts, name, dt, title, summary, link))
            if len(items) >= max_items:
                break
        return tier, name, items, None
    except Exception as exc:
        return tier, name, [], str(exc)[:80]


def fetch_hn_ai(cutoff_ts: float, max_items: int = 15):
    ctx = ssl.create_default_context()
    cutoff_i = int(cutoff_ts)
    url = (
        "https://hn.algolia.com/api/v1/search_by_date"
        f"?tags=story&numericFilters=created_at_i>{cutoff_i},points>=40&hitsPerPage=60"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 NextAI-EditorialScanner/2.2"})
    try:
        with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
            payload = json.loads(resp.read().decode("utf-8", errors="replace"))
        items = []
        for hit in payload.get("hits", []):
            title = clean_text(hit.get("title") or "", 110)
            link = (hit.get("url") or f"https://news.ycombinator.com/item?id={hit.get('objectID', '')}").strip()
            pts = int(hit.get("points") or 0)
            comments = int(hit.get("num_comments") or 0)
            if not title or not AI_WHITELIST_RE.search(title):
                continue
            ts = float(hit.get("created_at_i") or time.time())
            dt = datetime.fromtimestamp(ts, tz=timezone(timedelta(hours=8))).strftime("%m-%d %H:%M")
            summary = f"HN 热议 {pts} 赞 · {comments} 条评论"
            items.append((3, ts, "HN AI Hot", dt, title, summary, link))
        items.sort(key=lambda x: x[1], reverse=True)
        return 3, "HN AI Hot", items[:max_items], None
    except Exception as exc:
        return 3, "HN AI Hot", [], str(exc)[:80]


def dedupe_items(raw_items):
    seen = set()
    unique = []
    for item in sorted(raw_items, key=lambda x: x[1], reverse=True):
        key = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", item[4].lower())[:44]
        if not key or key in seen:
            continue
        seen.add(key)
        unique.append(item)
    return unique


def main():
    parser = argparse.ArgumentParser(description="Fetch tiered frontier AI candidates from official RSS and HN")
    parser.add_argument("--hours", type=int, default=72, help="Lookback window in hours for Tier 2/3 (default 72)")
    parser.add_argument("--limit", type=int, default=100, help="Max total items across all tiers (default 100)")
    parser.add_argument("--out", type=Path, default=None, help="Output markdown path (defaults to stdout)")
    args = parser.parse_args()

    maybe_enable_local_proxy()

    now = time.time()
    tier1_cutoff = now - max(args.hours, 96) * 3600
    std_cutoff = now - args.hours * 3600

    jobs = []
    for name, url, cap, filt in TIER1_FEEDS:
        jobs.append((1, name, url, cap, filt, tier1_cutoff))
    for name, url, cap, filt in TIER2_FEEDS:
        jobs.append((2, name, url, cap, filt, std_cutoff))
    for name, url, cap, filt in TIER3_FEEDS:
        jobs.append((3, name, url, cap, filt, std_cutoff))

    by_tier = {1: [], 2: [], 3: []}
    errors = []

    with ThreadPoolExecutor(max_workers=5) as pool:
        futs = [pool.submit(fetch_rss_feed, *job) for job in jobs]
        futs.append(pool.submit(fetch_hn_ai, std_cutoff, 15))
        for fut in as_completed(futs):
            tier, name, items, err = fut.result()
            if err:
                errors.append(f"- [Tier {tier}] {name}: {err}")
            by_tier[tier].extend(items)

    t1 = dedupe_items(by_tier[1])
    t2 = dedupe_items(by_tier[2])
    t3 = dedupe_items(by_tier[3])

    # Cross-tier deduplication prioritizing higher tier
    seen_titles = {re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", x[4].lower())[:44] for x in t1}
    t2_clean = []
    for item in t2:
        key = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", item[4].lower())[:44]
        if key not in seen_titles:
            seen_titles.add(key)
            t2_clean.append(item)
    t3_clean = []
    for item in t3:
        key = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", item[4].lower())[:44]
        if key not in seen_titles:
            seen_titles.add(key)
            t3_clean.append(item)

    remaining = max(0, args.limit - len(t1) - len(t2_clean))
    t3_capped = t3_clean[:remaining] if remaining < len(t3_clean) else t3_clean
    total_count = len(t1) + len(t2_clean) + len(t3_capped)

    lines = [
        f"# 全球前沿大模型候选池（Tier 1 窗口 {max(args.hours, 96)}h / Tier 2-3 窗口 {args.hours}h，共 {total_count} 条）",
        "",
    ]

    tier_sections = [
        ("## Tier 1 · 美国御三家官方直采（OpenAI / Anthropic / Google DeepMind）", t1),
        ("## Tier 2 · 全球一线大模型与 Coding Agent 官方源（xAI / Meta / Mistral / Cohere / Cursor / HuggingFace）", t2_clean),
        ("## Tier 3 · 硅谷风向标与高纯度 AI 媒体（HN / Simon Willison / Verge / TechCrunch / 量子位）", t3_capped),
    ]
    for heading, entries in tier_sections:
        lines.append(heading)
        lines.append("")
        if not entries:
            lines.append("- （本窗口暂无新增条目）")
        for _, _, src, dt, title, summary, link in entries:
            lines.append(f"- **[{src} · {dt}]** {title}")
            if summary:
                lines.append(f"  - 摘要：{summary}")
            lines.append(f"  - 链接：{link}")
        lines.append("")

    if errors:
        lines.extend(["## 不可达或超时源", *errors, ""])

    out_text = "\n".join(lines)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(out_text, "utf-8")
        print(f"Wrote {total_count} candidates (T1={len(t1)}, T2={len(t2_clean)}, T3={len(t3_capped)}, errors={len(errors)}) to {args.out}")
    else:
        print(out_text)


if __name__ == "__main__":
    main()
