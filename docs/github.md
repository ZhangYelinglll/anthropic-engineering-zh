# 把项目放到 GitHub

[返回项目首页](../README.md) · [更新译文或添加新文章](content.md)

先保存源码，按需生成离线阅读包。只有希望读者使用网址访问，并且已确认内容适合公开时，才需要启用 GitHub Pages。

## 1. 准备本地提交

在 `anthropic-engineering-zh` 项目目录打开终端。这里应当能看到 `README.md`、`content/`、`assets/` 和 `scripts/`。

如果直接使用已初始化的本地仓库，跳过初始化命令。如果从源码 ZIP 开始，请先解压，在含有 `README.md` 的项目目录中运行一次初始化命令。

```bash
git init -b main
```

用 `git status` 确认当前分支为 `main`。如果本机尚未设置 Git 提交身份，请把下面两项换成自己的姓名或昵称和 GitHub 已验证邮箱。也可以使用 [GitHub 邮箱设置](https://github.com/settings/emails)中显示的私密提交邮箱。这里的设置只用于当前仓库。

```bash
git config user.name "你的名字"
git config user.email "你的提交邮箱"
```

创建首次提交前，检查文件清单。生成的 `dist/`、`release/`、ZIP 和虚拟环境已由 `.gitignore` 排除。

```bash
git add .
git diff --cached --stat
git diff --cached --check
git commit -m "Add bilingual reader and 15 Anthropic and Claude articles"
```

## 2. 创建私有仓库并推送

下列两种方式任选一种。GitHub 仓库默认建议先选 **Private**。项目中有第三方文章全文、配图和字体，公开仓库或网站前请核实相关使用权限。

### 网页建仓，使用 Git 推送

1. 打开 [GitHub 新建仓库](https://github.com/new)，选择自己的账号，填写 `anthropic-engineering-zh`，选择 **Private**。描述可填“Anthropic 工程文章中英对照阅读器，支持逐段对照和离线阅读”。
2. 保持 README、.gitignore 和 License 三项为空，点击 **Create repository**。
3. 将下方的 `YOUR_USERNAME` 换为实际仓库所有者，或复制新仓库页面上的 HTTPS 地址。按本机凭据管理器的提示登录 GitHub。

```bash
git remote add origin https://github.com/YOUR_USERNAME/anthropic-engineering-zh.git
git push -u origin main
```

如果提示 `origin already exists`，先用 `git remote -v` 核对地址。已指向目标空仓库时直接运行推送命令。若远端已有其他提交，请先核对它们，避免强制推送覆盖历史。

### 用 GitHub CLI 一次完成

如果尚未创建远端仓库，并且已安装 [GitHub CLI](https://cli.github.com/)，可直接在本地首次提交后执行以下命令。仓库包含工作流文件，登录时一并请求工作流权限。

```bash
gh auth login --web --git-protocol https --scopes workflow
gh repo create anthropic-engineering-zh --private --source=. --remote=origin --push
```

完成后刷新 GitHub 仓库主页，检查 README 预览图、`content/catalog.json` 和 `.github/workflows/reader.yml` 都已出现在 `main` 分支。相关说明见 [GitHub 的本地代码导入指南](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)和 [gh repo create](https://cli.github.com/manual/gh_repo_create)。

## 3. 在 GitHub 下载离线版

在默认分支包含工作流且仓库启用了 Actions 的情况下，进入 **Actions → Reader → Run workflow**，选择 `main`。保持“同时发布至 GitHub Pages”未勾选，点击运行。构建通过后，在本次运行的 **Artifacts** 区域下载 `anthropic-engineering-zh`，完整解压并打开 `index.html`。详见 [GitHub 手动运行工作流](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)。

## 4. 可选的 GitHub Pages 网站

GitHub Free 的个人账号使用 Pages 需要公开仓库。部分付费方案支持私有仓库构建 Pages，网站仍可能对外公开。仅供个人阅读时可停在上一步。请先核对 [Pages 方案和可见性](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

1. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
2. 回到 **Actions → Reader → Run workflow**，选择 `main`，勾选“同时发布至 GitHub Pages”，再运行工作流。
3. 等待 `deploy` 完成，打开部署结果中的网址。常见项目地址为 `https://YOUR_USERNAME.github.io/anthropic-engineering-zh/`。检查文章列表、章节跳转和配图。工作流仅发布 `dist/`，详见 [Pages 自定义工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

## 5. 后续更新

按[维护指南](content.md)修改内容并通过本地检查，再提交改动。以下以更新《上下文检索简介》为例。

```bash
git add content/contextual-retrieval/zh.txt
git commit -m "Polish the Contextual Retrieval translation"
git push
```

新增文章时，一并提交它的目录、`content/catalog.json` 和 `README.md`。推送只更新仓库。需要更新下载包或网站时，再执行第 3 步或第 4 步。
