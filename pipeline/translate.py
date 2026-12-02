#!/usr/bin/env python3
"""英文 → 简体中文 翻译（本地 Qwen3-4B，CTranslate2 int8，CPU）。

被 sync.py 调用；也可独立运行做回填：
  python3 translate.py --backfill   # 把「文章」表里所有非中文标题/摘要翻成中文，原文存入「原文标题/原文摘要」
依赖：ctranslate2、transformers、huggingface_hub；模型缓存在 $HF_HOME（默认 ~/.cache/hf）
"""
import hashlib
import json
import os
import re
import sys
import time

os.environ.setdefault("HF_HOME", os.path.expanduser("~/.cache/hf"))
os.environ.setdefault("OMP_NUM_THREADS", "4")

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE_PATH = os.path.join(HERE, ".state", "translate_cache.json")
MODEL_CT2 = "jncraton/Qwen2.5-1.5B-Instruct-ct2-int8"  # 4B 在 8GB 云主机会 OOM
MODEL_TOK = "Qwen/Qwen2.5-1.5B-Instruct"
SYS = ("你是专业的科技新闻翻译。将用户给出的英文翻译成简体中文，只输出中文译文，不要输出英文原文，不要解释。"
       "产品名、公司名、模型名及其代号（如 Gemini、Antigravity、OpenAI、GPT、Hugging Face、Hydrogen、Carbon、Argon、Neon、Flash、Pro）保留英文原样。"
       "如果输入本身已经是中文，原样输出。")

CJK_RE = re.compile(r"[\u4e00-\u9fff]")
_engine = None
_cache = None


def is_chinese(text):
    """含足量中文字符即视为中文（允许夹杂英文产品名）"""
    text = text or ""
    cjk = len(CJK_RE.findall(text))
    letters = len(re.findall(r"[A-Za-z]", text))
    return cjk > 0 and cjk * 3 >= letters


def _load_cache():
    global _cache
    if _cache is None:
        try:
            with open(CACHE_PATH, encoding="utf-8") as f:
                _cache = json.load(f)
        except Exception:  # noqa: BLE001
            _cache = {}
    return _cache


def _save_cache():
    os.makedirs(os.path.dirname(CACHE_PATH), exist_ok=True)
    with open(CACHE_PATH, "w", encoding="utf-8") as f:
        json.dump(_cache, f, ensure_ascii=False)


def _key(text):
    return hashlib.sha1(text.strip().encode("utf-8")).hexdigest()[:16]


def _engine_get():
    global _engine
    if _engine is None:
        import ctranslate2
        from huggingface_hub import snapshot_download
        from transformers import AutoTokenizer
        path = snapshot_download(MODEL_CT2)
        tok_path = snapshot_download(MODEL_TOK, allow_patterns=["tokenizer*", "vocab.json", "merges.txt", "config.json"])
        gen = ctranslate2.Generator(path, device="cpu", compute_type="int8")
        tok = AutoTokenizer.from_pretrained(tok_path)

        def toks(s):
            return tok.convert_ids_to_tokens(tok(s, add_special_tokens=False).input_ids)

        sys_text = tok.apply_chat_template([{"role": "system", "content": SYS}], add_generation_prompt=False, tokenize=False)
        static = toks(sys_text)

        def run(texts):
            ids = [toks(tok.apply_chat_template([{"role": "system", "content": SYS}, {"role": "user", "content": t}],
                                              add_generation_prompt=True, tokenize=False)) for t in texts]
            outs = gen.generate_batch(ids, static_prompt=static, max_batch_size=4,
                                      beam_size=1, max_length=320, include_prompt_in_result=False)
            return [tok.decode(o.sequences_ids[0], skip_special_tokens=True).strip() for o in outs]

        _engine = run
    return _engine


def translate_many(texts, log=print):
    """批量翻译，返回与输入等长的中文列表。已是中文/为空的原样返回；命中缓存直接返回。"""
    cache = _load_cache()
    out = [None] * len(texts)
    todo = []
    for i, t in enumerate(texts):
        t = (t or "").strip()
        if not t or is_chinese(t):
            out[i] = t
        elif _key(t) in cache:
            out[i] = cache[_key(t)]
        else:
            todo.append(i)
    if not todo:
        return out
    run = _engine_get()
    # 标题短、摘要长，分开批处理更稳
    todo.sort(key=lambda i: len(texts[i]))
    for j in range(0, len(todo), 4):
        chunk = todo[j:j + 8]
        t0 = time.time()
        res = run([texts[i][:800] for i in chunk])
        for i, r in zip(chunk, res):
            r = re.sub(r"\s+", " ", r or "").strip() or texts[i]
            out[i] = r
            cache[_key(texts[i])] = r
        log(f"  [translate] {min(j + 4, len(todo))}/{len(todo)}  {time.time() - t0:.1f}s")
        if j % 80 == 0:
            _save_cache()
    _save_cache()
    return out


# ---------- 回填 ----------
def backfill():
    sys.path.insert(0, HERE)
    import sync  # noqa: E402
    rows = sync.list_records("文章", ["标题", "摘要"])
    targets = [r for r in rows if not is_chinese(sync.unwrap(r.get("标题")) or "") or not is_chinese(sync.unwrap(r.get("摘要")) or "")]
    print(f"[backfill] 待翻译 {len(targets)} / {len(rows)} 篇")
    if not targets:
        return
    titles = translate_many([sync.unwrap(r.get("标题")) or "" for r in targets])
    summaries = translate_many([sync.unwrap(r.get("摘要")) or "" for r in targets])
    updates = []
    for r, t, s in zip(targets, titles, summaries):
        updates.append({"record_id": r["_id"], "fields": {
            "原文标题": sync.unwrap(r.get("标题")) or "",
            "原文摘要": sync.unwrap(r.get("摘要")) or "",
            "标题": t[:200],
            "摘要": s[:500],
        }})
    done = 0
    for i in range(0, len(updates), 50):
        chunk = updates[i:i + 50]
        for attempt in range(3):
            try:
                sync.batch_update("文章", chunk)
                done += len(chunk)
                break
            except Exception as ex:  # noqa: BLE001  偶发 token 刷新失败，等几秒重试
                print(f"  [backfill] 第 {i // 50 + 1} 批写入失败（第 {attempt + 1} 次）：{str(ex)[:120]}")
                time.sleep(5)
        print(f"  [backfill] 已写入 {done}/{len(updates)}")
    print(f"[backfill] 完成，更新 {done} 篇")


if __name__ == "__main__":
    if "--backfill" in sys.argv:
        backfill()
    else:
        print(__doc__)
