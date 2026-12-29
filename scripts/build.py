"""Build the offline reader and the GitHub Pages site from the same source."""

import argparse
import json
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from home import generate_home
from render import render, title
from source import ASSETS, DIST, PROJECT, files, is_docs, sources


def generate(output):
    assets = output / "assets"
    shutil.copytree(
        ASSETS,
        assets,
        ignore=shutil.ignore_patterns("claude-wordmark.svg", ".DS_Store"),
    )
    titles = [title(i, "zh") for i in range(len(files))]
    en_titles = [title(i, "en") for i in range(len(files))]
    search_index = []
    for i, folder in enumerate(sources):
        if not is_docs(i):
            shutil.copyfile(folder / "en.html", output / files[i].name)
        if (folder / "images").is_dir():
            shutil.copytree(
                folder / "images",
                assets / "images" / folder.name,
                ignore=shutil.ignore_patterns(".DS_Store"),
            )
        print(f"{i + 1:02d}  {folder.name}", flush=True)
        search_index.append(render(i, titles, en_titles, output))
    generate_home(output, titles, en_titles)
    data = json.dumps(search_index, ensure_ascii=False, indent=2)
    (assets / "articles.js").write_text(
        f"window.articles = {data};\n", encoding="utf-8"
    )
    if len(list(output.glob("*.html"))) != 3 * len(files) + 1:
        raise ValueError("Expected the homepage and three pages per article")


def build():
    # Build into a temporary directory, preserving the previous site if parsing fails.
    with TemporaryDirectory(dir=PROJECT, prefix=".build-") as work:
        temp = Path(work)
        fresh = temp / "site"
        generate(fresh)
        previous = temp / "previous"
        if DIST.exists():
            if (
                not (DIST / "assets/articles.js").is_file()
                or not (DIST / "index.html").is_file()
            ):
                raise FileExistsError(
                    "dist/ is not a generated reader. Move it before building."
                )
            DIST.rename(previous)
        try:
            fresh.rename(DIST)
        except OSError:
            if previous.exists():
                previous.rename(DIST)
            raise
    print(f"Built {len(files) * 3 + 1} pages in dist/")


def package():
    output = PROJECT / "release" / "anthropic-engineering-zh.zip"
    output.parent.mkdir(exist_ok=True)
    with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
        for path in sorted(DIST.rglob("*")):
            if path.is_file():
                archive.write(path, path.relative_to(DIST))
    print(output.relative_to(PROJECT))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--zip", action="store_true", help="Also write an offline ZIP to release/"
    )
    args = parser.parse_args()
    build()
    if args.zip:
        package()
