"""Generate the landing page and an offline bilingual search index."""

import json
from datetime import datetime
from html import escape
from pathlib import Path
from string import Template

from render import marker, render_name, rows
from source import PROJECT, articles, sources

TOPICS = [
    "智能体开发",
    "上下文工程",
    "工具与 MCP",
    "Claude Code",
    "评估与可靠性",
    "基础设施",
    "安全与隐私",
]


def date_labels(entry):
    raw = entry["date"]
    if entry["layout"] == "docs":
        return "", '<span lang="en">Claude Docs</span>'
    date = datetime.strptime(raw, "%b %d, %Y")
    return date.isoformat(), f'<time datetime="{date.date()}">{date:%Y.%m.%d}</time>'


def thumbnail(i):
    item = articles[i]
    name = item.get("thumbnail", "card.webp")
    if Path(name).name != name or not (sources[i] / "images" / name).is_file():
        raise ValueError(f"{item['slug']}: missing thumbnail {name}")
    return f"assets/images/{item['slug']}/{escape(name)}"


def card(i, zh, en, topics):
    item = articles[i]
    stamp, date = date_labels(item)
    return f'''<li class="entry" data-id="{i}" data-date="{stamp}" data-topics="{escape("|".join(topics))}">
  <a class="card" href="{render_name(i)}">
    <div class="card-meta"><span>{escape(topics[0])}</span>{date}</div>
    <div class="thumbnail"><img alt="" src="{thumbnail(i)}" width="828" height="828" loading="lazy"></div>
    <div class="card-text"><h3>{escape(zh)}</h3><p lang="en">{escape(en)}</p><p class="excerpt" hidden></p></div>
    <svg class="row-arrow" aria-hidden="true"><use href="#arrow"/></svg>
  </a>
</li>'''


def story(i, zh, en):
    item = articles[i]
    _, date = date_labels(item)
    # Reuse the article's responsive image set on the homepage.
    variants = []
    for width in (384, 640, 828, 1080, 1440, 1920, 2560):
        fn = f"01-{width}w.webp"
        if (sources[i] / "images" / fn).is_file():
            variants.append(f"assets/images/{item['slug']}/{fn} {width}w")
    image = f'src="{thumbnail(i)}"'
    if variants:
        image = f'src="{variants[-1].split()[0]}" srcset="{", ".join(variants)}" sizes="(max-width:740px) 90vw, (max-width:1160px) 51vw, (max-width:1600px) 52vw, 828px"'
    hidden = ' aria-hidden="true" inert' if item["featured"] != 1 else ""
    style = "story long" if len(zh) > 14 else "story"
    heading = escape(zh).replace("，", "，<br>", 1) if len(zh) > 14 else escape(zh)
    return f'''<a href="{render_name(i)}" class="{style}"{hidden}>
  <div class="story-copy">
    <div class="byline"><span><svg aria-hidden="true"><use href="#spark"/></svg>精选文章</span>{date}</div>
    <h2>{heading}</h2>
    <p lang="en">{escape(en)}</p>
    <p class="summary">{escape(item["summary"])}</p>
    <span class="read">阅读文章 <svg aria-hidden="true"><use href="#arrow"/></svg></span>
  </div>
  <div class="cover"><img alt="" width="1440" height="810" {image} {'loading="lazy"' if hidden else 'fetchpriority="high"'}></div>
</a>'''


def generate_home(output, titles, english):
    entries = []
    features = {}
    text = []
    order = sorted(
        range(len(articles)), key=lambda i: date_labels(articles[i])[0], reverse=True
    )
    for i, item in enumerate(articles):
        groups = item["topics"]
        if not groups or not set(groups).issubset(TOPICS):
            raise ValueError(f"Check topics for {item['slug']}")
        if "featured" in item:
            position = item["featured"]
            if position in features:
                raise ValueError("Duplicate featured position")
            features[position] = story(i, titles[i], english[i])
        entries.append(card(i, titles[i], english[i], groups))
        text.append(
            [marker.sub("", " ".join(rows(i, lang)[1:])) for lang in ("zh", "en")]
        )
    if sorted(features) != list(range(1, len(features) + 1)) or not features:
        raise ValueError("Number featured articles from 1 without gaps")
    # Use a local script so search works with file:// without a web server.
    (output / "assets/home-search.js").write_text(
        "window.homeSearch = " + json.dumps(text, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    filters = "".join(
        f'<button type="button" data-topic="{escape(topic)}" aria-pressed="false">{escape(topic)}</button>'
        for topic in TOPICS
        if any(topic in a["topics"] for a in articles)
    )
    template = Template((PROJECT / "templates/home.html").read_text(encoding="utf-8"))
    html = template.substitute(
        count=len(articles),
        total=f"{len(features):02}",
        filters=filters,
        stories="\n".join(features[n] for n in sorted(features)),
        cards="\n".join(entries[i] for i in order),
    )
    (output / "index.html").write_text(html, encoding="utf-8")
