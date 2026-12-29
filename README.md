# anthropic-engineering-zh

Anthropic Engineering 技术博客中文翻译与中英双语对照阅读，持续更新。

当前收录 15 篇，涵盖智能体、工具调用、上下文工程、评估与工程实践。个人整理，非 Anthropic 官方项目。

[文章目录](#文章目录) · [本地构建](#本地构建) · [维护译文与新增文章](docs/content.md) · [GitHub 操作指南](docs/github.md)

![中英对照首页，按主题筛选和搜索文章](docs/homepage.png)

[查看双栏阅读效果](docs/preview.png)

## 阅读

完整解压**离线阅读包**，用浏览器打开 `index.html`。在首页按主题浏览，或按 `/` 搜索中英文标题和正文。可组合关键词、切换网格与列表，也可按发布时间或收录顺序排序。打开文章后，左上角的“首页”返回文章索引，“目录”用于切换章节。右上角可以切换中文、双语和英文，并打开原版复刻页。文末可查看中文单栏版和官方网站。

每篇文章有双栏对照、中文原排版和英文复刻三个版本。窄屏按段落先中文后英文排列。配图、字体和代码随包提供，视频和站外链接需要联网。

## 文章目录

下表的中文标题指向可编辑的译文文件。阅读排版后的网页请使用离线阅读包，或按下方步骤构建。

| 中文译文 | 英文来源 |
| --- | --- |
| [构建高效的智能体](content/building-effective-agents/zh.txt) | [Building effective agents](https://www.anthropic.com/research/building-effective-agents) |
| [使用 Claude Agent SDK 构建智能体](content/building-agents-with-the-claude-agent-sdk/zh.txt) | [Building agents with the Claude Agent SDK](https://claude.com/resources/articles/building-agents-with-the-claude-agent-sdk) |
| [Claude 开发者平台推出高级工具使用功能](content/advanced-tool-use/zh.txt) | [Introducing advanced tool use on the Claude Developer Platform](https://www.anthropic.com/research/advanced-tool-use) |
| [与智能体协作，为智能体开发好用的工具](content/writing-tools-for-agents/zh.txt) | [Writing effective tools for agents — with agents](https://www.anthropic.com/research/writing-tools-for-agents) |
| [“think”工具：让 Claude 在复杂的工具调用过程中停下来思考](content/claude-think-tool/zh.txt) | [The "think" tool: Enabling Claude to stop and think in complex tool use situations](https://www.anthropic.com/research/claude-think-tool) |
| [用 Agent Skills 让智能体胜任现实世界的任务](content/equipping-agents-for-the-real-world-with-agent-skills/zh.txt) | [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) |
| [如何为 AI 智能体做好上下文工程](content/effective-context-engineering-for-ai-agents/zh.txt) | [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) |
| [上下文检索简介](content/contextual-retrieval/zh.txt) | [Introducing Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) |
| [如何为长期运行的智能体设计高效的运行框架](content/effective-harnesses-for-long-running-agents/zh.txt) | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| [我们如何构建多智能体研究系统](content/multi-agent-research-system/zh.txt) | [How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) |
| [将代码执行与 MCP 结合，构建更高效的智能体](content/code-execution-with-mcp/zh.txt) | [Code execution with MCP: Building more efficient agents](https://www.anthropic.com/research/code-execution-with-mcp) |
| [读懂 AI 智能体评估](content/demystifying-evals-for-ai-agents/zh.txt) | [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) |
| [减少授权弹窗，让 Claude Code 更安全、更自主](content/claude-code-sandboxing/zh.txt) | [Beyond permission prompts: making Claude Code more secure and autonomous](https://www.anthropic.com/research/claude-code-sandboxing) |
| [Claude Code 最佳实践](content/best-practices/zh.txt) | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) |
| [近期三起故障复盘](content/a-postmortem-of-three-recent-issues/zh.txt) | [A postmortem of three recent issues](https://www.anthropic.com/research/a-postmortem-of-three-recent-issues) |

## 本地构建

从 GitHub 的 **Code → Download ZIP** 下载的是项目源码。已有离线阅读包的读者可以跳过这一步。

使用 Python 3.10 或更新版本。在仓库根目录执行以下命令，示例适用于 macOS 和 Linux。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/build.py --zip
python scripts/check.py --static
```

Windows PowerShell 可分别用 `py -m venv .venv` 和 `.\.venv\Scripts\Activate.ps1` 替换前两行。运行完成后，打开 `dist/index.html`，或将 `release/anthropic-engineering-zh.zip` 复制到另一台设备解压阅读。

## 文件组织

```text
content/
  catalog.json                 主题、精选顺序、布局类型和日期
  building-effective-agents/   每篇文章一个目录
    en.html                    已本地化的英文网页
    en.txt                     提取的英文段落
    zh.txt                     对应的中文段落
    images/                    本篇配图
assets/                        公用样式、脚本、字体和图像
templates/home.html            首页模板
scripts/                       提取、构建、检查与打包
docs/                          维护和发布指南
.github/workflows/reader.yml   手动构建，可选发布 GitHub Pages
dist/                          构建后生成的静态站点，Git 忽略
release/                       本地离线包，Git 忽略
```

## 来源与使用

《Claude Code 最佳实践》采用[官方简体中文文档](https://code.claude.com/docs/zh-CN/best-practices)，其余为非官方译文。代码示例和原图中的文字保留原文。文章、插图、标识、网页样式和字体等材料按各自的授权条件使用。公开分享仓库或网站前，请核实相应内容的转载、翻译与分发权限。

中文字体子集附带 [Noto Sans SC 许可](assets/fonts/NotoSansSC-OFL.txt)和 [Noto Serif SC 许可](assets/fonts/NotoSerifSC-OFL.txt)。
