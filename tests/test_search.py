from study_09.search import SearchResult, _parse_results, format_results_for_prompt

SAMPLE_HTML = """
<html><body>
  <div class="result">
    <a class="result__a" href="https://example.com/a">Title A</a>
    <a class="result__snippet">Snippet about A.</a>
  </div>
  <div class="result">
    <a class="result__a" href="https://example.org/b">Title B</a>
    <div class="result__snippet">Snippet about B.</div>
  </div>
  <div class="result">
    <span>ignored - no link</span>
  </div>
</body></html>
"""


def test_parse_results_extracts_title_url_snippet() -> None:
    results = _parse_results(SAMPLE_HTML, max_results=5)
    assert len(results) == 2
    assert results[0].title == "Title A"
    assert results[0].url == "https://example.com/a"
    assert results[0].snippet == "Snippet about A."
    assert results[1].url == "https://example.org/b"


def test_parse_results_respects_max() -> None:
    results = _parse_results(SAMPLE_HTML, max_results=1)
    assert len(results) == 1


def test_format_results_includes_query_and_citations() -> None:
    results = [SearchResult("T1", "https://x.com", "S1")]
    formatted = format_results_for_prompt("what is x?", results)
    assert "what is x?" in formatted
    assert "[1]" in formatted
    assert "https://x.com" in formatted


def test_format_results_handles_empty() -> None:
    formatted = format_results_for_prompt("q", [])
    assert "No search results" in formatted
