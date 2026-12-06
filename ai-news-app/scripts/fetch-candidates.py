#!/usr/bin/env python3
"""Zero-token RSS/Atom candidate scanner for Next AI."""

import argparse
import html
import re
import ssl
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from pathlib import Path
import feedparser

FEEDS = [
    ("OpenAI News", "https://openai.com/news/rss.xml"),
    ("Anthropic News", "https://www.anthropic.com/news/rss.xml"),
    ("Google DeepMind", "https://deepmind.google/blog/rss.xml"),
    ("Google AI Blog", "https://blog.google/technology/ai/rss/"),
    ("HuggingFace Blog", "https://huggingface.co/blog/feed.xml"),
    ("AWS ML Blog", "https://aws.amazon.com/blogs/machine-learning/feed/"),
    ("The Verge AI", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml"),
    ("TechCrunch AI", "https://techcrunch.com/category/artificial-intelligence/feed/"),
    ("36氪", "https://36kr.com/feed"),
    ("量子位", "https://www.qbitai.com/feed"),
    ("IT之家", "https://www.ithome.com/rss/"),
    ("InfoQ", "https://www.infoq.cn/feed"),
    ("arXiv cs.AI", "https://rss.arxiv.org/rss/cs.AI"),
]

TAG_RE = re.compile(r"<[^>]+>")
SPACE_RE = re.compile(r"\s+")


def clean_text(raw: str, limit: int = 120) -> str:
    txt = html.unescape(TAG_RE.sub(" ", raw or ""))
    txt = SPACE_RE.sub(" ", txt).strip()
    if len(txt) > limit:
        return txt[: limit - 1].rstrip() + "…"
    return txt


def fetch_one(name: str, url: str, cutoff_ts: float):
    ctx = ssl.create_default_context()
    req = urllib.request.Request(url, headers={"User-Agent": "NextAI-EditorialScanner/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=8, context=ctx) as resp:
            raw = resp.read()
        parsed = feedparser.parse(raw)
        items = []
        for entry in parsed.entries[:25]:
            t_struct = entry.get("published_parsed") or entry.get("updated_parsed")
            ts = time.mktime(t_struct) if t_struct else time.time()
            if ts < cutoff_ts:
                continue
            title = clean_text(entry.get("title", ""), 100)
            link = (entry.get("link") or "").strip()
            summary = clean_text(entry.get("summary") or entry.get("description") or "", 120)
            if title and link:
                dt = datetime.fromtimestamp(ts, tz=timezone(timedelta(hours=8))).strftime("%m-%d %H:%M")
                items.append((ts, name, dt, title, summary, link))
        return name, items, None
    except Exception as exc:
        return name, [], str(exc)[:80]


def main():
    parser = argparse.ArgumentParser(description="Fetch recent AI news candidates from RSS feeds")
    parser.add_argument("--hours", type=int, default=72, help="Lookback window in hours (default 72)")
    parser.add_argument("--limit", type=int, default=65, help="Max items to emit (default 65)")
    parser.add_argument("--out", type=Path, default=None, help="Output markdown path (defaults to stdout)")
    args = parser.parse_args()

    cutoff_ts = time.time() - args.hours * 3600
    all_items = []
    errors = []

    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(fetch_one, name, url, cutoff_ts) for name, url in FEEDS]
        for fut in as_completed(futs):
            name, items, err = fut.result()
            if err:
                errors.append(f"- {name}: {err}")
            all_items.extend(items)

    # Deduplicate by normalized title
    seen = set()
    unique = []
    for item in sorted(all_items, key=lambda x: x[0], reverse=True):
        key = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", item[3].lower())[:40]
        if key in seen:
            continue
        seen.add(key)
        unique.append(item)
        if len(unique) >= args.limit:
            break

    lines = [
        f"# RSS 候选池（过去 {args.hours}h，共 {len(unique)} 条）",
        "",
    ]
    for _, src, dt, title, summary, link in unique:
        lines.append(f"- **[{src} · {dt}]** {title}")
        if summary:
            lines.append(f"  - 摘要：{summary}")
        lines.append(f"  - 链接：{link}")
    if errors:
        lines.extend(["", "## 不可达或超时源", *errors])

    out_text = "\n".join(lines) + "\n"
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(out_text, "utf-8")
        print(f"Wrote {len(unique)} candidates ({len(errors)} feed errors) to {args.out}")
    else:
        print(out_text)


if __name__ == "__main__":
    main()
