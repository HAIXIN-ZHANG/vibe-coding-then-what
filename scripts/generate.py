#!/usr/bin/env python3
"""Regenerate the two-chapter preview from its checked-in article and SVG files."""

import argparse
import re
from html import escape, unescape
from pathlib import Path

BETA = Path(__file__).resolve().parents[1] / "site/public/beta"
PAGES = (
    ("index.html", "zh", 1),
    ("zh/read/preview-browser-foundations/index.html", "zh", 2),
    ("read/proof/a-page-and-a-system/index.html", "en", 1),
    ("read/proof/browser-foundations/index.html", "en", 2),
)
PALETTES = ("system", "white", "paper", "mist", "grey", "dark")
THEMES = {
    "zh": ("跟随系统", "白色", "纸色", "雾色", "灰色", "深色"),
    "en": ("System", "White", "Paper", "Mist", "Grey", "Dark"),
}
ICONS = {
    "book": ("0 0 24 24", "M12 6v13M12 7a7 7 0 0 0-8-1v12a7 7 0 0 1 8 1 7 7 0 0 1 8-1V6a7 7 0 0 0-8 1"),
    "expand": ("0 0 24 24", "M20 10V4H14M20 4L13 11M4 14V20H10M4 20L11 13"),
    "close": ("0 0 24 24", "M6 6 18 18M18 6 6 18"),
    "zoom-in": ("0 0 24 24", "M16 16l4 4M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM7 10h6m-3-3v6"),
    "zoom-out": ("0 0 24 24", "M16 16l4 4M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM7 10h6"),
    "chevron": ("0 0 10 10", "M2 3.5 5 6.5 8 3.5"),
    "check": ("0 0 16 16", "m3.5 8.5 3 3 6-7"),
}


def icon(name):
    box, path = ICONS[name]
    return (f'<svg class="trial-icon trial-icon-{name}" aria-hidden="true" focusable="false" '
            f'viewBox="{box}"><path d="{path}"/></svg>')


def replace_once(pattern, source, convert):
    result, count = re.subn(pattern, convert, source, flags=re.S)
    if count != 1:
        raise ValueError(f"Expected one {pattern!r}, found {count}")
    return result


def render_header(source, lang):
    def render(match):
        old = match[0]
        book = re.search(r'<(?:span|div) class="trial-book">(.*?)</(?:span|div)>', old, re.S)[1]
        if 'class="trial-book-name"' in old:
            book = re.search(r'<span class="trial-book-name">([^<]+)</span>', old)[1]
        attrs = re.search(r'<a class="trial-language" ([^>]+)>', old)[1]
        attrs = re.sub(r' aria-label="[^"]*"', '', attrs)
        switch = "EN" if lang == "zh" else "中文"
        switch_label = "Read in English" if lang == "zh" else "读中文"
        theme_label = "主题" if lang == "zh" else "Theme"
        names = THEMES[lang]
        rows = "\n".join(
            f'      <button type="button" role="radio" aria-checked="{str(i == 0).lower()}" '
            f'tabindex="-1" data-value="{value}">'
            f'<span aria-hidden="true" class="trial-swatch" data-swatch="{value}"></span>'
            f'<span>{name}</span>{icon("check")}</button>'
            for i, (value, name) in enumerate(zip(PALETTES, names))
        )
        return f'''<header class="trial-header">
  <div class="trial-book"><span class="trial-book-mark">{icon("book")}</span><span class="trial-book-name">{book}</span></div>
  <div class="trial-theme" hidden>
    <button type="button" class="trial-theme-trigger" aria-expanded="false" aria-controls="trial-palette">
      <span class="trial-visually-hidden">{theme_label} · </span><span class="trial-swatch" data-swatch="system" aria-hidden="true"></span><span class="trial-theme-name">{names[0]}</span>{icon("chevron")}
    </button>
    <div id="trial-palette" class="trial-palette" role="radiogroup" aria-label="{theme_label}" hidden>
{rows}
    </div>
  </div>
  <a class="trial-language" {attrs} aria-label="{switch_label}">{switch}</a>
</header>'''
    return replace_once(r'<header class="trial-header">.*?</header>', source, render)


def render_opener(source, lang, number):
    old = re.search(r'<p class="chapter-reading-time trial-edition"><span>[^<]*</span><span>([^<]+)</span></p>', source)
    if old:
        byline = old[1]
        source = source.replace(old[0], '<p class="trial-edition"></p>', 1)
    else:
        byline = re.search(r'<span class="trial-byline">([^<]+)</span>', source)[1]
    badge_label = f"两章试读 · 第 {number} 章" if lang == "zh" else f"Two-chapter preview · Chapter {number} of 2"
    badge = f"两章试读 · {number} / 2" if lang == "zh" else f"Two-chapter preview · {number} / 2"
    source = replace_once(
        r'<p class="trial-edition">.*?</p>', source,
        lambda _: f'<p class="trial-edition"><span aria-hidden="true">{badge}</span>'
                  f'<span class="trial-visually-hidden">{badge_label}</span></p>',
    )
    return replace_once(
        r'<p class="chapter-reading-time">(?:<span class="trial-byline">[^<]*</span>)?(<time [^>]+>[^<]+</time>)</p>',
        source,
        lambda match: f'<p class="chapter-reading-time"><span class="trial-byline">{byline}</span>{match[1]}</p>',
    )


def render_figures(source, page, lang, number):
    def render(match):
        figure = match[0]
        figure_number = match[1]
        link = re.search(r'<a class="chapter-figure-trigger" href="([^"]+)" aria-label="([^"]+)".*?</a>', figure, re.S)
        image = (page.parent / unescape(link[1])).resolve()
        if not image.is_relative_to(BETA / "figures") or image.suffix != ".svg":
            raise ValueError(f"Figure must use a checked-in trial SVG: {link[1]!r}")
        svg = image.read_text(encoding="utf-8").strip()
        if not (svg.startswith("<svg ") and svg.endswith("</svg>")):
            raise ValueError(f"Expected a standalone SVG: {image.name}")
        figure = replace_once(
            r'(<div class="chapter-figure-svg">)<svg\b.*?</svg>', figure,
            lambda art: art[1] + svg.replace("<svg ", '<svg aria-hidden="true" focusable="false" ', 1),
        )
        figure = replace_once(
            r'<a class="chapter-figure-trigger" .*?</a>', figure,
            lambda _: f'<a class="chapter-figure-trigger" href="{link[1]}" aria-label="{link[2]}">{icon("expand")}</a>',
        )
        label = f"图 {figure_number}" if lang == "zh" else f"Figure {figure_number}"
        separator = "　" if lang == "zh" else ". "
        return replace_once(
            rf'<figcaption>(?:{re.escape(label + separator)}|<span class="trial-figure-number">[^<]+</span><span class="trial-figure-caption">)(.*?)(?:</span>)?</figcaption>',
            figure,
            lambda caption: f'<figcaption><span class="trial-figure-number">{label}</span>'
                            f'<span class="trial-figure-caption">{caption[1]}</span></figcaption>',
        )
    pattern = rf'<figure class="chapter-figure" id="chapter-figure-({number}-[1-3])"[^>]*>.*?</figure>'
    matches = list(re.finditer(pattern, source, re.S))
    if [match[1] for match in matches] != [f"{number}-{i}" for i in (1, 2, 3)]:
        raise ValueError(f"Expected three ordered figures in {page.name}")
    return re.sub(pattern, render, source, flags=re.S)


def render_finish(source, lang):
    def render(match):
        card = match[0]
        title = re.search(r'<(?:strong|h2)>([^<]+)</(?:strong|h2)>', card)[1]
        prompts = re.findall(r'<(?:p|li)>([^<]+)</(?:p|li)>', card)
        if len(prompts) != 2:
            raise ValueError("Expected exactly two feedback prompts")
        version = re.search(r'class="trial-version">([^<]+)</', card)[1]
        previous = re.search(r'<a [^>]+ rel="prev">[^<]+</a>', card)[0]
        navigation = "章节导航" if lang == "zh" else "Chapter navigation"
        top = "回到开头" if lang == "zh" else "Back to top"
        return f'''<footer class="trial-finish">
  <h2>{title}</h2>
  <ul>
    <li>{prompts[0]}</li>
    <li>{prompts[1]}</li>
  </ul>
  <nav class="trial-finish-actions" aria-label="{navigation}">
    {previous}
    <span class="trial-version">{version}</span>
    <a href="#reading">{top} ↑</a>
  </nav>
</footer>'''
    return replace_once(
        r'<footer class="trial-finish">.*?</footer>(?:\s*<nav class="trial-turn"[^>]*>.*?</nav>)?',
        source, render,
    )


def render_dialog(source, lang):
    if lang == "zh":
        title, close, larger, reset, scroll, back = "图 {number}", "关闭", "放大", "还原", "图像滚动区", "回到原文"
    else:
        title, close, larger, reset, scroll, back = "Figure {number}", "Close", "Zoom in", "Reset zoom", "Scrollable image", "Back to the text"
    dialog = f'''<dialog class="chapter-figure-dialog" aria-labelledby="large-figure-title" data-title-template="{title}" data-zoom-in="{larger}" data-zoom-out="{reset}">
  <div class="trial-dialog-header">
    <form method="dialog"><button type="submit" aria-label="{close}" autofocus>{icon("close")}</button></form>
    <h2 id="large-figure-title"></h2>
    <button type="button" class="trial-zoom" aria-label="{larger}" aria-pressed="false">{icon("zoom-in")}{icon("zoom-out")}</button>
  </div>
  <div class="chapter-figure-dialog-scroll" role="region" aria-label="{scroll}" tabindex="0">
    <figure class="trial-dialog-figure"><div class="trial-dialog-art"></div><figcaption class="trial-dialog-caption"></figcaption></figure>
  </div>
  <form method="dialog" class="trial-dialog-footer"><button type="submit">{back}</button></form>
</dialog>'''
    return replace_once(r'<dialog class="chapter-figure-dialog"[^>]*>.*?</dialog>', source, lambda _: dialog)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check generated markup and line endings without rewriting the four HTML files.")
    args = parser.parse_args()
    pending = []
    for name, lang, number in PAGES:
        page = BETA / name
        original = page.read_bytes()
        source = original.decode("utf-8").replace("\r\n", "\n")
        source = render_opener(render_header(source, lang), lang, number)
        source = render_figures(source, page, lang, number)
        if number == 2:
            source = render_finish(source, lang)
        source = render_dialog(source, lang).encode("utf-8")
        if source != original:
            pending.append((page, source))
    if args.check and pending:
        parser.exit(1, "Preview needs regeneration: " + ", ".join(str(page.relative_to(BETA)) for page, _ in pending) + "\n")
    for page, source in pending:
        page.write_bytes(source)
    print(f"Verified {len(PAGES)} preview pages" if args.check else f"Regenerated {len(pending)} preview pages")


if __name__ == "__main__":
    main()
