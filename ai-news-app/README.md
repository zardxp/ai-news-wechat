# Next AI

Next AI 是 AI 资讯日刊。试刊版本与更新记录见 [更新日志](CHANGELOG.md)，采编与版本计划见 [2.0 计划](../NEXT-AI-2.0.md)。

## 本地预览

在本目录执行以下命令。

```bash
npm ci
npm run dev
```

浏览器打开 Vite 输出的地址。试刊包括 20 篇站内全文、五个栏目、正文搜索和版本更新日志。

## 内容与构建

期刊文件为 `public/data/articles.json`，栏目插图存于 `public/covers/`。新版作者按栏目提交标题、导语、正文、图解和核验来源名称。每期附一份 GitHub 核验记录。运行 `npm run check:edition` 检查期刊结构、站外链接和本地插图，再运行 `npm run lint` 和 `npm run build`。

妙搭构建需要正确的应用路由前缀。要在本地预览同一份产物，可运行以下命令。

```bash
MIAODA_CLIENT_BASE_PATH=/app/app_17k2re49n4a npm run build
MIAODA_CLIENT_BASE_PATH=/app/app_17k2re49n4a npm run preview
```

经审核的稿件在原妙搭云主机上可以通过 `bash pipeline/run.sh --publish` 发布。此命令从仓库根目录运行。旧版 RSS 导出写入 `pipeline/.state/legacy-export/`。上线切换时需要停掉原聚合定时任务。
