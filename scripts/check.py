import argparse
import re
from urllib.parse import urlsplit

from render import both, render_name
from source import BS, articles, files, is_docs
from source import DIST as root

HOME = (root / "index.html").as_uri()
FIRST_STORY = next(
    item["slug"] + ".dual.html" for item in articles if item.get("featured") == 1
)
ARTICLE_LINKS = {item["slug"] + ".dual.html" for item in articles}


def clean(t):
    return re.sub(r"[\s\u200d]+", "", t)


def check_home():
    page = BS((root / "index.html").read_text(encoding="utf-8"), "lxml")
    story = page.select_one("#feature a.story")
    assert story and story.get("href") == FIRST_STORY, story
    entries = page.select("#cards .entry")
    assert len(entries) == len(articles), len(entries)
    paths = set()
    for entry in entries:
        cards = entry.select("a.card[href]")
        assert len(cards) == 1 and entry.select_one("img[src]"), entry
        path = cards[0]["href"]
        assert path in ARTICLE_LINKS and path not in paths, path
        assert (root / path).is_file(), path
        paths.add(path)
    assert paths == ARTICLE_LINKS, ARTICLE_LINKS - paths
    for image in page.select("img"):
        src = image["src"]
        url = urlsplit(src)
        path = (root / url.path).resolve()
        assert not url.scheme and not url.netloc, src
        assert path.is_relative_to(root) and path.is_file(), src
    print(f"Homepage: {len(entries)} articles and local images OK", flush=True)


def check_docs():
    for i in range(len(files)):
        if is_docs(i):
            en = BS(files[i].read_text(encoding="utf-8"), "lxml")
            zh = BS(
                files[i].with_suffix(".zh.html").read_text(encoding="utf-8"), "lxml"
            )
        else:
            en, zh = both(i)
        page = BS((root / render_name(i)).read_text(encoding="utf-8"), "lxml")
        result = [el.get("id") for el in page.select("[id]")]
        assert len(result) == len(set(result)), {
            id for id in result if result.count(id) > 1
        }
        for lang, doc in [("zh", zh), ("en", en)]:
            all_text = clean(" ".join(t.text for t in page.select(f"main .{lang}")))
            for el in doc.select("[data-unit]"):
                label = el.text
                if el.name == "li" and el.find("ul"):
                    label = el.get_text().split(el.ul.get_text())[0]
                assert clean(label) in all_text, (
                    i,
                    lang,
                    el.get("data-unit"),
                    label[:100],
                )
        assert len(page.select('.toolbar .home[href="index.html"]')) == 1, i
        assert len(page.select(".library a")) == len(files)
        assert [node["href"] for node in page.select(".library a")] == [
            render_name(j) for j in range(len(files))
        ]
        for f in [files[i], root / render_name(i), files[i].with_suffix(".zh.html")]:
            html = BS(f.read_text(encoding="utf-8"), "lxml")
            for el in html.select("img[srcset]"):
                for candidate in el["srcset"].split(","):
                    src = candidate.strip().split()[0]
                    assert (root / src).is_file(), (f, src)
            for link in html.select(
                "a[href], link[href], image[href],script[src],img[src]"
            ):
                src = link.get("href") or link.get("src")
                if not src or urlsplit(src).scheme:
                    continue
                path, _, frag = src.partition("#")
                if path:
                    assert (root / path).is_file(), (f, path)
                elif frag:
                    assert html.find(id=frag), (f, frag)
        assert [x.text for x in en.select("pre code")] == [
            x.text for x in page.select("pre code")
        ]
        assert [x["src"] for x in en.select("article img")] == [
            x["src"] for x in page.select("article img")
        ]
        print(
            i,
            len(zh.select("[data-unit]")),
            "text, links, code and images OK",
            flush=True,
        )


def check_home_browser(page):
    from playwright.sync_api import expect

    links = page.locator("#cards .entry a.card:visible")

    def check_results(expected):
        expect(links).to_have_count(len(expected))
        actual = links.evaluate_all("links => links.map(a => a.getAttribute('href'))")
        assert set(actual) == expected, (actual, expected)

    def check_width():
        width = page.viewport_size["width"]
        scroll_width = page.evaluate("document.documentElement.scrollWidth")
        assert scroll_width <= width, ("index.html", width, scroll_width)

    page.goto(HOME)
    page.evaluate("document.fonts.ready")
    page.evaluate(
        'Promise.all([...document.images].map(img => {img.loading="eager"; return img.decode()}))'
    )
    check_width()
    check_results(ARTICLE_LINKS)
    if page.viewport_size["width"] != 1440:
        return

    story = page.locator("#feature a.story:visible")
    expect(story).to_have_attribute("href", FIRST_STORY)
    page.locator("#next-story").click()
    expect(story).not_to_have_attribute("href", FIRST_STORY)
    assert story.get_attribute("href") in ARTICLE_LINKS
    page.locator("#prev-story").click()
    expect(story).to_have_attribute("href", FIRST_STORY)

    query = page.locator("#query")
    query.fill("上下文检索简介")
    check_results({"contextual-retrieval.dual.html"})
    query.fill("XLA")
    expect(
        page.locator(
            '.entry:visible a[href="a-postmortem-of-three-recent-issues.dual.html"] mark'
        )
    ).to_be_visible()
    query.fill("notapossiblequeryxyz")
    check_results(set())
    expect(page.locator("#empty")).to_be_visible()
    page.locator("#reset").click()
    expect(query).to_have_value("")
    expect(page.locator("#empty")).to_be_hidden()
    check_results(ARTICLE_LINKS)

    page.locator('button[data-topic="Claude Code"]').click()
    check_results(
        {
            item["slug"] + ".dual.html"
            for item in articles
            if "Claude Code" in item["topics"]
        }
    )
    page.locator('button[data-topic=""]').click()
    check_results(ARTICLE_LINKS)
    for layout in ("list", "grid"):
        page.locator(f'[data-view="{layout}"]').click()
        expect(page.locator("#cards")).to_have_attribute("data-layout", layout)
        check_results(ARTICLE_LINKS)
        check_width()

    story.click()
    page.wait_for_url((root / FIRST_STORY).as_uri())
    page.evaluate(
        'Promise.all([...document.querySelectorAll(".hero img")].map(img => img.decode()))'
    )
    page.locator('.toolbar .home[href="index.html"]').click()
    page.wait_for_url(HOME)
    page.locator("#feature .story:visible img").evaluate("img => img.decode()")
    check_results(ARTICLE_LINKS)
    print("Homepage navigation, search, topics and layouts OK", flush=True)


def browser():
    from playwright.sync_api import sync_playwright

    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(offline=True)
        page.set_default_timeout(6500)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("requestfailed", lambda r: errors.append(r.url))
        page.on(
            "request",
            lambda r: errors.append(r.url) if r.url.startswith("http") else None,
        )
        for width in [1440, 390, 800, 320]:
            page.set_viewport_size({"width": width, "height": 864})
            check_home_browser(page)
            for i in range(len(files)):
                page.goto((root / render_name(i)).as_uri())
                page.evaluate("document.fonts.ready")
                page.evaluate(
                    'Promise.all([...document.querySelectorAll("article img")].map(i=>{i.loading="eager";return i.decode()}))'
                )
                page.wait_for_timeout(120)
                sw = page.evaluate("document.documentElement.scrollWidth")
                assert sw <= width, (i, width, sw)
                if width > 750:
                    bad = page.evaluate("""[...document.querySelectorAll('.reading .pair')].filter(e=>{
       const a=e.children[0].getBoundingClientRect(),b=e.children[1].getBoundingClientRect();
       return !e.closest('[role="tabpanel"][hidden]') && (a.y!==b.y || a.width===0 || a.right>b.left || b.width===0)
     }).map(e=>e.className)""")
                    assert not bad, (i, width, bad)
                if width in (1440, 390):
                    page.locator("summary").nth(0).click()
                    assert page.locator(".library a:visible").count() == len(files)
                    page.keyboard.press("Escape")
                    page.locator("summary").nth(1).click()
                    target = page.locator(".chapters a").nth(1).get_attribute("href")
                    page.locator(".chapters a").nth(1).click()
                    page.wait_for_timeout(80)
                    assert page.url.endswith(target), (page.url, target)
                    # Section IDs may start with a number, which requires CSS escaping.
                    target = "#" + page.evaluate("id => CSS.escape(id)", target[1:])
                    top = page.locator(target).bounding_box()["y"]
                    assert 64 <= top < 250, (page.url, top)
                    for mode in ("zh", "en", "both"):
                        page.locator("[data-mode=" + mode + "]").click()
                        page.wait_for_timeout(65)
                        pos = page.locator(target).bounding_box()["y"]
                        assert abs(pos - top) < 4, (i, width, mode, pos, top)
                        assert page.locator(target + " > .zh").is_visible() == (
                            mode != "en"
                        )
                        assert page.locator(target + " > .en").is_visible() == (
                            mode != "zh"
                        )
                    for group in page.locator(".gallery [role=tablist]").all():
                        tabs = group.get_by_role("tab")
                        for tab in tabs.all():
                            tab.click()
                            panel = page.locator(
                                "#" + tab.get_attribute("aria-controls")
                            )
                            assert panel.is_visible()
                            assert panel.locator("img").count() == 1
                        tabs.last.press("Home")
                        assert tabs.first.get_attribute("aria-selected") == "true"
                    if is_docs(i):
                        assert page.locator(".doc-example pre").count() == 15
                        assert page.locator(".doc-table").count() == 3
                        assert page.locator(".doc-callout").count() == 19
                    elif page.locator("article .zoom").count():
                        page.locator("article .zoom:visible").last.click()
                        zoom = page.locator("dialog[open] img")
                        zoom.wait_for(state="visible")
                        zoom.evaluate("img => img.decode()")
                        assert page.locator("dialog").is_visible()
                        page.keyboard.press("Escape")
                        page.locator("dialog").wait_for(state="hidden")
                    if files[i].stem in (
                        "claude-think-tool",
                        "effective-harnesses-for-long-running-agents",
                    ):
                        for lang in ("zh", "en"):
                            page.locator(f".{lang} [role=doc-noteref]").click()
                            assert page.url.endswith("#footnote-1")
                            page.locator(f".{lang} [role=doc-backlink]").click()
                            assert page.url.endswith("footnote-ref-1")
                    if (
                        files[i].stem in ("advanced-tool-use", "claude-think-tool")
                        or page.locator('[aria-label="Expand code"]').count()
                    ):
                        expand = page.locator('[aria-label="Expand code"]').first
                        expand.click()
                        page.wait_for_timeout(460)
                        assert (
                            page.locator(".PbWBnq_ScrollArea--expanded").bounding_box()[
                                "height"
                            ]
                            > 301
                        )
                        page.locator('[aria-label="Collapse code"]').click()
                        page.wait_for_timeout(460)
                        assert page.locator(".PbWBnq_ScrollArea--expanded").count() == 0
                print(width, i, sw, "OK", flush=True)
        for width in [1440, 390]:
            page.set_viewport_size({"width": width, "height": 920})
            for file in files:
                for article in [file, file.with_suffix(".zh.html")]:
                    page.goto(article.as_uri())
                    page.evaluate("document.fonts.ready")
                    page.evaluate(
                        'Promise.all([...document.querySelectorAll("article img")].map(i=>{i.loading="eager";return i.decode()}))'
                    )
                    assert page.locator("h1").first.is_visible()
                    if file.name == "best-practices.html":
                        assert page.locator("#content h2[id]").count() == 9
                    assert (
                        page.evaluate("document.documentElement.scrollWidth") <= width
                    ), (article, width)
                    assert (
                        page.evaluate(
                            "document.querySelectorAll('article h2[id],article h3[id],#content h2[id]').length"
                        )
                        > 0
                    )
                    print(width, article.name, "OK", flush=True)
        page.set_viewport_size({"width": 1440, "height": 960})
        page.goto((root / "building-effective-agents.html").as_uri())
        page.click('[aria-label="Enter focus mode"]')
        assert page.locator(".read-focus").count()
        page.locator("button.focus-toggle").click()
        assert not page.locator(".read-focus").count()
        page.locator(".dU5k9q_trigger").first.click()
        page.wait_for_timeout(300)
        page.locator(".dU5k9q_trigger").first.click()
        assert (
            page.locator(".dU5k9q_trigger").first.get_attribute("aria-expanded")
            == "false"
        )
        page.goto(HOME)
        page.locator("#feature a.story:visible").click()
        page.wait_for_url((root / FIRST_STORY).as_uri())
        page.evaluate(
            'Promise.all([...document.querySelectorAll(".hero img")].map(img => img.decode()))'
        )
        for i in range(len(files)):
            page.locator("summary").first.click()
            page.locator(".library a").nth(i).click()
            assert page.url.endswith(render_name(i))
        page.locator("summary").first.click()
        search = page.locator(".library input")
        search.fill("Claude Code 最佳实践")
        # The 2025 engineering article and the documentation snapshot are distinct.
        matches = page.locator(".library a:visible")
        assert set(
            matches.evaluate_all("links => links.map(a => a.getAttribute('href'))")
        ) == {
            "best-practices.dual.html",
            "claude-code-best-practices.dual.html",
        }
        search.fill("智能体编程最佳实践")
        assert matches.count() == 1
        search.press("Enter")
        page.wait_for_url("**/claude-code-best-practices.dual.html")
        page.locator(".notice .zh a").click()
        page.wait_for_url("**/best-practices.dual.html")
        assert not errors, errors[:8]
        print("No JS errors, failed or remote requests. All tests passed.")
        b.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Check a built reader in dist/.")
    parser.add_argument("--static", action="store_true", help="Skip the Chromium tests")
    args = parser.parse_args()
    check_home()
    check_docs()
    if not args.static:
        browser()
