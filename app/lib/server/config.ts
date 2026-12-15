import "server-only";

const toNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const config = {
  deepseekApiKey: process.env.DEEPSEEK_API_KEY ?? "",
  deepseekBaseUrl: (process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com").replace(/\/$/, ""),
  deepseekModel: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
  searchMaxResults: toNumber(process.env.SEARCH_MAX_RESULTS, 4),
  maxSources: toNumber(process.env.MAX_SOURCES, 10),
  pageContentLimit: toNumber(process.env.PAGE_CONTENT_LIMIT, 7000),
  requestTimeoutMs: toNumber(process.env.REQUEST_TIMEOUT_SECONDS, 20) * 1000,
};

export function assertServerConfig() {
  if (!config.deepseekApiKey || config.deepseekApiKey.includes("replace_with")) {
    throw new Error("请在 .env.local 中配置有效的 DEEPSEEK_API_KEY");
  }
}
