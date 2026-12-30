#!/usr/bin/env python3
"""Add/refresh a strict Content-Security-Policy and Referrer-Policy on every page.
Inline scripts are allowed only by their SHA-256 hash, so any script injected later
(or by a tampered URL) is blocked. Re-run after editing any inline <script>:
    python3 tools/harden.py
"""
import base64, glob, hashlib, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARK = '<!--sec-->'
for path in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
    h = open(path, encoding='utf8').read()
    h = re.sub(r'\s*<!--sec-->.*?<!--/sec-->', '', h, flags=re.S)
    hashes = []
    for m in re.finditer(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', h, re.S):
        d = base64.b64encode(hashlib.sha256(m.group(1).encode('utf8')).digest()).decode()
        hashes.append(f"'sha256-{d}'")
    csp = ("default-src 'self'; "
           f"script-src 'self' {' '.join(sorted(set(hashes)))}; "
           "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
           "font-src 'self' https://fonts.gstatic.com data:; "
           "img-src 'self' data: blob: https:; media-src 'self' https:; "
           "frame-src https:; connect-src 'self'; worker-src 'self' blob:; "
           "object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests")
    block = (f'\n{MARK}<meta http-equiv="Content-Security-Policy" content="{csp}">'
             '<meta name="referrer" content="strict-origin-when-cross-origin"><!--/sec-->')
    h, n = re.subn(r'(<meta charset="?[Uu][Tt][Ff]-8"?\s*/?>)', lambda m: m.group(1) + block, h, count=1)
    if not n:
        h = h.replace('<head>', '<head>' + block, 1)
    open(path, 'w', encoding='utf8').write(h)
    print(os.path.basename(path), len(hashes), 'inline script(s)')
