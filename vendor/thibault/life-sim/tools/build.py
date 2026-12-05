#!/usr/bin/env python3
"""Inline every script into one shareable file: life-sim.html (usage: python3 tools/build.py)."""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text()
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (root / m.group(1)).read_text() + '\n</script>', html)
(root / 'life-sim.html').write_text(html)
print('wrote', root / 'life-sim.html', len(html), 'bytes')
