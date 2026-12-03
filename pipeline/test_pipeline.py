import json
import os
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import sync
import translate


class FeedTests(unittest.TestCase):
    def test_category_tie_uses_source_default(self):
        title = "OpenAI funding"
        self.assertEqual(sync.classify(title, "", "AI工具教程与测评"), "AI工具教程与测评")

    def test_pagination_uses_returned_offset(self):
        pages = [
            {"data": {"fields": ["标题"], "data": [["第一条"]], "record_id_list": ["first"],
                      "has_more": True, "next_offset": 200}},
            {"data": {"fields": ["标题"], "data": [["第二条"]], "record_id_list": ["second"],
                      "has_more": False}},
        ]
        with patch.object(sync, "lark", side_effect=pages) as cli:
            records = sync.list_records("文章", ["标题"])
        self.assertEqual([record["_id"] for record in records], ["first", "second"])
        args = cli.call_args.args[0]
        self.assertEqual(args[args.index("--offset") + 1], "200")

    def test_malformed_feed_reports_an_error(self):
        response = SimpleNamespace(read=lambda: b"<html>Maintenance</html>",
                                   geturl=lambda: "https://example.com/rss")
        with patch.object(sync.urllib.request, "urlopen") as urlopen:
            urlopen.return_value.__enter__.return_value = response
            with self.assertRaisesRegex(ValueError, "有效的 RSS"):
                sync.fetch_feed("https://example.com/rss")

    def test_sync_deduplicates_against_saved_original_titles(self):
        source = {"_id": "source", "名称": "OpenAI News", "地址": "https://example.com/rss", "启用": True}
        existing = {"标题": "中文版标题", "原文标题": "Research update"}
        feed = SimpleNamespace(entries=[
            SimpleNamespace(title="Research Update", link="https://example.com/duplicate"),
            SimpleNamespace(title="新文章", link="https://example.com/new"),
        ])
        with patch.object(sync, "list_records", side_effect=[[source], [existing]]), \
                patch.object(sync, "fetch_feed", return_value=feed), \
                patch.object(sync, "batch_create") as create, \
                patch.object(sync, "batch_update"):
            self.assertEqual(sync.sync(), 1)
        articles = create.call_args_list[0].args[1]
        self.assertEqual([article["标题"] for article in articles], ["新文章"])
        self.assertEqual(create.call_args_list[1].args[1][0]["去重跳过"], 1)

    def test_export_orders_dates_and_keeps_undated_articles(self):
        rows = [
            {"_id": "old", "状态": ["已发布"], "发布时间": 2000, "置顶": True},
            {"_id": "new", "状态": "已发布", "发布时间": "3000", "置顶": True},
            {"_id": "invalid", "状态": "已发布", "发布时间": "未知", "原文链接": "ftp://example.com"},
            {"_id": "draft", "状态": "草稿"},
        ]
        with tempfile.TemporaryDirectory() as directory, \
                patch.object(sync, "LEGACY_EXPORT", directory), \
                patch.object(sync, "list_records", side_effect=[rows, []]):
            sync.export()
            articles = json.loads((Path(directory) / "articles.json").read_text())["articles"]
        self.assertEqual([article["id"] for article in articles], ["new", "old", "invalid"])
        self.assertEqual(articles[-1]["published_at"], "")
        self.assertEqual(articles[-1]["url"], "")

    def test_failed_export_preserves_previous_file(self):
        with tempfile.TemporaryDirectory() as directory:
            path = os.path.join(directory, "articles.json")
            sync.write_json(path, {"articles": ["previous"]})
            with self.assertRaises(TypeError):
                sync.write_json(path, {"articles": [object()]})
            self.assertEqual(json.loads(Path(path).read_text()), {"articles": ["previous"]})
            self.assertEqual(os.listdir(directory), ["articles.json"])


class TranslationTests(unittest.TestCase):
    def test_batches_are_disjoint_and_duplicates_reuse_translation(self):
        calls = []

        def run(batch):
            calls.append(batch)
            return [f"译文{len(text)}" for text in batch]

        inputs = [f"word{'x' * i}" for i in range(9)]
        with patch.object(translate, "_cache", {}), \
                patch.object(translate, "_engine_get", return_value=run), \
                patch.object(translate, "_save_cache"):
            output = translate.translate_many([*inputs, inputs[0], "", "中文"], log=lambda _: None)
        self.assertEqual([len(batch) for batch in calls], [4, 4, 1])
        self.assertEqual([text for batch in calls for text in batch], inputs)
        self.assertEqual(output[0], output[9])
        self.assertEqual(output[-2:], ["", "中文"])

    def test_invalid_translation_is_retried_and_not_cached(self):
        with patch.object(translate, "_cache", {}) as cache, \
                patch.object(translate, "_engine_get", return_value=lambda _: [""]), \
                patch.object(translate, "_save_cache"):
            self.assertEqual(translate.translate_many(["An article"], log=lambda _: None), ["An article"])
            self.assertEqual(cache, {})

    def test_backfill_preserves_original_and_unchanged_fields(self):
        row = {"_id": "record", "标题": "已编辑标题", "摘要": "English summary", "原文摘要": "Original summary"}
        with patch.object(sync, "list_records", return_value=[row]), \
                patch.object(translate, "translate_many", side_effect=[["已编辑标题"], ["中文摘要"]]), \
                patch.object(sync, "batch_update") as update:
            translate.backfill()
        update.assert_called_once_with("文章", [{"record_id": "record", "fields": {"摘要": "中文摘要"}}])


if __name__ == "__main__":
    unittest.main()
