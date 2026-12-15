import type { SourceItem } from "@/types/research";
import { config } from "./config";

type SearchResult = { title: string; url: string; snippet: string };

const entities: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
};

function decodeHtml(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&([a-z]+);/gi, (_, name) => entities[name.toLowerCase()] ?? `&${name};`)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeDuckDuckGoUrl(value: string) {
  const decoded = decodeHtml(value);
  try {
    const url = new URL(decoded, "https://duckduckgo.com");
    return url.searchParams.get("uddg") ?? url.toString();
  } catch {
    return decoded;
  }
}

function isSafePublicUrl(value: string) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return false;
    const host = url.hostname.toLowerCase();
    return !(
      host === "localhost" ||
      host === "::1" ||
      host.endsWith(".local") ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    );
  } catch {
    return false;
  }
}

async function searchOne(query: string): Promise<SearchResult[]> {
  const response = await fetch(
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
    {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; DeepSift/2.0)" },
      signal: AbortSignal.timeout(config.requestTimeoutMs),
      cache: "no-store",
    },
  );
  if (!response.ok) throw new Error(`搜索服务返回 ${response.status}`);
  const html = await response.text();
  const blocks = html.split('class="result results_links').slice(1);
  return blocks.slice(0, config.searchMaxResults).flatMap((block) => {
    const link = block.match(
      /class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i,
    );
    if (!link) return [];
    const url = normalizeDuckDuckGoUrl(link[1]);
    if (!isSafePublicUrl(url)) return [];
    const snippet = block.match(
      /class="result__snippet"[^>]*>([\s\S]*?)<\/a>|class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i,
    );
    return [
      {
        title: decodeHtml(link[2]),
        url,
        snippet: decodeHtml(snippet?.[1] ?? snippet?.[2] ?? ""),
      },
    ];
  });
}

export async function searchWeb(queries: string[]): Promise<SourceItem[]> {
  const batches = await Promise.allSettled(queries.map(searchOne));
  const unique = new Map<string, SourceItem>();
  for (const batch of batches) {
    if (batch.status !== "fulfilled") continue;
    for (const item of batch.value) {
      if (unique.has(item.url)) continue;
      const domain = new URL(item.url).hostname.replace(/^www\./, "");
      unique.set(item.url, {
        id: unique.size + 1,
        title: item.title || domain,
        url: item.url,
        domain,
        snippet: item.snippet,
        relevance: Math.max(65, 96 - unique.size * 3),
        verified: false,
        source_type: sourceType(domain),
      });
      if (unique.size >= config.maxSources) return [...unique.values()];
    }
  }
  return [...unique.values()];
}

export async function readSources(sources: SourceItem[]) {
  const settled = await Promise.allSettled(
    sources.map(async (source) => {
      if (!isSafePublicUrl(source.url)) throw new Error("不安全的来源地址");
      const response = await fetch(source.url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; DeepSift/2.0)" },
        signal: AbortSignal.timeout(config.requestTimeoutMs),
        cache: "no-store",
        redirect: "follow",
      });
      if (!response.ok) throw new Error(`来源返回 ${response.status}`);
      const type = response.headers.get("content-type") ?? "";
      if (!type.includes("text/html")) return source.snippet;
      const html = await response.text();
      return decodeHtml(
        html
          .replace(/<(script|style|nav|footer|aside|form)[^>]*>[\s\S]*?<\/\1>/gi, " ")
          .replace(/<!--([\s\S]*?)-->/g, " "),
      ).slice(0, config.pageContentLimit);
    }),
  );

  return settled.flatMap((result, index) => {
    const source = sources[index];
    const content = result.status === "fulfilled" ? result.value : source.snippet;
    if (!content) return [];
    if (result.status === "fulfilled") source.verified = true;
    return [{ source, content }];
  });
}

function sourceType(domain: string) {
  if (/\.gov(\.cn)?$/.test(domain)) return "官方来源";
  if (/\.edu$/.test(domain) || domain.includes("arxiv.org")) return "学术来源";
  if (domain.startsWith("docs.") || domain.startsWith("developer.")) return "官方文档";
  return "网页来源";
}
