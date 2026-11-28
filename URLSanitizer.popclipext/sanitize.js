// URL Sanitizer for PopClip
// 1. Strip embedded CJK / zero-width characters from URLs
// 2. Strip tracking / promotional query parameters while preserving functional parameters

const CJK_AND_ZW_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff\u200b-\u200d\ufeff]/g;

const GLOBAL_TRACKING_PARAMS = new Set([
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "utm_id", "utm_source_platform", "utm_creative_format", "utm_marketing_tactic",
  "gclid", "gclsrc", "dclid", "gbraid", "wbraid", "_ga", "_gl", "_gac",
  "fbclid", "fb_action_ids", "fb_action_types", "fb_ref", "fb_source",
  "igshid", "igsh",
  "msclkid", "yclid", "ymclid",
  "mc_cid", "mc_eid", "_hsenc", "_hsmi", "hsctatracking", "mkt_tok",
  "oly_enc_id", "oly_anon_id", "vero_id", "wickedid", "rb_clickid",
  "_ke", "kxconfid",
  "_r", "_t", "tt_from", "u_code", "is_from_webapp", "sender_device",
  "web_id", "share_app_id", "share_link_id", "share_token",
  "spm", "scm", "pvid", "algo_pvid", "algo_expid", "utparam",
  "tdsourcetag", "share_from", "from_source"
]);

const GLOBAL_TRACKING_PREFIXES = [
  "utm_",
  "hsa_",
  "_hs",
  "ga_",
  "spm_",
  "pf_rd_",
  "pd_rd_"
];

const DOMAIN_TRACKING_PARAMS = [
  {
    hosts: ["bilibili.com", "b23.tv"],
    params: new Set([
      "spm_id_from", "from_source", "from_spmid", "from", "seid",
      "share_source", "share_medium", "share_plat", "share_session_id",
      "share_tag", "share_times", "timestamp", "bbid", "ts", "vd_source",
      "buvid", "up_id", "is_story_h5", "mid", "plat_id", "unique_k",
      "launch_id", "live_from", "hotrank"
    ])
  },
  {
    hosts: ["youtube.com", "youtu.be"],
    params: new Set([
      "si", "feature", "pp", "kw", "ab_channel", "app"
    ])
  },
  {
    hosts: ["twitter.com", "x.com"],
    params: new Set([
      "s", "t", "ref_src", "ref_url", "mx"
    ])
  },
  {
    hosts: ["taobao.com", "tmall.com"],
    params: new Set([
      "abbucket", "rn", "ns", "bxsign", "tracelog", "ali_trackid", "un",
      "share_crt_v", "sp_tk", "cpp", "shareurl", "short_name", "app",
      "xx", "union_lens", "u_channel", "sourceType", "suid"
    ])
  },
  {
    hosts: ["jd.com"],
    params: new Set([
      "utm_user", "ad_od", "cu", "gx", "gxd", "un_area", "jdsign",
      "jd_pop", "abt", "share_from"
    ])
  },
  {
    hosts: ["zhihu.com"],
    params: new Set([
      "share_code", "s_r", "source", "hb_wx_block", "utm_psn", "utm_oi"
    ])
  },
  {
    hosts: ["xiaohongshu.com", "xhslink.com"],
    params: new Set([
      "xsec_source", "xhsshare", "appuid", "apptime",
      "share_from_user_hidden", "shareRedId", "author_share", "share_id"
    ])
  },
  {
    hosts: ["mp.weixin.qq.com"],
    params: new Set([
      "chksm", "scene", "subscene", "ascene", "devicetype", "version",
      "lang", "nettype", "abtest_cookie", "wx_header", "exportkey",
      "pass_ticket", "from", "isappinstalled", "clicktime", "enterid"
    ])
  },
  {
    hosts: ["weibo.com", "weibo.cn"],
    params: new Set([
      "from", "wvr", "mod", "is_all", "is_hot", "refer_flag",
      "sudaref", "retcode"
    ])
  },
  {
    hosts: ["pan.baidu.com"],
    params: new Set([
      "from"
    ])
  },
  {
    hosts: ["music.163.com", "y.qq.com"],
    params: new Set([
      "userid", "from", "app_version", "sc", "tn", "uct2", "dlt"
    ])
  },
  {
    hosts: ["open.spotify.com"],
    params: new Set([
      "si", "nd", "dlsi", "context"
    ])
  },
  {
    hosts: ["reddit.com"],
    params: new Set([
      "share_id", "rdt"
    ])
  },
  {
    hosts: ["douban.com"],
    params: new Set([
      "_i", "dt_dapp", "dt_platform", "from"
    ])
  },
  {
    hosts: ["amazon."],
    matchMode: "includes",
    params: new Set([
      "tag", "linkCode", "linkId", "ref_", "ref", "qid", "sr",
      "keywords", "dib", "dib_tag", "crid", "sprefix"
    ])
  }
];

function hostMatches(hostname, rule) {
  const lower = hostname.toLowerCase();
  if (rule.matchMode === "includes") {
    return rule.hosts.some((h) => lower.includes(h));
  }
  return rule.hosts.some((h) => lower === h || lower.endsWith("." + h));
}

function isTrackingParam(key, hostname) {
  const lowerKey = key.toLowerCase();
  if (GLOBAL_TRACKING_PARAMS.has(lowerKey)) return true;
  if (GLOBAL_TRACKING_PREFIXES.some((prefix) => lowerKey.startsWith(prefix))) {
    return true;
  }
  for (const rule of DOMAIN_TRACKING_PARAMS) {
    if (hostMatches(hostname, rule)) {
      if (rule.params.has(key) || rule.params.has(lowerKey)) {
        return true;
      }
    }
  }
  return false;
}

function sanitizeSingleUrl(rawUrl) {
  let cleaned = rawUrl.replace(CJK_AND_ZW_REGEX, "");

  let trailing = "";
  const trailingMatch = cleaned.match(/([,.;!?)\]}>'"]+)$/);
  if (trailingMatch) {
    const candidate = trailingMatch[1];
    if (!(candidate === ")" && cleaned.includes("("))) {
      trailing = candidate;
      cleaned = cleaned.slice(0, -trailing.length);
    }
  }

  try {
    const urlObj = new URL(cleaned);
    const hostname = urlObj.hostname;

    if (hostname.toLowerCase().includes("amazon.")) {
      urlObj.pathname = urlObj.pathname.replace(/\/ref=[^/?#]*/i, "");
    }

    const keysToDelete = [];
    for (const key of urlObj.searchParams.keys()) {
      if (isTrackingParam(key, hostname)) {
        keysToDelete.push(key);
      }
    }
    for (const key of keysToDelete) {
      urlObj.searchParams.delete(key);
    }

    return urlObj.toString() + trailing;
  } catch (e) {
    return cleaned + trailing;
  }
}

const inputText = popclip.input.text;
const result = inputText.replace(/https?:\/\/[^\s，。；！？）】》、"'<>]+/g, (match) => sanitizeSingleUrl(match));

if (popclip.context.canPaste && !popclip.modifiers.option) {
  popclip.pasteText(result);
} else {
  popclip.copyText(result);
  popclip.showSuccess();
}
