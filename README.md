# popclipextensions

Bobby's PopClip Extensions.

## Extensions

### [URL Sanitizer](URLSanitizer.popclipext)

清理选中文本或网页超链接中的 URL：
- **防和谐还原**：移除链接中嵌入的中文及零宽字符（如 `https://p删an.baidu.co删m/s/1Hh删GMo6MJ2elXS删ReXoWupPA?pwd=6666` → `https://pan.baidu.com/s/1HhGMo6MJ2elXSReXoWupPA?pwd=6666`），兼容 `ht删tps://` / `hxxps://`、全角符号（`：／。？＝＆＃`）及无协议头的常见域名，同时保留链接前后的正常中文内容。
- **跳转壳解包**：自动提取知乎、掘金、CSDN、简书、Google、Facebook、微信/QQ、微博等外链跳转页里的真实目标 URL。
- **短链接还原**：支持 `b23.tv`、`xhslink.com`、`t.co`、`bit.ly`、`v.douyin.com`、`tb.cn`、`amzn.to` 等短链解析后再清理。
- **精准去追踪 & 白名单精简**：清理 `utm_*`、`fbclid`、`gclid` 及 B 站、YouTube、X/Twitter、淘宝/天猫、京东、拼多多、抖音、知乎、小红书、微博、微信公众号、Amazon、什么值得买、Substack/Medium 等追踪参数与 `#wechat_redirect` 等 Hash 尾巴；对淘宝/京东/Amazon/B 站/YouTube/微信文章采用白名单精简，同时保留 `pwd`、`v`、`list`、`t`、`p`、`__biz`、`mid`、`idx`、`sn`、`xsec_token` 等正常访问所需参数。
- **PopClip 快捷交互**：
  - **直接点击**：在可编辑区域内直接替换选中文本；在只读界面（或按住 `Option ⌥`）复制到剪贴板；选中网页带超链接的文字时自动提取链接。
  - **按住 `Command ⌘` 点击**：清理后直接在浏览器中打开链接。

## Installation

本仓库以源码包（`.popclipext`）形式提供扩展。在 Finder 中双击对应的 `.popclipext` 文件即可安装到 PopClip（右键选择「显示包内容」可查看源码）。
