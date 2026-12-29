import argparse
import re
from urllib.parse import urlsplit

from render import both, render_name
from source import BS, files, is_docs
from source import DIST as root


def clean(t):
    return re.sub(r"[\s\u200d]+", "", t)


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
        assert len(page.select(".library a")) == len(files)
        assert [node["href"] for node in page.select(".library a")] == [
            render_name(j) for j in range(len(files))
        ]
        for f in [files[i], root / render_name(i), files[i].with_suffix(".zh.html")]:
            html = BS(f.read_text(encoding="utf-8"), "lxml")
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
       return a.y!==b.y || a.width===0 || a.right>b.left || b.width===0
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
                    if is_docs(i):
                        assert page.locator(".doc-example pre").count() == 15
                        assert page.locator(".doc-table").count() == 3
                        assert page.locator(".doc-callout").count() == 19
                    else:
                        page.locator("figure .zoom").first.click()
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
                            "document.querySelectorAll('article h2[id],#content h2[id]').length"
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
        page.goto((root / "index.html").as_uri())
        for i in range(len(files)):
            page.locator("summary").first.click()
            page.locator(".library a").nth(i).click()
            assert page.url.endswith(render_name(i))
        page.locator("summary").first.click()
        search = page.locator(".library input")
        search.fill("Claude Code 最佳实践")
        assert page.locator(".library a:visible").count() == 1
        search.press("Enter")
        page.wait_for_url("**/best-practices.dual.html")
        assert not errors, errors[:8]
        print("No JS errors, failed or remote requests. All tests passed.")
        b.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Check a built reader in dist/.")
    parser.add_argument("--static", action="store_true", help="Skip the Chromium tests")
    args = parser.parse_args()
    check_docs()
    if not args.static:
        browser()
