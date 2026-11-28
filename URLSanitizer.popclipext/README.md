# URL Sanitizer

A PopClip extension that:
1. Strips embedded Chinese / zero-width characters, normalizes `ht删tps://` / `hxxps://` and full-width punctuation, and recognizes common scheme-less domains.
2. Unwraps redirect wrappers (`link.zhihu.com`, `link.juejin.cn`, `link.csdn.net`, `google.com/url`, `l.facebook.com`, `c.pc.qq.com`, `weibo.cn/sinaurl`, etc.).
3. Unshortens short links (`b23.tv`, `xhslink.com`, `t.co`, `bit.ly`, `v.douyin.com`, `tb.cn`, `amzn.to`, etc.) before cleaning.
4. Removes tracking parameters and hash clutter (`#wechat_redirect`, `#/?utm_*`), and applies whitelist mode to Taobao/Tmall/JD/Amazon/Bilibili/YouTube/WeChat article URLs while keeping functional parameters (`pwd`, `v`, `list`, `t`, `p`, `__biz`, `mid`, `idx`, `sn`, `xsec_token`, etc.).
5. Supports `Command ⌘`-click to open the cleaned URL directly and extracts hyperlinks from HTML selections.

## Installation

Double-click `URLSanitizer.popclipext` in Finder to install into PopClip.
