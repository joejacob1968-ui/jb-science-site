# Security policy

This repository serves the interactive embeds for the J & B Science site (https://www.uncoverscience.co.za).

## Protections in place
- Every page carries a strict Content-Security-Policy: scripts run only from this site or by exact SHA-256 hash, plugins are blocked, forms and `<base>` tags are disabled. Run `python3 tools/harden.py` after editing any inline script.
- Link parameters (`l=`) only accept `https://` addresses on uncoverscience.co.za, youtube.com and spotify.com; anything else falls back to a safe default.
- Third-party code is self-hosted (`assets/vendor/three`, three.js r160, SHA-256 checked against two CDNs) instead of loaded from a CDN.
- The `main` branch is protected against force-pushes and deletion; secret scanning and push protection are on.

## Reporting a problem
If you find a security issue or a suspicious link on the site, please use the contact form at
https://www.uncoverscience.co.za/home/all-about-us/contact-us rather than opening a public issue.
