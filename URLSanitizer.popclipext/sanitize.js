// URL Sanitizer for PopClip
// Features:
// 1. Strip embedded CJK / zero-width chars & normalize full-width / hxxp anti-censorship variants
// 2. Unwrap redirect wrappers (Zhihu, Juejin, CSDN, Google, Facebook, WeChat/QQ, Weibo, etc.)
// 3. Unshorten short links (b23.tv, xhslink.com, t.co, bit.ly, v.douyin.com, etc.) via network
// 4. Strip tracking parameters (global + domain rules + whitelist mode + hash cleanup)
// 5. Extract hyperlinks from HTML selection & open cleaned URL with Command-click

const axios = require("axios");

const CJK_AND_ZW_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff\u200b-\u200d\ufeff]/g;

const SHORTENER_HOSTS = new Set([
  "b23.tv", "xhslink.com", "t.co", "bit.ly", "tinyurl.com", "t.cn",
  "tb.cn", "s.tb.cn", "dwz.cn", "url.cn", "suo.im", "mrw.so",
  "v.douyin.com", "3.cn", "u.jd.com", "amzn.to", "amzn.asia"
]);

const REDIRECT_WRAPPERS = [
  { hosts: ["link.zhihu.com", "link.juejin.cn", "link.csdn.net", "afdian.com", "afdian.net"], params: ["target"] },
  { hosts: ["jianshu.com", "out.reddit.com", "docs.qq.com"], params: ["url"] },
  { hosts: ["google.com", "google.com.hk"], pathPrefix: "/url", params: ["q", "url"] },
  { hosts: ["l.facebook.com", "lm.facebook.com", "steamcommunity.com"], params: ["u", "url"] },
  { hosts: ["weixin110.qq.com", "c.pc.qq.com"], params: ["pfurl", "url"] },
  { hosts: ["t.umblr.com"], params: ["z"] },
  { hosts: ["weibo.cn", "weibo.com"], pathPrefix: "/sinaurl", params: ["u", "toasturl"] }
];

const GLOBAL_TRACKING_PARAMS = new Set([
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "utm_id", "utm_source_platform", "utm_creative_format", "utm_marketing_tactic",
  "gclid", "gclsrc", "dclid", "gbraid", "wbraid", "_ga", "_gl", "_gac",
  "fbclid", "fb_action_ids", "fb_action_types", "fb_ref", "fb_source",
  "igshid", "igsh", "msclkid", "yclid", "ymclid",
  "mc_cid", "mc_eid", "_hsenc", "_hsmi", "hsctatracking", "mkt_tok",
  "oly_enc_id", "oly_anon_id", "vero_id", "wickedid", "rb_clickid",
  "_ke", "kxconfid", "_r", "_t", "tt_from", "u_code", "is_from_webapp",
  "sender_device", "web_id", "share_app_id", "share_link_id", "share_token",
  "spm", "scm", "pvid", "algo_pvid", "algo_expid", "utparam",
  "tdsourcetag", "share_from", "from_source"
]);

const GLOBAL_TRACKING_PREFIXES = [
  "utm_", "hsa_", "_hs", "ga_", "spm_", "pf_rd_", "pd_rd_", "refer_page_", "_oak_"
];

const DOMAIN_TRACKING_PARAMS = [
  { hosts: ["bilibili.com", "b23.tv"], params: new Set(["spm_id_from", "from_source", "from_spmid", "from", "seid", "share_source", "share_medium", "share_plat", "share_session_id", "share_tag", "share_times", "timestamp", "bbid", "ts", "vd_source", "buvid", "up_id", "is_story_h5", "mid", "plat_id", "unique_k", "launch_id", "live_from", "hotrank"]) },
  { hosts: ["youtube.com", "youtu.be"], params: new Set(["si", "feature", "pp", "kw", "ab_channel", "app"]) },
  { hosts: ["twitter.com", "x.com"], params: new Set(["s", "t", "ref_src", "ref_url", "mx"]) },
  { hosts: ["taobao.com", "tmall.com"], params: new Set(["abbucket", "rn", "ns", "bxsign", "tracelog", "ali_trackid", "un", "share_crt_v", "sp_tk", "cpp", "shareurl", "short_name", "app", "xx", "union_lens", "u_channel", "sourceType", "suid"]) },
  { hosts: ["jd.com"], params: new Set(["utm_user", "ad_od", "cu", "gx", "gxd", "un_area", "jdsign", "jd_pop", "abt", "share_from"]) },
  { hosts: ["yangkeduo.com", "pinduoduo.com"], params: new Set(["pxq_secret_key", "share_uin", "from_share", "page_from"]) },
  { hosts: ["douyin.com", "iesdouyin.com"], params: new Set(["previous_page", "enter_from", "share_track_info", "from_ssr", "timestamp", "did", "iid"]) },
  { hosts: ["zhihu.com"], params: new Set(["share_code", "s_r", "source", "hb_wx_block", "utm_psn", "utm_oi"]) },
  { hosts: ["xiaohongshu.com", "xhslink.com"], params: new Set(["xsec_source", "xhsshare", "appuid", "apptime", "share_from_user_hidden", "shareRedId", "author_share", "share_id"]) },
  { hosts: ["mp.weixin.qq.com"], params: new Set(["chksm", "scene", "subscene", "ascene", "devicetype", "version", "lang", "nettype", "abtest_cookie", "wx_header", "exportkey", "pass_ticket", "from", "isappinstalled", "clicktime", "enterid"]) },
  { hosts: ["weibo.com", "weibo.cn"], params: new Set(["from", "wvr", "mod", "is_all", "is_hot", "refer_flag", "sudaref", "retcode"]) },
  { hosts: ["pan.baidu.com"], params: new Set(["from"]) },
  { hosts: ["music.163.com", "y.qq.com"], params: new Set(["userid", "from", "app_version", "sc", "tn", "uct2", "dlt"]) },
  { hosts: ["open.spotify.com"], params: new Set(["si", "nd", "dlsi", "context"]) },
  { hosts: ["reddit.com"], params: new Set(["share_id", "rdt"]) },
  { hosts: ["douban.com"], params: new Set(["_i", "dt_dapp", "dt_platform", "from"]) },
  { hosts: ["smzdm.com"], params: new Set(["f", "v", "s", "from"]) },
  { hosts: ["substack.com", "medium.com"], params: new Set(["publication_id", "post_id", "isFreemail", "r", "source"]) },
  { hosts: ["amazon."], includes: true, params: new Set(["tag", "linkCode", "linkId", "ref_", "ref", "qid", "sr", "keywords", "dib", "dib_tag", "crid", "sprefix"]) }
];

const WHITELIST_RULES = [
  { match: (h, p) => (h === "item.taobao.com" || h === "detail.tmall.com") && p.startsWith("/item.htm"), keep: new Set(["id", "skuId"]) },
  { match: (h, p) => h === "item.jd.com" && /^\/\d+\.html$/.test(p), keep: new Set() },
  { match: (h, p) => h.endsWith("bilibili.com") && p.startsWith("/video/"), keep: new Set(["p", "t"]) },
  { match: (h, p) => h.endsWith("youtube.com") && p === "/watch", keep: new Set(["v", "list", "index", "t"]) },
  { match: (h, p) => h === "mp.weixin.qq.com" && p === "/s", keep: new Set(["__biz", "mid", "idx", "sn"]) }
];

function hostMatches(hostname, hosts, includesMode = false) {
  const lower = hostname.toLowerCase();
  if (includesMode) return hosts.some((h) => lower.includes(h));
  return hosts.some((h) => lower === h || lower.endsWith("." + h));
}

function isTrackingParam(key, hostname) {
  const lk = key.toLowerCase();
  if (GLOBAL_TRACKING_PARAMS.has(lk) || GLOBAL_TRACKING_PREFIXES.some((p) => lk.startsWith(p))) {
    return true;
  }
  for (const rule of DOMAIN_TRACKING_PARAMS) {
    if (hostMatches(hostname, rule.hosts, rule.includes)) {
      if (rule.params.has(key) || rule.params.has(lk)) return true;
    }
  }
  return false;
}

function normalizeAntiCensorship(raw) {
  let s = raw.replace(CJK_AND_ZW_REGEX, "");
  s = s
    .replace(/：/g, ":")
    .replace(/。/g, ".")
    .replace(/／/g, "/")
    .replace(/？/g, "?")
    .replace(/＝/g, "=")
    .replace(/＆/g, "&")
    .replace(/＃/g, "#");
  s = s.replace(/^hxxps:\/\//i, "https://").replace(/^hxxp:\/\//i, "http://");
  return s;
}

function unwrapRedirect(urlObj) {
  const host = urlObj.hostname.toLowerCase();
  const path = urlObj.pathname;
  for (const rule of REDIRECT_WRAPPERS) {
    if (!hostMatches(host, rule.hosts)) continue;
    if (rule.pathPrefix && !path.startsWith(rule.pathPrefix)) continue;
    for (const param of rule.params) {
      const target = urlObj.searchParams.get(param);
      if (target && /^https?:\/\//i.test(target.trim())) {
        return target.trim();
      }
    }
  }
  return null;
}

async function unshortenUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    if (!hostMatches(u.hostname, [...SHORTENER_HOSTS])) return urlStr;
    const res = await axios.get(urlStr, { timeout: 5000, maxRedirects: 10 });
    const finalUrl = res?.request?.responseURL;
    if (finalUrl && /^https?:\/\//i.test(finalUrl)) {
      return finalUrl;
    }
    if (typeof res?.data === "string") {
      const meta = res.data.match(/<meta[^>]+http-equiv=["']?refresh["']?[^>]+content=["'][^"']*url=([^"'\s>]+)/i);
      if (meta && /^https?:\/\//i.test(meta[1])) return meta[1];
    }
  } catch (_) {}
  return urlStr;
}

function cleanHash(hash, hostname) {
  if (!hash || hash === "#wechat_redirect") return "";
  const qIdx = hash.indexOf("?");
  if (qIdx === -1) return hash;
  const prefix = hash.slice(0, qIdx);
  const queryPart = hash.slice(qIdx + 1);
  const params = new URLSearchParams(queryPart);
  for (const k of [...params.keys()]) {
    if (isTrackingParam(k, hostname)) params.delete(k);
  }
  const qs = params.toString();
  return qs ? `${prefix}?${qs}` : (prefix === "#" ? "" : prefix);
}

function applySanitizeRules(urlObj) {
  const host = urlObj.hostname.toLowerCase();
  const path = urlObj.pathname;

  if (host.includes("amazon.")) {
    const dpMatch = path.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    if (dpMatch) {
      urlObj.pathname = `/dp/${dpMatch[1]}`;
      urlObj.search = "";
      urlObj.hash = "";
      return urlObj;
    }
    urlObj.pathname = path.replace(/\/ref=[^/?#]*/i, "");
  }

  for (const wl of WHITELIST_RULES) {
    if (wl.match(host, path)) {
      for (const k of [...urlObj.searchParams.keys()]) {
        if (!wl.keep.has(k)) urlObj.searchParams.delete(k);
      }
      urlObj.hash = cleanHash(urlObj.hash, host);
      return urlObj;
    }
  }

  for (const k of [...urlObj.searchParams.keys()]) {
    if (isTrackingParam(k, host)) urlObj.searchParams.delete(k);
  }
  urlObj.hash = cleanHash(urlObj.hash, host);
  return urlObj;
}

async function sanitizeSingleUrl(rawUrl, hadScheme = true) {
  let cleaned = normalizeAntiCensorship(rawUrl);

  let tail = "";
  const m = cleaned.match(/([,.;!?)\]}>'"]+)$/);
  if (m && !(m[1] === ")" && cleaned.includes("("))) {
    tail = m[1];
    cleaned = cleaned.slice(0, -tail.length);
  }

  let candidate = hadScheme ? cleaned : `https://${cleaned}`;

  try {
    for (let i = 0; i < 3; i++) {
      const u = new URL(candidate);
      const unwrapped = unwrapRedirect(u);
      if (unwrapped) {
        candidate = normalizeAntiCensorship(unwrapped);
      } else {
        break;
      }
    }

    candidate = await unshortenUrl(candidate);

    for (let i = 0; i < 2; i++) {
      const u = new URL(candidate);
      const unwrapped = unwrapRedirect(u);
      if (unwrapped) {
        candidate = normalizeAntiCensorship(unwrapped);
      } else {
        break;
      }
    }

    const finalObj = applySanitizeRules(new URL(candidate));
    return finalObj.toString() + tail;
  } catch (_) {
    return cleaned + tail;
  }
}

const URL_TOKEN_REGEX = /(?:h[\u4e00-\u9fff\u200b-\u200d\ufeff]*[tx]{2}p[\u4e00-\u9fff\u200b-\u200d\ufeff]*s?[:：]\/\/[^\s，。；！？）】》、"'<>]+|(?:pan\.baidu\.com|(?:www\.)?(?:bilibili\.com|youtube\.com|zhihu\.com|xiaohongshu\.com|taobao\.com|tmall\.com|jd\.com)|b23\.tv|xhslink\.com|youtu\.be)\/[^\s，。；！？）】》、"'<>]+)/gi;

(async () => {
  const inputText = popclip.input.text || "";
  const matches = [...inputText.matchAll(URL_TOKEN_REGEX)];

  if (matches.length > 0) {
    let output = "";
    let lastIndex = 0;
    const cleanedUrls = [];

    for (const match of matches) {
      const raw = match[0];
      const start = match.index;
      output += inputText.slice(lastIndex, start);
      const hadScheme = /^[htx]/i.test(raw) && (raw.includes("://") || raw.includes("：//"));
      const cleaned = await sanitizeSingleUrl(raw, hadScheme);
      output += cleaned;
      cleanedUrls.push(cleaned);
      lastIndex = start + raw.length;
    }
    output += inputText.slice(lastIndex);

    if (popclip.modifiers.command && cleanedUrls[0]) {
      popclip.openUrl(cleanedUrls[0]);
    } else if (popclip.context.canPaste && !popclip.modifiers.option) {
      popclip.pasteText(output);
    } else {
      popclip.copyText(output);
      popclip.showSuccess();
    }
    return;
  }

  const htmlUrls = popclip.input.data?.urls || [];
  if (htmlUrls.length > 0) {
    const cleanedList = await Promise.all(htmlUrls.map((u) => sanitizeSingleUrl(u, true)));
    if (popclip.modifiers.command && cleanedList[0]) {
      popclip.openUrl(cleanedList[0]);
    } else {
      popclip.copyText(cleanedList.join("\n"));
      popclip.showSuccess();
    }
    return;
  }

  popclip.showFailure();
})();
