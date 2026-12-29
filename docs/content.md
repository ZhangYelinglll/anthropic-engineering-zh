# 维护译文与新增文章

[返回项目首页](../README.md) · [GitHub 操作指南](github.md)

## 修改现有译文

以[上下文检索](../content/contextual-retrieval/)为例。打开文章目录中的 `en.txt` 和 `zh.txt`，按行号对照修改中文。编号从 0 开始，第 0 行是标题。保留每行的编号、标签编号、成对嵌套和自闭合标记。标记记录原网页中的链接、强调、换行和脚注等内容。

```text
1 See [1]the documentation[/1].
1 请参阅[1]文档[/1]。
```

在仓库根目录执行以下命令。重新构建会更新全部页面的导航、目录和搜索结果，并替换旧的 `dist/`。请把需要保留的修改放在源文件中。

```bash
python scripts/build.py --zip
python scripts/check.py --static
```

## 新增一篇 Anthropic 工程文章

选择原文地址末尾的英文短名作为 `slug`，使用小写字母、数字和短横线。以下以 `example-article` 为示例，实际操作时替换成原文短名。

1. 创建 `content/example-article/`，把有权使用的英文 HTML 放在 `en.html`，配图放入该目录的 `images/`。参考[已有文章](../content/contextual-retrieval/en.html)整理网页，保留原文的 canonical 地址、标题、目录锚点和正文，移除第三方跟踪脚本，把图片的 `src` 和 `srcset` 都改为 `assets/images/example-article/文件名`，共享脚本和样式使用 `assets/` 相对路径。构建脚本会把文件复制到这些位置。
2. 在 [catalog.json](../content/catalog.json) 数组末尾追加一项，例如 `{"slug":"example-article","layout":"research","date":"Jan 9, 2026","topics":["智能体开发"]}`，填写实际发布日期。文章列表和“下一篇”的顺序由该数组决定。首页单独生成 `index.html`，各篇对照页都使用 `<slug>.dual.html`。
3. 在根目录运行以下命令，提取英文段落并创建中文翻译草稿。只对新文章执行，避免覆盖已有译文。

```bash
python scripts/source.py example-article > content/example-article/en.txt
cp content/example-article/en.txt content/example-article/zh.txt
```

4. 翻译 `zh.txt`，保留原有行号和标签，在 [README](../README.md) 的文章表格里添加译文和原站链接。
5. 构建并运行检查，打开 `dist/example-article.dual.html` 核对中英段落、表格、代码和图片。新增文章无需改动既有文件的编号。

目前支持三类页面。Anthropic 工程文章沿用 `research`，Claude 资源文章用 `claude`，Claude Code 最佳实践用 `docs`。最后一种另有 `zh.html` 模板，官方双语页面的标记各自独立，由 `scripts/docs_page.py` 配对。生成器读取已经整理好的本地 HTML。它不负责抓取和翻译新文章。遇到新组件或原站改版时，需核对 `scripts/source.py` 的选择器和 `scripts/render.py` 的正文处理逻辑。

## 设置首页

- `topics` 至少填一个主题。可选“智能体开发”“上下文工程”“工具与 MCP”“Claude Code”“评估与可靠性”“基础设施”“安全与隐私”。列表第一个主题显示在卡片上，其他主题也能用于筛选。要增加分类，在 `scripts/home.py` 中调整 `TOPICS`。
- 每篇在 `images/` 下提供一张方形 `card.webp` 作为列表封面。也可以在目录项中填写 `"thumbnail":"文件名"`，复用该篇已有的图片。
- 精选文章填写连续的 `featured` 序号（从 1 开始）和简短中文 `summary`。横向封面默认使用 `images/01-1440w.webp`，缺少时使用列表封面。至少保留一篇精选。
- 首页结构在 `templates/home.html`，样式和交互在 `assets/home.css` 与 `assets/home.js`。构建脚本会从中英文段落和标题生成本地搜索数据，无需手工编辑索引。

## 检查特殊排版

- 标题目录优先使用带锚点的二级标题。全文仅有三级标题时，使用带锚点的三级标题。保留官网原有的大小写和原文地址，站内文件名统一用小写。
- 引文、图片组的选项和图注需要翻译。为图片组内的每个标签和面板提供全篇唯一的 ID，并配对设置 `aria-controls` 和 `aria-labelledby`。原排版页需引入 `assets/gallery.js`。
- 带 YouTube 封面图的播放按钮需配置本篇对应的 `data-youtube` 视频 ID。外链视频使用 `preload="none"`，无需联网即可阅读正文。
- 较早的博客文章和现行文档可以并存。请按原文地址去重，并把停更说明中的新版文档链接指向对应的站内页面。

## 运行完整检查

安装浏览器测试依赖后，可以离线检查正文配对、代码块、图片、链接、目录、切换语言和四种屏宽下的排版。

```bash
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python scripts/build.py
python scripts/check.py
```

如果英文原网页有变化，可先把提取结果重定向到临时文件，检查增删的段落，随后同步维护 `en.txt` 和 `zh.txt`。构建时会检查原网页与英文段落的一致性。
