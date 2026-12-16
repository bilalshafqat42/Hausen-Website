// The site is kept out of search engines and AI tools. Used by robots.txt and by the proxy,
// which refuses these crawlers outright for the ones that ignore robots.txt.

/** Search engine and AI crawlers, matched case-insensitively against the User-Agent. */
export const BLOCKED_BOTS = [
  // Search engines
  "Googlebot", "Google-InspectionTool", "GoogleOther", "Storebot-Google", "AdsBot-Google",
  "Mediapartners-Google", "APIs-Google", "Google-Extended", "Bingbot", "BingPreview", "MSNBot",
  "AdIdxBot", "Slurp", "DuckDuckBot", "DuckAssistBot", "Baiduspider", "YandexBot", "YandexAdditional",
  "Sogou web spider", "Exabot", "SeznamBot", "Qwantbot", "Yeti", "Mojeekbot", "Applebot",
  "Applebot-Extended", "PetalBot", "Daum", "coccocbot", "360Spider", "YisouSpider", "Sosospider",
  "BLEXBot", "Barkrowler", "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "Bytespider",
  // AI assistants and model training
  "GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-User", "Claude-SearchBot",
  "Claude-Web", "anthropic-ai", "PerplexityBot", "Perplexity-User", "CCBot", "cohere-ai",
  "cohere-training-data-crawler", "Meta-ExternalAgent", "Meta-ExternalFetcher", "FacebookBot",
  "Amazonbot", "YouBot", "Diffbot", "ImagesiftBot", "Omgilibot", "Omgili", "Timpibot",
  "AI2Bot", "Ai2Bot-Dolma", "MistralAI-User", "PanguBot", "Kangaroo Bot", "Webzio-Extended",
  "img2dataset", "VelenPublicWebCrawler", "iaskspider", "ICC-Crawler", "Scrapy", "PhindBot",
  "TikTokSpider", "Quora-Bot", "DeepSeekBot", "xAI-Bot", "GrokBot",
];

/**
 * Link-preview fetchers (WhatsApp, LinkedIn, X and so on). They do not index the site;
 * they only read the share image and title when someone pastes the link into a chat or post.
 */
export const PREVIEW_BOTS = [
  "facebookexternalhit", "facebookcatalog", "WhatsApp", "LinkedInBot", "Twitterbot",
  "Slackbot", "TelegramBot", "Discordbot", "SkypeUriPreview", "Microsoft Teams",
];

const escape = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = (names) => new RegExp(names.map(escape).join("|"), "i");

export const BLOCKED_BOT_RE = pattern(BLOCKED_BOTS);
export const PREVIEW_BOT_RE = pattern(PREVIEW_BOTS);
