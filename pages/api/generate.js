// Server-side only. Runs on Vercel's serverless functions.
// Both API keys below are read from environment variables and NEVER sent to the browser.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { topic } = req.body || {};
  if (!topic || typeof topic !== "string" || topic.trim().length < 2) {
    return res.status(400).json({ error: "Please provide a topic." });
  }

  const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

  if (!TAVILY_API_KEY || !ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error:
        "Server is missing TAVILY_API_KEY or ANTHROPIC_API_KEY. Add both in your Vercel project's Environment Variables.",
    });
  }

  try {
    // 1. Research via Tavily
    const tavilyResp = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: TAVILY_API_KEY,
        query: topic,
        search_depth: "basic",
        max_results: 6,
        include_answer: true,
      }),
    });

    if (!tavilyResp.ok) {
      const errText = await tavilyResp.text();
      return res.status(502).json({ error: `Tavily research failed: ${errText}` });
    }
    const tavilyData = await tavilyResp.json();

    const sources = (tavilyData.results || []).map((r) => ({
      title: r.title,
      url: r.url,
      content: (r.content || "").slice(0, 800),
    }));

    if (sources.length === 0) {
      return res.status(200).json({
        error:
          "No search results came back for that topic. Try a broader or more specific phrasing.",
      });
    }

    // 2. Draft with Claude, requesting strict JSON back
    const systemPrompt = `You are writing a short, elegant branded newsletter called "Thea" for a business/AI-savvy audience.
Given research sources, produce STRICT JSON only (no markdown fences, no preamble) matching this schema:
{
  "subject": string,
  "headline": string,
  "intro": string (2-3 sentences),
  "sections": [ { "heading": string, "body": string (3-5 sentences) } ]  // 2-3 sections
  "stats": [ { "value": string, "label": string } ]  // 3-4 short stat callouts, ONLY if genuinely present in the sources. Omit if not.
  "chart": { "title": string, "data": [ { "name": string, "value": number } ] } | null  // ONLY include if the sources contain genuinely comparable numeric data across 2+ categories. Otherwise null.
}
Never fabricate numbers. If the sources don't support a chart or stats, set chart to null and/or omit stats.`;

    const userPrompt = `Topic: ${topic}\n\nSources:\n${sources
      .map((s, i) => `[${i + 1}] ${s.title} (${s.url})\n${s.content}`)
      .join("\n\n")}`;

    const claudeResp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1400,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!claudeResp.ok) {
      const errText = await claudeResp.text();
      return res.status(502).json({ error: `Draft generation failed: ${errText}` });
    }
    const claudeData = await claudeResp.json();
    const rawText = (claudeData.content || [])
      .map((c) => c.text || "")
      .join("")
      .trim();

    let parsed;
    try {
      const cleaned = rawText.replace(/^```json\s*|```$/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      return res.status(502).json({ error: "Could not parse the draft. Try again." });
    }

    return res.status(200).json({
      draft: parsed,
      sourceCount: sources.length,
      sources: sources.map((s) => ({ title: s.title, url: s.url })),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error." });
  }
}
