#!/usr/bin/env python3
"""Next AI 每日更新飞书机器人通知脚本（兼容 Python 3.9+）。"""

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ANSI_RE = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]")
PROXY_KEYS = ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "all_proxy", "ALL_PROXY")


def format_duration(start_ts: Optional[int]) -> Optional[str]:
    """将起始 Unix 时间戳格式化为中文耗时字符串。"""
    if start_ts is None:
        return None
    elapsed = max(0, int(time.time()) - int(start_ts))
    minutes, seconds = divmod(elapsed, 60)
    hours, minutes = divmod(minutes, 60)
    if hours > 0:
        return f"{hours} 小时 {minutes} 分 {seconds} 秒"
    if minutes > 0:
        return f"{minutes} 分 {seconds} 秒"
    return f"{seconds} 秒"


def clean_log_tail(section: str, max_lines: int = 15, max_chars: int = 1200) -> str:
    """清理日志尾部 ANSI 转义符与 spinner 覆盖行，保留最后若干有效行。"""
    cleaned_lines: List[str] = []
    for raw_line in section.splitlines():
        if "\r" in raw_line:
            raw_line = raw_line.split("\r")[-1]
        line = ANSI_RE.sub("", raw_line).strip()
        if line:
            cleaned_lines.append(line)
    tail = "\n".join(cleaned_lines[-max_lines:])
    if len(tail) > max_chars:
        tail = "...\n" + tail[-max_chars:]
    return tail or "(无可用日志输出)"


def extract_last_run(log_path: Optional[Path]) -> Dict[str, str]:
    """从日志文件中定位最近一次任务运行片段并提取关键字段。"""
    info = {
        "release_id": "",
        "github_status": "未执行",
        "tail": "(未提供日志文件)",
    }
    if not log_path or not log_path.exists():
        return info

    text = log_path.read_text(encoding="utf-8", errors="replace")
    marker = "Next AI 每日更新开始"
    idx = text.rfind(marker)
    if idx != -1:
        line_start = text.rfind("\n", 0, idx)
        section = text[line_start + 1 if line_start != -1 else 0 :]
    else:
        section = text

    rel_match = re.search(r"已提交发布单:\s*(\S+)", section)
    if rel_match:
        info["release_id"] = rel_match.group(1)

    if "警告：GitHub 推送失败" in section:
        info["github_status"] = "推送失败（下次自动重试）"
    elif "同步源码至 GitHub" in section:
        info["github_status"] = "已同步"

    info["tail"] = clean_log_tail(section)
    return info


def load_articles_list(path: Optional[Path]) -> List[Dict[str, Any]]:
    """从 JSON 文件中读取文章数组（支持顶层列表或含 articles 字段的对象）。"""
    if not path or not path.exists():
        return []
    raw = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(raw, list):
        return raw
    if isinstance(raw, dict) and isinstance(raw.get("articles"), list):
        return raw["articles"]
    return []


def load_briefs_list(path: Optional[Path]) -> List[Dict[str, Any]]:
    """从 JSON 文件中读取 briefs 数组。"""
    if not path or not path.exists():
        return []
    raw = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(raw, dict) and isinstance(raw.get("briefs"), list):
        return raw["briefs"]
    return []


def build_success_markdown(
    app_dir: Path,
    date_str: str,
    url: str,
    duration: Optional[str],
    log_info: Dict[str, str],
    slot: str = "",
    slot_label: str = "",
    batch_file: Optional[Path] = None,
) -> str:
    """构建更新成功时的飞书 Markdown 汇报内容。"""
    pkg = json.loads((app_dir / "package.json").read_text(encoding="utf-8"))
    version = pkg.get("version", "unknown")

    edition_path = app_dir / "editions" / f"{date_str}.json"
    all_today_articles = load_articles_list(edition_path)
    all_today_briefs = load_briefs_list(edition_path)
    batch_articles = load_articles_list(batch_file) if (slot and batch_file and batch_file.exists()) else []
    batch_briefs = load_briefs_list(batch_file) if (slot and batch_file and batch_file.exists()) else []
    use_batch = bool(slot and (batch_articles or batch_briefs))
    articles = batch_articles if use_batch else all_today_articles
    briefs = batch_briefs if use_batch else all_today_briefs

    top_articles = [a for a in articles if a.get("is_top")]
    other_articles = [a for a in articles if not a.get("is_top")]
    cat_counts: Dict[str, int] = {}
    for art in articles:
        cat = art.get("category") or "资讯"
        cat_counts[cat] = cat_counts.get(cat, 0) + 1
    cat_summary = " · ".join(f"{k} {v}" for k, v in cat_counts.items())

    release_id = log_info.get("release_id")
    version_line = f"- **版本**：`v{version}`"
    if release_id:
        version_line += f"（妙搭发布单：`{release_id}`）"

    if slot and slot_label:
        heading = f"## Next AI {slot_label}更新成功 · {date_str} {slot}:00"
        if use_batch:
            content_line = (
                f"- **内容**：本档新增 {len(batch_articles)} 篇深度（头条 {len(top_articles)} 篇）"
                f"+ {len(batch_briefs)} 条简讯，今日累计 {len(all_today_articles)} 篇深度 + {len(all_today_briefs)} 条简讯"
            )
        else:
            content_line = (
                f"- **内容**：今日累计 {len(all_today_articles)} 篇深度（头条 {len(top_articles)} 篇）"
                f"+ {len(all_today_briefs)} 条简讯"
            )
        other_heading = "### 本档其余篇目" if use_batch else "### 本期其余篇目"
        briefs_heading = "### 本档 AI 简讯" if use_batch else "### 本期 AI 简讯"
    else:
        heading = f"## Next AI 每日更新成功 · {date_str}"
        content_line = (
            f"- **内容**：共 {len(articles)} 篇深度（头条 {len(top_articles)} 篇）"
            f"+ {len(briefs)} 条简讯"
        )
        other_heading = "### 本期其余篇目"
        briefs_heading = "### 本期 AI 简讯"

    lines: List[str] = [
        heading,
        "",
        version_line,
        content_line,
    ]
    if cat_summary:
        lines.append(f"- **板块分布**：{cat_summary}")
    if duration:
        lines.append(f"- **耗时**：{duration}")
    lines.extend([
        f"- **GitHub 同步**：{log_info.get('github_status', '未执行')}",
        f"- **在线阅读**：[打开 Next AI]({url})",
    ])

    if top_articles:
        lines.extend(["", "### 头条推荐"])
        for idx, art in enumerate(top_articles, 1):
            cat = art.get("category") or "资讯"
            title = art.get("title") or ""
            summary = (art.get("summary") or "").strip()
            lines.append(f"{idx}. **[{cat}] {title}**")
            if summary:
                lines.append(f"   {summary}")

    if other_articles:
        lines.extend(["", other_heading])
        for art in other_articles:
            cat = art.get("category") or "资讯"
            title = art.get("title") or ""
            lines.append(f"- [{cat}] {title}")

    if briefs:
        lines.extend(["", briefs_heading])
        for brief in briefs:
            cat = brief.get("category") or "资讯"
            title = brief.get("title") or ""
            lines.append(f"- [{cat}] {title}")

    return "\n".join(lines)


def build_failure_markdown(
    date_str: str,
    stage: str,
    exit_code: int,
    duration: Optional[str],
    log_path: Optional[Path],
    log_info: Dict[str, str],
    slot: str = "",
    slot_label: str = "",
) -> str:
    """构建更新失败时的飞书 Markdown 告警内容。"""
    heading = (
        f"## Next AI {slot_label}更新失败 · {date_str} {slot}:00"
        if (slot and slot_label)
        else f"## Next AI 每日更新失败 · {date_str}"
    )
    lines: List[str] = [
        heading,
        "",
        f"- **失败阶段**：{stage}",
        f"- **退出码**：`{exit_code}`",
    ]
    if duration:
        lines.append(f"- **耗时**：{duration}")
    if log_path:
        lines.append(f"- **日志文件**：`{log_path}`")
    lines.extend([
        "",
        "### 最近日志",
        "```text",
        log_info.get("tail", "(无可用日志输出)"),
        "```",
    ])
    return "\n".join(lines)


def parse_lark_response(stdout: str, stderr: str) -> Tuple[Optional[Dict[str, Any]], str]:
    """解析 lark-cli 输出信封并提取简洁错误信息。"""
    for raw in (stdout, stderr):
        text = (raw or "").strip()
        if not text:
            continue
        try:
            obj = json.loads(text)
            if isinstance(obj, dict):
                return obj, ""
        except ValueError:
            pass
    combined = ((stderr or "") + "\n" + (stdout or "")).strip()
    return None, combined[-300:] if combined else "empty response"


def send_feishu(markdown: str, key: str, dry_run: bool) -> int:
    """通过 lark-cli 机器人私信发送 Markdown 消息，直连优先并按需回退代理。"""
    lark_bin = shutil.which("lark-cli") or "/Users/xiejicong/.local/bin/lark-cli"
    profile = os.environ.get("FEISHU_PROFILE", "cli_aa2fa3ae30b89bd3")
    open_id = os.environ.get("FEISHU_USER_OPEN_ID", "ou_a0b6b9a2d0fcb896a4b2f3ef3a3543fe")

    cmd = [
        lark_bin,
        "--profile",
        profile,
        "im",
        "+messages-send",
        "--as",
        "bot",
        "--user-id",
        open_id,
        "--markdown",
        markdown,
        "--idempotency-key",
        key[:50],
    ]
    if dry_run:
        cmd.append("--dry-run")

    direct_env = {k: v for k, v in os.environ.items() if k not in PROXY_KEYS}
    has_proxy_env = any(k in os.environ for k in PROXY_KEYS)
    attempts = [direct_env] + ([dict(os.environ)] if has_proxy_env else [])

    last_err = ""
    for idx, env in enumerate(attempts):
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, env=env, timeout=60)
        except subprocess.TimeoutExpired:
            last_err = "lark-cli 调用超时（60s）"
            continue

        obj, parse_err = parse_lark_response(proc.stdout, proc.stderr)
        if proc.returncode == 0 and isinstance(obj, dict) and obj.get("ok") is True:
            if dry_run:
                print(markdown)
                print("---")
            data = obj.get("data") or {}
            msg_id = data.get("message_id", "dry-run")
            print(f"[{dt.datetime.now():%F %T}] 飞书通知发送成功 (message_id={msg_id}, key={key[:50]})")
            return 0

        err = obj.get("error") if isinstance(obj, dict) else None
        if isinstance(err, dict):
            err_type = err.get("type", "")
            err_code = err.get("code", "")
            err_msg = err.get("message", "")
            last_err = f"type={err_type} code={err_code} {err_msg}".strip()
            if err_type == "api":
                break
        else:
            last_err = f"rc={proc.returncode} {parse_err}".strip()

        if idx == 0 and len(attempts) > 1:
            time.sleep(1)

    print(f"[{dt.datetime.now():%F %T}] 飞书通知发送失败: {last_err}", file=sys.stderr)
    return 1


def main() -> int:
    parser = argparse.ArgumentParser(description="发送 Next AI 每日更新结果到飞书机器人私信")
    parser.add_argument("--status", choices=["success", "failed"], required=True, help="更新状态")
    parser.add_argument("--date", default=dt.date.today().isoformat(), help="期刊日期 YYYY-MM-DD")
    parser.add_argument("--slot", default="", help="档期标识（04 / 11 / 18 / 22）")
    parser.add_argument("--slot-label", default="", help="档期名称（早报 / 午报 / 晚报 / 夜报）")
    parser.add_argument("--batch-file", default="", help="本档新增稿件 JSON 路径（用于增量通知展示）")
    parser.add_argument("--stage", default="未知阶段", help="失败所在阶段")
    parser.add_argument("--exit-code", type=int, default=1, help="失败退出码")
    parser.add_argument("--start-ts", type=int, default=None, help="任务开始时间戳（秒）")
    parser.add_argument("--log-file", default="", help="本次运行日志路径")
    parser.add_argument("--idempotency-key", default="", help="幂等键覆盖值")
    parser.add_argument("--dry-run", action="store_true", help="仅预览不实际发送")
    args = parser.parse_args()

    slot_labels = {"04": "早报", "11": "午报", "18": "晚报", "22": "夜报"}
    slot = args.slot.strip()
    slot_label = args.slot_label.strip() or slot_labels.get(slot, "")

    app_dir = Path(__file__).resolve().parent.parent
    url = os.environ.get("NEXT_AI_URL", "https://pf7cgg38t0.feishuapp.com/app/app_17keb7xzvar/")
    log_path = Path(args.log_file) if args.log_file else None
    batch_path = Path(args.batch_file) if args.batch_file else None
    log_info = extract_last_run(log_path)
    duration = format_duration(args.start_ts)

    if args.status == "success":
        markdown = build_success_markdown(
            app_dir,
            args.date,
            url,
            duration,
            log_info,
            slot=slot,
            slot_label=slot_label,
            batch_file=batch_path,
        )
        default_key = f"next-ai-ok-{args.date}-{slot}" if slot else f"next-ai-ok-{args.date}"
    else:
        markdown = build_failure_markdown(
            args.date,
            args.stage,
            args.exit_code,
            duration,
            log_path,
            log_info,
            slot=slot,
            slot_label=slot_label,
        )
        default_key = (
            f"next-ai-fail-{args.date}-{slot}-{dt.datetime.now():%H%M}"
            if slot
            else f"next-ai-fail-{args.date}-{dt.datetime.now():%H%M}"
        )

    idem_key = (args.idempotency_key or default_key)[:50]
    return send_feishu(markdown, idem_key, args.dry_run)


if __name__ == "__main__":
    sys.exit(main())
