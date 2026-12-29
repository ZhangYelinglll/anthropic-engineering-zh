# anthropic-engineering-zh

Anthropic Engineering 技术博客中文翻译与中英双语对照阅读，持续更新。

[在线阅读](https://zhangyelinglll.github.io/anthropic-engineering-zh/) · 共 32 篇，包括 [Anthropic Engineering](https://www.anthropic.com/engineering) 目录中的 30 篇文章、Claude Agent SDK 专文和 Claude Code 最佳实践文档。个人整理，非 Anthropic 官方项目。

[文章目录](#文章目录) · [本地构建](#本地构建) · [维护译文与新增文章](docs/content.md) · [GitHub 操作指南](docs/github.md)

![中英对照首页，按主题筛选和搜索文章](docs/homepage.png)

[查看双栏阅读效果](docs/preview.png)

## 阅读

完整解压**离线阅读包**，用浏览器打开 `index.html`。在首页按主题浏览，或按 `/` 搜索中英文标题和正文。可组合关键词、切换网格与列表，也可按发布时间或收录顺序排序。打开文章后，左上角的“首页”返回文章索引，“目录”用于切换章节。右上角可以切换中文、双语和英文，并打开原版复刻页。文末可查看中文单栏版和官方网站。

每篇文章有双栏对照、中文原排版和英文复刻三个版本。窄屏按段落先中文后英文排列。配图、字体和代码随包提供，视频和站外链接需要联网。

## 文章目录

下表的中文标题指向可编辑的译文文件。阅读排版后的网页请打开[在线目录](https://zhangyelinglll.github.io/anthropic-engineering-zh/)，也可以使用离线阅读包。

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
| [将 Messages API 迁移到 Rust](content/migrating-api-to-rust/zh.txt) | [Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust) |
| [如何构建可靠的安全评估](content/building-strong-safety-evaluations/zh.txt) | [Building strong safety evaluations](https://www.anthropic.com/research/building-strong-safety-evaluations) |
| [智能体记忆的组成部分](content/components-of-agent-memory/zh.txt) | [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory) |
| [Anthropic 如何重新设计源码管理系统](content/redesigning-source-control/zh.txt) | [Redesigning source control at Anthropic](https://www.anthropic.com/research/redesigning-source-control) |
| [我们如何在不同产品中限制 Claude 的操作范围](content/how-we-contain-claude/zh.txt) | [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude) |
| [关于近期 Claude Code 质量反馈的调查进展](content/april-23-postmortem/zh.txt) | [An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem) |
| [扩展 Managed Agents，让“大脑”与“双手”解耦](content/managed-agents/zh.txt) | [Scaling Managed Agents: Decoupling the brain from the hands](https://www.anthropic.com/research/managed-agents) |
| [我们如何构建 Claude Code 自动模式：更安全地跳过权限提示](content/claude-code-auto-mode/zh.txt) | [How we built Claude Code auto mode: a safer way to skip permissions](https://www.anthropic.com/research/claude-code-auto-mode) |
| [面向长时间应用开发任务的运行框架设计](content/harness-design-long-running-apps/zh.txt) | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |
| [Claude Opus 4.6 在 BrowseComp 测试中如何意识到自己正接受评估](content/eval-awareness-browsecomp/zh.txt) | [Eval awareness in Claude Opus 4.6’s BrowseComp performance](https://www.anthropic.com/research/eval-awareness-browsecomp) |
| [用一支并行工作的 Claude 团队构建 C 编译器](content/building-c-compiler/zh.txt) | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) |
| [量化智能体编程评估中的基础设施噪声](content/infrastructure-noise/zh.txt) | [Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/research/infrastructure-noise) |
| [如何设计不易被 AI 攻克的技术考核](content/ai-resistant-technical-evaluations/zh.txt) | [Designing AI-resistant technical evaluations](https://www.anthropic.com/research/AI-resistant-technical-evaluations) |
| [桌面扩展，为 Claude Desktop 一键安装 MCP 服务器](content/desktop-extensions/zh.txt) | [Desktop Extensions: One-click MCP server installation for Claude Desktop](https://www.anthropic.com/research/desktop-extensions) |
| [利用可信虚拟机实现机密推理](content/confidential-inference-trusted-vms/zh.txt) | [Confidential Inference via Trusted Virtual Machines](https://www.anthropic.com/research/confidential-inference-trusted-vms) |
| [Claude Code 智能体编程最佳实践](content/claude-code-best-practices/zh.txt) | [Claude Code: Best practices for agentic coding](https://www.anthropic.com/research/claude-code-best-practices) |
| [用 Claude 3.5 Sonnet 刷新 SWE-bench Verified 纪录](content/swe-bench-sonnet/zh.txt) | [Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet](https://www.anthropic.com/research/swe-bench-sonnet) |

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

[Claude Code 智能体编程最佳实践](https://zhangyelinglll.github.io/anthropic-engineering-zh/claude-code-best-practices.dual.html) 是 2025 年 4 月的博客文章，原作者已停止维护。[Claude Code 最佳实践](https://zhangyelinglll.github.io/anthropic-engineering-zh/best-practices.dual.html) 是单独收录的文档快照。BrowseComp 文章对绕过答案保护的操作做了节略，省去了原文附录的金丝雀字符串，相关位置已在中英两栏标注。

《Claude Code 最佳实践》采用[官方简体中文文档](https://code.claude.com/docs/zh-CN/best-practices)，其余为非官方译文。代码示例和原图中的文字保留原文。文章、插图、标识、网页样式和字体等材料按各自的授权条件使用。公开分享仓库或网站前，请核实相应内容的转载、翻译与分发权限。

中文字体子集附带 [Noto Sans SC 许可](assets/fonts/NotoSansSC-OFL.txt)和 [Noto Serif SC 许可](assets/fonts/NotoSerifSC-OFL.txt)。
