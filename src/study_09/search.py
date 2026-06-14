from __future__ import annotations

from dataclasses import dataclass

import httpx
from selectolax.parser import HTMLParser

DUCKDUCKGO_HTML_URL = "https://html.duckduckgo.com/html/"
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
)


@dataclass(slots=True)
class SearchResult:
    title: str
    url: str
    snippet: str

    def to_dict(self) -> dict[str, str]:
        return {"title": self.title, "url": self.url, "snippet": self.snippet}


async def web_search(query: str, max_results: int = 6) -> list[SearchResult]:
    """Search DuckDuckGo via the HTML endpoint (no API key required)."""
    async with httpx.AsyncClient(
        timeout=15.0,
        headers={"User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.9,ko;q=0.8"},
        follow_redirects=True,
    ) as client:
        response = await client.post(DUCKDUCKGO_HTML_URL, data={"q": query})
        response.raise_for_status()
        return _parse_results(response.text, max_results)


def _parse_results(html: str, max_results: int) -> list[SearchResult]:
    tree = HTMLParser(html)
    results: list[SearchResult] = []
    for node in tree.css("div.result"):
        title_node = node.css_first("a.result__a")
        snippet_node = node.css_first("a.result__snippet") or node.css_first(".result__snippet")
        if title_node is None:
            continue
        url = title_node.attributes.get("href", "").strip()
        title = title_node.text(strip=True)
        snippet = snippet_node.text(strip=True) if snippet_node else ""
        if not url or not title:
            continue
        results.append(SearchResult(title=title, url=url, snippet=snippet))
        if len(results) >= max_results:
            break
    return results


def format_results_for_prompt(query: str, results: list[SearchResult]) -> str:
    """Format search results as a numbered citation list for the model."""
    if not results:
        return f"User query: {query}\n\nNo search results were available."
    lines = [f"User query: {query}", "", "Search results:"]
    for idx, r in enumerate(results, start=1):
        lines.append(f"[{idx}] {r.title}\nURL: {r.url}\nSnippet: {r.snippet}")
        lines.append("")
    return "\n".join(lines).rstrip()
