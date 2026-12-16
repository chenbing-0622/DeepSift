import asyncio
import logging
import re
import time
from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup
from ddgs import DDGS

from app.config import Settings
from app.schemas import SourceItem


logger = logging.getLogger(__name__)


class WebResearchService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    async def search(self, queries: list[str]) -> list[SourceItem]:
        semaphore = asyncio.Semaphore(2)

        async def guarded(query: str) -> list[dict[str, str]]:
            async with semaphore:
                return await asyncio.to_thread(self._search_sync, query)

        batches = await asyncio.gather(
            *(guarded(query) for query in queries),
            return_exceptions=True,
        )

        unique: dict[str, SourceItem] = {}
        failures: list[str] = []
        for query, batch in zip(queries, batches, strict=True):
            if isinstance(batch, BaseException):
                failures.append(f"{query[:24]} → {type(batch).__name__}")
                logger.warning("ddgs search failed for %r: %s", query, batch)
                continue
            for result in batch or []:
                url = (result.get("href") or result.get("url") or "").strip()
                if not url.startswith(("http://", "https://")):
                    continue
                if url in unique:
                    continue
                title = result.get("title") or url
                snippet = result.get("body") or result.get("snippet") or ""
                unique[url] = SourceItem(
                    id=len(unique) + 1,
                    title=title,
                    url=url,
                    domain=urlparse(url).netloc.removeprefix("www."),
                    snippet=snippet,
                    relevance=max(65, 96 - len(unique) * 3),
                    source_type=self._source_type(url),
                )
                if len(unique) >= self.settings.max_sources:
                    break
            if len(unique) >= self.settings.max_sources:
                break

        if not unique and failures:
            logger.error("all ddgs queries failed: %s", "; ".join(failures))
        return list(unique.values())

    def _search_sync(self, query: str) -> list[dict[str, str]]:
        last_error: Exception | None = None
        for attempt in range(3):
            try:
                results = list(
                    DDGS().text(
                        query,
                        max_results=self.settings.search_max_results,
                    )
                )
            except Exception as exc:
                last_error = exc
                results = []
            if results:
                return results
            time.sleep(0.6 * (attempt + 1))
        if last_error is not None:
            raise last_error
        return []

    async def read_sources(
        self,
        sources: list[SourceItem],
    ) -> list[tuple[SourceItem, str]]:
        async with httpx.AsyncClient(
            timeout=self.settings.request_timeout_seconds,
            follow_redirects=True,
            headers={
                "User-Agent": (
                    "Mozilla/5.0 (compatible; DeepSift/1.0; "
                    "+https://localhost)"
                )
            },
        ) as client:
            results = await asyncio.gather(
                *(self._read_one(client, source) for source in sources),
                return_exceptions=True,
            )

        readable: list[tuple[SourceItem, str]] = []
        for source, result in zip(sources, results, strict=True):
            if isinstance(result, Exception) or not result:
                if source.snippet:
                    readable.append((source, source.snippet))
                continue
            source.verified = True
            readable.append((source, result))

        return readable

    async def _read_one(
        self,
        client: httpx.AsyncClient,
        source: SourceItem,
    ) -> str:
        response = await client.get(source.url)
        response.raise_for_status()

        content_type = response.headers.get("content-type", "")
        if "text/html" not in content_type:
            return source.snippet

        soup = BeautifulSoup(response.text, "html.parser")
        for tag in soup(["script", "style", "nav", "footer", "aside", "form"]):
            tag.decompose()

        main = soup.find("main") or soup.find("article") or soup.body or soup
        text = " ".join(main.stripped_strings)
        text = re.sub(r"\s+", " ", text).strip()
        return text[: self.settings.page_content_limit]

    @staticmethod
    def _source_type(url: str) -> str:
        domain = urlparse(url).netloc.lower()
        if domain.endswith(".gov") or domain.endswith(".gov.cn"):
            return "官方来源"
        if domain.endswith(".edu") or "arxiv.org" in domain:
            return "学术来源"
        if "docs." in domain or "developer." in domain:
            return "官方文档"
        return "网页来源"
