const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Search results are leads only. Never publish them as verified records.
export async function searchWeb(queries, { key, limit = 5, provider = 'tavily', fetcher = fetch, pause = sleep } = {}) {
  if (!['tavily', 'brave', 'exa'].includes(provider)) throw new Error('Provider must be tavily, brave or exa.');
  if (!key) throw new Error('Set the ' + ({ tavily: 'TAVILY_API_KEY', brave: 'BRAVE_SEARCH_API_KEY', exa: 'EXA_API_KEY' }[provider]) + ' environment variable.');
  if (!Array.isArray(queries) || !queries.length || queries.some(q => typeof q !== 'string' || !q.trim()))
    throw new Error('Provide a nonempty array of search queries.');
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new Error('Request limit must be 1–50.');
  const results = [];
  for (const query of [...new Set(queries.map(q => q.trim()))].slice(0, limit)) {
    if (results.length) await pause(1100);
    const tavily = provider === 'tavily';
    const exa = provider === 'exa';
    const url = exa ? 'https://api.exa.ai/search' : tavily ? 'https://api.tavily.com/search' :
      'https://api.search.brave.com/res/v1/web/search?q=' + encodeURIComponent(query) + '&count=10';
    const options = exa ? {
      method: 'POST', headers: { 'x-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, type: 'auto', numResults: 10, contents: { highlights: true } })
    } : tavily ? {
      method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, search_depth: 'basic', max_results: 8, include_answer: false })
    } : { headers: { 'X-Subscription-Token': key, Accept: 'application/json' } };
    const response = await fetcher(url, { ...options, signal: AbortSignal.timeout(20000) });
    if (response.status === 429) throw new Error('Search quota reached. Check the provider quota before retrying.');
    if (!response.ok) throw new Error('Search failed (HTTP ' + response.status + '). Check the provider configuration.');
    const data = await response.json();
    const hits = (tavily || exa) ? (data.results ?? []) : (data.web?.results ?? []);
    results.push({ query, leads: hits.map(h => ({ title: h.title, url: h.url, snippet: h.content ?? h.description ?? h.highlights?.join(' ') })) });
  }
  return { provider, requests: results.length, remainingQueries: Math.max(0, new Set(queries.map(q => q.trim())).size - results.length), results };
}
