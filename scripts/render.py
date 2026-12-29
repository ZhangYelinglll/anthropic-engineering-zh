"""Generate offline parallel texts from the local English pages and numbered translations."""

import re
from collections import Counter
from copy import deepcopy
from html import escape

from source import (
    ASSETS,
    articles,
    files,
    is_claude,
    is_docs,
    numbered_text,
    parse,
    parts,
    sources,
)

marker = re.compile(r"\[(/?)(\d+)(/?)\]")


def translate(node, text):
    original, tags = parts(node)
    assert Counter(m[0] for m in marker.finditer(text)) == Counter(
        m[0] for m in marker.finditer(original)
    ), (original, text)
    nested = node.find_all(["ul", "ol"], recursive=False)
    node.clear()
    stack = [(node, None)]
    pos = 0
    for match in marker.finditer(text):
        if pos < match.start():
            stack[-1][0].append(text[pos : match.start()])
        close, key, single = match.groups()
        if close:
            assert stack.pop()[1] == key, text
        else:
            tag = deepcopy(tags[key])
            if not single:
                tag.clear()
            stack[-1][0].append(tag)
            if not single:
                stack.append((tag, key))
        pos = match.end()
    assert len(stack) == 1, text
    if pos < len(text):
        node.append(text[pos:])
    for item in nested:
        node.append(item)


def rows(i, language="zh"):
    path = sources[i] / f"{language}.txt"
    lines = path.read_text(encoding="utf-8").splitlines()
    assert all(line.startswith(str(j) + " ") for j, line in enumerate(lines)), path
    return [line.split(" ", 1)[1] for line in lines]


def title(i, language):
    text = marker.sub("", rows(i, language)[0])
    return " ".join(text.split()) if language == "en" else text


def both(i):
    en, eng = parse(i)
    reference = (sources[i] / "en.txt").read_text(encoding="utf-8")
    if numbered_text(eng) != reference:
        raise ValueError(
            f"English passages differ from en.html for {files[i].stem}. Check en.txt and the translation before building."
        )
    zh, chn = parse(i)
    lines = rows(i)
    assert len(eng) == len(lines), (i, len(eng), len(lines))
    for label in zh.select(".gZk6bG_cta > span"):
        if label.text == "Explore courses":
            label.string = "浏览课程"
    for n, (a, b, t) in enumerate(zip(eng, chn, lines)):
        translate(b, t)
        a["data-unit"] = str(n)
        b["data-unit"] = str(n)
    return en, zh


def nestedhtml(tag):
    return tag.decode_contents().strip().replace("viewbox=", "viewBox=")


def render_name(i):
    return files[i].stem + ".dual.html"


def pair(a, b, cls="", anchor="", tag="div"):
    attrs = f' id="{anchor}"' if anchor else ""
    child = "span" if tag.startswith("h") else ("p" if cls == "p" else "div")
    return f'<{tag} class="pair {cls}"{attrs}><{child} class="zh" lang="zh-CN">{a}</{child}><{child} class="en" lang="en">{b}</{child}></{tag}>'


def multilang(a, b):
    return f'<span class="zh" lang="zh-CN">{escape(a)}</span><span class="en" lang="en">{escape(b)}</span>'


def links(node):
    for x in node.select('[id^="base-ui-"]'):
        del x["id"]
    for a in node.select("a[href]"):
        for i, path in enumerate(files):
            if a["href"].split("#")[0] == path.name:
                a["href"] = a["href"].replace(path.name, render_name(i))
                a.attrs.pop("target", None)


def img_html(im, wide=False):
    im = deepcopy(im)
    im.attrs.pop("style", None)
    im.attrs.pop("class", None)
    if "sizes" in im.attrs:
        im["sizes"] = (
            "(min-width: 1000px) 864px, 96vw"
            if wide
            else "(min-width: 1040px) 48vw, 94vw"
        )
    return str(im)


def lists(zh, en):
    typ = zh.name
    items = []
    for j, (a, b) in enumerate(
        zip(zh.find_all("li", recursive=False), en.find_all("li", recursive=False))
    ):
        zhlist = a.find(["ol", "ul"], recursive=False)
        enlist = b.find(["ol", "ul"], recursive=False)
        sub = ""
        if zhlist:
            sub = lists(zhlist.extract(), enlist.extract())
        text = pair(nestedhtml(a), nestedhtml(b), "list-text")
        items.append(f'<li value="{j + 1}">{text}{sub}</li>')
    return f'<{typ} class="points">{"".join(items)}</{typ}>'


def prose_table(zh, en):
    """Align corresponding rows even when cells contain multiple paragraphs or lists."""

    def cells(row):
        return "".join(
            f'<div role="{cell["role"]}">{nestedhtml(cell.div)}</div>'
            for cell in row.find_all(recursive=False)
        )

    heading = ""
    if en.h2:
        heading = pair(nestedhtml(zh.h2), nestedhtml(en.h2), "table-heading", tag="h3")
    columns = len(en.select("[role=columnheader]"))
    rows = []
    for j, (a, b) in enumerate(
        zip(zh.select("[role=row]"), en.select("[role=row]"), strict=True)
    ):
        cls = "table-row" if j else "table-row table-header"
        rows.append(
            f'<div class="pair {cls}" role="row">'
            f'<div class="zh" lang="zh-CN" role="presentation">{cells(a)}</div>'
            f'<div class="en" lang="en" role="presentation">{cells(b)}</div></div>'
        )

    def label_text(block):
        if block.h2:
            return block.h2.text
        return " / ".join(
            cell.text.strip() for cell in block.select("[role=columnheader]")
        )

    label = escape(label_text(zh) + " / " + label_text(en), quote=True)
    grid = f'<div role="table" aria-label="{label}">{"".join(rows)}</div>'
    caption = ""
    if zh.figcaption:
        caption = pair(
            nestedhtml(zh.figcaption.p), nestedhtml(en.figcaption.p), "caption"
        )
    return f'<div class="prose-table" style="--columns:{columns}">{heading}{grid}{caption}</div>'


def table(el):
    # Some articles omit the title or caption, use plain cells in the first
    # row, or include several paragraphs and lists inside a cell.
    rows = []
    for row in el.select("[role=row]"):
        cells = []
        for cell in row.find_all(recursive=False):
            tag = "th" if cell.get("role") == "columnheader" else "td"
            cells.append(f"<{tag}>{nestedhtml(cell.div or cell)}</{tag}>")
        rows.append("<tr>" + "".join(cells) + "</tr>")
    title = f"<h3>{nestedhtml(el.h2)}</h3>" if el.h2 else ""
    caption = nestedhtml(el.figcaption) if el.figcaption else ""
    layout = (
        "table-wrap wide-labels"
        if len(el.select("[role=columnheader]")) == 4
        else "table-wrap"
    )
    return f'{title}<div class="{layout}" tabindex="0"><table><tbody>{"".join(rows)}</tbody></table></div>{caption}'


def render_unit(a, b):
    ident = b.get("id", "")
    if b.name in ("p", "h2", "h3", "h4"):
        if not b.text.strip().replace("\u200d", ""):
            return ""
        return pair(
            nestedhtml(a),
            nestedhtml(b),
            b.name,
            ident,
            tag="div" if b.name == "p" else b.name,
        )
    if b.blockquote:
        return pair(
            nestedhtml(a.blockquote),
            nestedhtml(b.blockquote),
            "quotation",
            tag="blockquote",
        )
    if b.name in ("ul", "ol"):
        return lists(a, b)
    if b.name == "hr":
        return "<hr>"
    if b.select_one(".sg7Vka_update"):
        more = b.select_one(".sg7Vka_update .sg7Vka_viewMore")
        extra = (
            f'<a class="extra" href="{more["href"]}">{multilang("查看更多", more.get_text(strip=True))}</a>'
            if more
            else ""
        )
        return (
            '<aside class="notice">'
            + str(b.time)
            + render_unit(a.h3, b.h3)
            + render_unit(a.p, b.p)
            + extra
            + "</aside>"
        )
    if b.select_one(".gZk6bG_wrapper"):

        def course_link(tag):
            return f'<h3>{nestedhtml(tag.h3)}</h3><a href="{escape(tag.a["href"], quote=True)}" rel="noopener" target="_blank">{escape(tag.a.span.text)} ↗</a>'

        return (
            '<aside class="resources">'
            + img_html(b.img)
            + pair(course_link(a), course_link(b), "course")
            + "</aside>"
        )
    if b.select_one("[role=table]"):
        if len(b.select("[role=columnheader]")) in (2, 3):
            return prose_table(a, b)
        return pair(table(a), table(b), "data-table")
    if b.select_one("[role=tablist]"):
        tabs = []
        panels = []
        for left, right in zip(
            a.select("[role=tab]"), b.select("[role=tab]"), strict=True
        ):
            labels = multilang(left.text.strip(), right.text.strip())
            tabs.append(
                f'<button role="tab" id="{right["id"]}" aria-selected="{right["aria-selected"]}" aria-controls="{right["aria-controls"]}">{labels}</button>'
            )
        for left, right in zip(
            a.select("[role=tabpanel]"), b.select("[role=tabpanel]"), strict=True
        ):
            panels.append(
                f'<div role="tabpanel" id="{right["id"]}" aria-labelledby="{right["aria-labelledby"]}" aria-hidden="{right["aria-hidden"]}">{render_unit(left, right)}</div>'
            )
        return f'<div class="gallery"><div role="tablist">{"".join(tabs)}</div>{"".join(panels)}</div>'
    if b.video:
        return f'<figure class="clip">{b.video}</figure>'
    if b.pre:
        return str(b.select_one(".PbWBnq_container")).replace("viewbox=", "viewBox=")
    if play := b.select_one('button[aria-label="Play video"]'):
        video_id = play.get("data-youtube", "2MJDdzSXL74")
        return (
            '<figure class="video">'
            + img_html(b.img, True)
            + f'<button data-youtube="{video_id}" aria-label="播放视频" title="播放视频"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3v18l15-9z"/></svg></button></figure>'
        )
    if b.img:
        caption = ""
        if b.figcaption:
            caption = pair(
                nestedhtml(a.figcaption.div or a.figcaption),
                nestedhtml(b.figcaption.div or b.figcaption),
                "caption",
                tag="figcaption",
            )
        return f'<figure><button class="zoom" aria-label="查看大图">{img_html(b.img, True)}</button>{caption}</figure>'
    raise ValueError(str(b)[:200])


def contents(zh, en):
    selector = "[data-article-body], .w-richtext"

    def blocks(doc):
        return doc.select_one(selector).find_all(recursive=False) + doc.select(
            ".EaEYjq_Footnotes h2, .EaEYjq_Footnotes p, .UxquqW_Section h2, .UxquqW_Section h3, .UxquqW_Section p"
        )

    for doc in (zh, en):
        links(doc.article)
        if doc is zh:
            for anchor in doc.select("sup a[id]"):
                anchor["id"] = "zh-" + anchor["id"]
            for anchor in doc.select("a[role=doc-backlink]"):
                anchor["href"] = "#zh-" + anchor["href"][1:]
    return "\n".join(
        render_unit(a, b) for a, b in zip(blocks(zh), blocks(en), strict=True)
    )


def toc(headings):
    links = []
    for j, (id, z, e) in enumerate(headings):
        texts = multilang(z, e)
        links.append(
            f'<a href="#{id}"><span class="num">{j + 1:02}</span><span>{texts}</span></a>'
        )
    return "".join(links)


def icon(shape):
    return f'<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="{shape}"/></svg>'


arrow = icon("M5 10h10m-5-5 5 5-5 5")
back = icon("M16 10H4m5-5-5 5 5 5")
up = icon("M10 16V4m-5 5 5-5 5 5")
chev = icon("m6 8 4 4 4-4")
outlink = icon("M5 15 15 5M6 5h9v9")
book = icon(
    "M2 3.5c2-1 5-.9 8 1.2 3-2.1 6-2.2 8-1.2V16c-2-1-5-.8-8 1.2-3-2-6-2.2-8-1.2zM10 4.7v12.5"
)
listicon = icon("M3 5h1m3 0h10M3 10h1m3 0h10M3 15h1m3 0h10")


def original_layout(i, zh, title, english_title, output):
    # Preserve the source's full layout, and localize the article and its chapter links.
    slug = files[i].stem
    zh.html["lang"] = "zh-CN"
    zh.title.string = title + " | " + ("Claude" if is_claude(i) else "Anthropic")
    for e in zh.select("[data-unit]"):
        del e["data-unit"]
    for a in zh.select('article nav[aria-label="Table of contents"] a'):
        a.find_all("span")[-1].string = zh.find(id=a["href"][1:]).get_text().strip()
    for a in zh.select('article nav[aria-label="Table of contents"] p'):
        a.string = "目录"
    for a in zh.select("article header dl dt"):
        a.string = {"Team": "团队", "Published": "发布日期", "Topics": "主题"}.get(
            a.text, a.text
        )
    for a in zh.select("article .ZRjNxq_TopicSeeMore, article .sg7Vka_update a"):
        if a.get_text(strip=True) in ("View more", "See more..."):
            a.string = "查看更多"
    for a in zh.find_all(string=english_title):
        if a.parent.name != "title":
            a.replace_with(title)
    for a in zh.select("a[href]"):
        for path in files:
            if a["href"].split("#")[0] == path.name:
                a["href"] = a["href"].replace(path.name, path.stem + ".zh.html")
    sheet = zh.new_tag("link", rel="stylesheet", href="assets/zh.css")
    zh.head.append(sheet)
    (output / (slug + ".zh.html")).write_text(
        str(zh)
        .replace("viewbox=", "viewBox=")
        .replace("preserveaspectratio=", "preserveAspectRatio=")
        .replace("<clippath", "<clipPath")
        .replace("</clippath", "</clipPath"),
        encoding="utf-8",
    )


def render(i, titles, en_titles, output):
    docs = is_docs(i)
    if docs:
        from docs_page import build

        body, zh_title, en_title, headings = build(i, output)
        assert zh_title == titles[i] and en_title == en_titles[i]
        en = None
    else:
        en, zh = both(i)
        headings = [
            (h["id"], zh.find(id=h["id"]).get_text(strip=True), h.get_text().strip())
            for h in (en.select("article h2[id]") or en.select("article h3[id]"))
        ]
    name = titles[i]
    slug = files[i].stem
    sdk = is_claude(i)
    info = articles[i]
    canonical = (
        "https://code.claude.com/docs/en/best-practices"
        if docs
        else en.select_one("link[rel=canonical]")["href"]
    )
    mlist = ""
    for j, title in enumerate(titles):
        cur = ' aria-current="page"' if i == j else ""
        mlist += f'<a href="{render_name(j)}"{cur}><span class="num">{j + 1:02}</span><span>{multilang(title, en_titles[j])}</span></a>'
    if sdk or docs:
        wordmark = (ASSETS / "claude-wordmark.svg").read_text(encoding="utf-8")
    else:
        wordmark = str(en.select_one(".dU5k9q_logoWordmark")).replace(
            "viewbox=", "viewBox="
        )
    navlinks = toc(headings)
    cover = None if docs else en.select_one(".VYxBBq_Cover img")
    if sdk:
        art = str(
            en.select_one('article header [class*="__illustrationTile"] svg')
        ).replace("viewbox=", "viewBox=")
        media = f'<div class="illustration">{art}</div>'
    elif cover:
        media = (
            f'<button class="zoom" aria-label="查看封面大图">{img_html(cover)}</button>'
        )
    else:
        media = ""
    if docs:
        meta = [
            (
                "来源",
                '<a href="https://code.claude.com/docs/en/best-practices">Claude Code Docs</a>',
            ),
            (
                "中文",
                '<a href="https://code.claude.com/docs/zh-CN/best-practices">官方译文 ↗</a>',
            ),
        ]
    elif sdk:
        meta = [
            ("发布日期", info["date"]),
            ("分类", "Best practices"),
            ("产品", "Claude Code<br>Claude Platform"),
            ("阅读时间", "14 min"),
        ]
    else:
        items = en.select("article header dl a")
        meta = [
            ("发布日期", info["date"]),
            ("团队", str(items[0])),
            ("主题", "".join(str(a) for a in items[1:])),
        ]
    details = "".join(
        f'<div><dt>{label}</dt><dd lang="en">{value}</dd></div>'
        for label, value in meta
    )
    heading = multilang(name, en_titles[i])
    intro = render_unit(zh.article.header.p, en.article.header.p) if sdk else ""
    title = f"<h1>{heading}</h1>"
    if media:
        layout = f"""{title}
<div class="intro">
<nav class="contents" aria-label="章节目录">{navlinks}</nav>
<div class="art">{media}</div>
<dl>{details}</dl>
</div>"""
    else:
        layout = f"""<div class="intro plain"><nav class="contents" aria-label="章节目录">{navlinks}</nav>{title}<dl>{details}</dl></div>"""
    if not docs:
        original_layout(i, deepcopy(zh), name, en_titles[i], output)
        body = contents(zh, en)
    nxt = (i + 1) % len(files)
    result = f'''<!doctype html>
<html lang="zh-CN" data-view="both">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>{escape(name)} · 中英对照</title>
<link rel="canonical" href="{canonical}">
<link rel="icon" href="assets/{"claude-icon.svg" if sdk or docs else "anthropic-icon.png"}">
<link rel="stylesheet" href="assets/reader.css">
<script defer src="assets/reader.js"></script>
{('<script defer src="assets/gallery.js"></script>' if not docs and en.select_one("[role=tablist]") else "")}
{('<link rel="stylesheet" href="assets/docs/dual.css"><script defer src="assets/docs/dual.js"></script>' if docs else "")}
{('<script defer src="assets/code.js"></script>' if not docs and en.pre else "")}
</head>
<body class="{"claude" if sdk or docs else "research"}" id="top">
<header class="bar">
<div class="toolbar">
<div class="tools">
<a class="home" href="index.html" rel="home">{back}首页</a>
<details><summary>{book}<span>文章列表</span>{chev}</summary>
<nav class="library menu" aria-label="文章列表"><div class="search-books"><input type="search" placeholder="搜索中英文标题" aria-label="搜索中英文标题" autocomplete="off"></div>{mlist}<p class="no-results" hidden>没有匹配的文章</p></nav></details>
<details><summary>{listicon}<span>目录</span>{chev}</summary>
<nav class="chapters menu" aria-label="跳转到章节">{navlinks}</nav></details>
</div>
<a class="brand" href="#top" title="回到页首">{wordmark}</a>
<div class="tools right">
<div class="modes" role="group" aria-label="阅读模式">
<button data-mode="zh" aria-pressed="false" title="只看中文">中文</button><button data-mode="both" aria-pressed="true" title="中英对照">对照</button><button data-mode="en" aria-pressed="false" title="只看英文">EN</button>
</div>
<a class="source" href="{files[i].name}" title="打开英文原版复刻页" target="_blank" rel="noopener"><span>原版</span>{outlink}</a>
</div>
</div>
<div class="progress"></div>
</header>
<main>
<article>
<header class="hero">{layout}</header>
<section class="reading" aria-label="文章正文">
<div class="pair column-names"><div class="zh">中文译文</div><div class="en">English</div></div>
{intro}
{body}
</section>
</article>
<footer>
<nav><a href="{slug}.zh.html" target="_blank" rel="noopener">中文原排版 {outlink}</a><a href="{canonical}" target="_blank" rel="noopener">访问原文 {outlink}</a></nav>
<a class="next" href="{render_name(nxt)}"><small>{"下一篇" if nxt else "第一篇"}</small>{escape(titles[nxt])}{arrow}</a>
<a href="#top">回到顶部 {up}</a>
</footer>
</main>
<dialog id="lightbox"><button aria-label="关闭大图">×</button><img alt=""></dialog>
</body>
</html>
'''
    (output / render_name(i)).write_text(result, encoding="utf-8")
    return {
        "title": en_titles[i],
        "url": files[i].name,
        "date": info["date"],
        "headings": [
            {"title": text, "url": f"{files[i].name}#{anchor}"}
            for anchor, _, text in headings
        ],
    }
