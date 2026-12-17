#!/usr/bin/env python3
"""Apply shared portfolio chrome to legacy article HTML files."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SKIP = {
    "index.html",
    "archive.html",
    "resources.html",
    "categories.html",
    "resume.html",
}

SKIP_DIRS = {"MobaXtermKeygen", "assets", "scripts", ".git"}


def rel_root(file: Path) -> str:
    depth = len(file.relative_to(ROOT).parts) - 1
    return "" if depth == 0 else "../" * depth


def head_block(root: str, title: str, description: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/png" href="{root}images/k.png" />
  <title>{title} — Krunal Patel</title>
  <meta name="description" content="{description}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{root}assets/css/style.css" />
</head>
"""


def topbar(root: str, notes_active: bool = False, resources_active: bool = False) -> str:
    home_cls = "" if (notes_active or resources_active) else ' class="is-active-page"'
    notes_cls = ' class="is-active-page"' if notes_active else ""
    res_cls = ' class="is-active-page"' if resources_active else ""
    return f"""
  <header class="topbar" role="banner">
    <a href="{root}index.html" class="topbar__brand" aria-label="Krunal Patel — home">
      <span class="dot" aria-hidden="true"></span>
      <span>Krunal Patel</span>
    </a>
    <nav class="topbar__nav" aria-label="Site navigation">
      <ul id="topnav">
        <li{home_cls}><a href="{root}index.html">Home</a></li>
        <li{notes_cls}><a href="{root}archive.html">Notes</a></li>
        <li{res_cls}><a href="{root}resources.html">Resources</a></li>
      </ul>
    </nav>
    <nav class="topbar__actions" aria-label="Primary">
      <a href="{root}docs/KrunalCV.pdf" target="_blank" rel="noopener" class="btn btn--ghost">Resume</a>
      <button class="menu-btn" type="button" id="menuBtn" aria-label="Open menu" aria-controls="drawer" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
    </nav>
  </header>
  <nav id="drawer" class="drawer" aria-label="Mobile navigation" aria-hidden="true">
    <button class="drawer__close" type="button" id="drawerClose" aria-label="Close menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
    <a href="{root}index.html" data-drawer-link>Home</a>
    <a href="{root}archive.html" data-drawer-link>Notes</a>
    <a href="{root}resources.html" data-drawer-link>Resources</a>
  </nav>
"""


def footer_block(root: str) -> str:
    return f"""
      <footer class="footer">
        © <span id="year"></span> Krunal Patel · <a href="{root}index.html">Portfolio</a>
      </footer>
    </main>
  </div>
  <script src="{root}assets/js/main.js" defer></script>
</body>
</html>
"""


def extract_article_parts(html: str) -> tuple[str, str, str] | None:
    if "article prose" in html and "page-wrapper" not in html:
        return None
    if "page-wrapper" not in html:
        return None

    title_m = re.search(r"<title>(.*?)</title>", html, re.I | re.S)
    title = re.sub(r"\s*-\s*Krunal Patel\s*$", "", title_m.group(1).strip()) if title_m else "Note"
    title = re.sub(r"\s+", " ", title)

    meta = ""
    meta_m = re.search(r"<p>Posted by.*?</p>", html, re.I | re.S)
    if meta_m:
        meta = meta_m.group(0).replace("<p>", "").replace("</p>", "")

    anchor = html.find('<section id="wrapper">')
    if anchor == -1:
        anchor = html.find('<section id="banner">')
    if anchor == -1:
        return None

    body_wrapper = html.find('<div class="wrapper">', anchor)
    if body_wrapper == -1:
        return None
    inner_tag = html.find('<div class="inner">', body_wrapper)
    if inner_tag == -1:
        return None
    content_start = html.find(">", inner_tag) + 1

    end = html.find("<center>", content_start)
    if end == -1:
        end = html.find('<section id="footer">', content_start)
    if end == -1:
        return None

    content = html[content_start:end].strip()
    return title, meta, content


def wrap_article(file: Path) -> bool:
    text = file.read_text(encoding="utf-8", errors="replace")
    parts = extract_article_parts(text)
    if not parts:
        return False
    title, meta, content = parts
    root = rel_root(file)
    desc = f"Technical note: {title}"
    meta_html = f'<p class="article__meta">{meta}</p>' if meta else ""
    out = (
        head_block(root, title, desc)
        + "<body>"
        + topbar(root, notes_active=True)
        + '<div class="shell"><main class="main page-inner">'
        + f'<article class="article prose reveal is-visible">'
        + f'<a class="back-link" href="{root}archive.html">← All notes</a>'
        + f"<h1>{title}</h1>"
        + meta_html
        + content
        + "</article>"
        + footer_block(root)
    )
    file.write_text(out, encoding="utf-8")
    return True


def main() -> None:
    updated = 0
    for path in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.name in SKIP:
            continue
        if path.name == "index.html" and path.parent != ROOT:
            continue
        if wrap_article(path):
            updated += 1
            print("updated", path.relative_to(ROOT))
    print("done,", updated, "files")


if __name__ == "__main__":
    main()