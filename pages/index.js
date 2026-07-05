import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function handleGenerate(e) {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const resp = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data = await resp.json();
      if (!resp.ok || data.error) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.wordmark}>Thea</h1>
          <p style={styles.tagline}>Agentic Newsletter Generator — live demo</p>
          <p style={styles.disclaimer}>
            This demo researches a topic and drafts a branded newsletter preview.
            It does not send any real email.
          </p>
        </header>

        <form onSubmit={handleGenerate} style={styles.form}>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. AI regulation in 2026, the future of remote work..."
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Researching & drafting..." : "Generate newsletter"}
          </button>
        </form>

        {error && <div style={styles.error}>{error}</div>}

        {result && result.draft && (
          <div style={styles.newsletter}>
            <div style={styles.newsletterHeader}>
              <div style={styles.logoCircle}>Thea</div>
              <p style={styles.subject}>{result.draft.subject}</p>
            </div>
            <h2 style={styles.headline}>{result.draft.headline}</h2>
            <p style={styles.intro}>{result.draft.intro}</p>

            {result.draft.stats && result.draft.stats.length > 0 && (
              <div style={styles.statsRow}>
                {result.draft.stats.map((s, i) => (
                  <div key={i} style={styles.statBox}>
                    <div style={styles.statValue}>{s.value}</div>
                    <div style={styles.statLabel}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {result.draft.sections &&
              result.draft.sections.map((sec, i) => (
                <div key={i} style={styles.section}>
                  <h3 style={styles.sectionHeading}>{sec.heading}</h3>
                  <p style={styles.sectionBody}>{sec.body}</p>
                </div>
              ))}

            {result.draft.chart && result.draft.chart.data && (
              <div style={styles.chartBox}>
                <h4 style={styles.chartTitle}>{result.draft.chart.title}</h4>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={result.draft.chart.data}>
                    <XAxis dataKey="name" stroke="#9c711f" fontSize={12} />
                    <YAxis stroke="#9c711f" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#9c711f" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div style={styles.sources}>
              <p style={styles.sourcesLabel}>Sources ({result.sourceCount})</p>
              <ul style={styles.sourcesList}>
                {result.sources.map((s, i) => (
                  <li key={i}>
                    <a href={s.url} target="_blank" rel="noreferrer" style={styles.sourceLink}>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7d9de",
    fontFamily: "Georgia, 'Times New Roman', serif",
    padding: "48px 16px",
  },
  container: { maxWidth: 680, margin: "0 auto" },
  header: { textAlign: "center", marginBottom: 32 },
  wordmark: { fontSize: 56, color: "#9c711f", margin: 0, fontFamily: "Georgia, serif" },
  tagline: { color: "#0a1a3c", fontSize: 16, marginTop: 4 },
  disclaimer: { color: "#6b6b6b", fontSize: 13, marginTop: 8, fontStyle: "italic" },
  form: { display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" },
  input: {
    flex: 1,
    minWidth: 240,
    padding: "12px 14px",
    fontSize: 15,
    borderRadius: 8,
    border: "1px solid #d9a5ad",
    fontFamily: "inherit",
  },
  button: {
    padding: "12px 20px",
    fontSize: 15,
    borderRadius: 8,
    border: "none",
    background: "#0a1a3c",
    color: "#f5f0e6",
    cursor: "pointer",
  },
  error: {
    background: "#fff3f3",
    border: "1px solid #e5b3b3",
    color: "#8a2c2c",
    padding: 14,
    borderRadius: 8,
    marginBottom: 20,
  },
  newsletter: {
    background: "#fff",
    borderRadius: 12,
    padding: 32,
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  newsletterHeader: { textAlign: "center", marginBottom: 16 },
  logoCircle: {
    display: "inline-block",
    color: "#9c711f",
    fontSize: 28,
    marginBottom: 8,
  },
  subject: { color: "#9c711f", fontSize: 13, letterSpacing: 1, textTransform: "uppercase" },
  headline: { color: "#0a1a3c", fontSize: 28, textAlign: "center", margin: "8px 0 16px" },
  intro: { color: "#333", fontSize: 16, lineHeight: 1.6, marginBottom: 24 },
  statsRow: { display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" },
  statBox: {
    flex: 1,
    minWidth: 100,
    background: "#f7d9de",
    borderRadius: 8,
    padding: "14px 10px",
    textAlign: "center",
  },
  statValue: { color: "#9c711f", fontSize: 22, fontWeight: "bold" },
  statLabel: { color: "#0a1a3c", fontSize: 12, marginTop: 4 },
  section: { marginBottom: 22, borderTop: "1px solid #eee", paddingTop: 18 },
  sectionHeading: { color: "#0a1a3c", fontSize: 19, marginBottom: 8 },
  sectionBody: { color: "#333", fontSize: 15, lineHeight: 1.6 },
  chartBox: { marginTop: 8, marginBottom: 24 },
  chartTitle: { color: "#0a1a3c", fontSize: 16, marginBottom: 8 },
  sources: { borderTop: "1px solid #eee", paddingTop: 16, marginTop: 8 },
  sourcesLabel: { color: "#999", fontSize: 12, marginBottom: 6, textTransform: "uppercase" },
  sourcesList: { margin: 0, paddingLeft: 18, fontSize: 13 },
  sourceLink: { color: "#0a1a3c" },
};
