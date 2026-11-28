# URL Sanitizer

A PopClip extension that:
1. Strips embedded Chinese / zero-width characters from URLs (e.g. `https://p删an.baidu.co删m/s/1Hh删GMo6MJ2elXS删ReXoWupPA?pwd=6666` → `https://pan.baidu.com/s/1HhGMo6MJ2elXSReXoWupPA?pwd=6666`).
2. Removes tracking and promotional query parameters (`utm_*`, `fbclid`, `gclid`, Bilibili `spm_id_from`/`vd_source`, YouTube `si`, Taobao/JD/Zhihu/Xiaohongshu/WeChat/Amazon tracking params, etc.) while preserving functional parameters (`pwd`, `v`, `list`, `t`, `p`, `__biz`, `mid`, `idx`, `sn`, `xsec_token`, etc.).

## Installation

Double-click `URLSanitizer.popclipext` in Finder to install into PopClip.
