# popclipextensions

Bobby's PopClip Extensions.

## Extensions

### [URL Sanitizer](URLSanitizer.popclipext)

清理选中文本中的 URL 链接：
- **移除嵌入的中文及零宽字符**：例如将 `https://p删an.baidu.co删m/s/1Hh删GMo6MJ2elXS删ReXoWupPA?pwd=6666` 还原为 `https://pan.baidu.com/s/1HhGMo6MJ2elXSReXoWupPA?pwd=6666`，同时不影响链接前后的正常中文内容。
- **去除推广与追踪参数**：自动清理 `utm_*`、`fbclid`、`gclid`、B 站（`spm_id_from`、`vd_source` 等）、YouTube（`si`、`feature` 等）、X/Twitter（`s`、`t`）、淘宝/京东/知乎/小红书/微博/微信公众号/Amazon 等平台的追踪参数，并保留 `pwd`、`v`、`list`、`t`、`p`、`__biz`、`mid`、`idx`、`sn`、`xsec_token` 等正常访问所需参数。
- **自适应输出**：在可编辑区域内直接替换选中文本；在浏览器等只读界面（或按住 `Option` 键点击）自动将清理后的结果复制到剪贴板。

## Installation

本仓库以源码包（`.popclipext`）形式提供扩展。在 Finder 中双击对应的 `.popclipext` 文件即可安装到 PopClip（右键选择「显示包内容」可查看源码）。

