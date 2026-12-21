
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AIStudio.css";

const API_URL = `${window.location.protocol}//${window.location.hostname}:8080/api/ai`;

function parseIdeas(text) {
  if (typeof text !== "string") return [];
  const clean = text.replace(/\*\*/g, "").replace(/^#{1,6}\s*/gm, "");
  const parts = clean.split(/(?:^|\n)\s*\d+[.)]\s+/).slice(1);
  return parts.map((part) => {
    const angleMatch = /(?:^|\s)\s*(?:[-*]\s*)?(?:unique angle|angle)\s*:\s*/i.exec(part);
    const reasonMatch = /(?:^|\s)\s*(?:[-*]\s*)?why (?:it['’]s|it is) worth exploring\s*:\s*/i.exec(part);
    const titleEnd = Math.min(...[angleMatch?.index, reasonMatch?.index].filter(Number.isFinite), part.length);
    const title = part.slice(0, titleEnd).trim().replace(/^Title:\s*/i, "").replace(/^["“]|["”]$/g, "");
    const angle = angleMatch
      ? part.slice(angleMatch.index + angleMatch[0].length, reasonMatch && reasonMatch.index > angleMatch.index ? reasonMatch.index : part.length).trim()
      : "";
    const reason = reasonMatch ? part.slice(reasonMatch.index + reasonMatch[0].length).trim() : "";
    return { title, angle, reason };
  }).filter((idea) => idea.title && (idea.angle || idea.reason));
}

function AIStudio() {
  const navigate = useNavigate();

  const [focus, setFocus] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [rawIdeas, setRawIdeas] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDiscoverIdeas = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setIdeas([]);
    setRawIdeas("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again to use AI Studio.");
      }

      const response = await fetch(`${API_URL}/discover-ideas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ focus }),
      });

      const responseText = await response.text();
      let data = {};

      if (responseText.trim()) {
        try {
          data = JSON.parse(responseText);
        } catch {
          throw new Error("Backend returned an invalid response.");
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Backend request failed. Status: ${response.status}`
        );
      }

      if (!data.ideas) {
        throw new Error("No article ideas were returned.");
      }

      const parsedIdeas = parseIdeas(data.ideas);

      setIdeas(parsedIdeas);
      setRawIdeas(data.ideas);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleUseIdea = (idea) => {
    navigate("/author-dashboard", {
      state: { prefillTitle: idea.title },
    });
  };

  return (
    <div className="author-dashboard ai-studio">
      <aside className="author-sidebar">
        <div className="author-logo">InkFlow</div>
        <h3>Author Workspace</h3>
        <nav className="author-nav" aria-label="Author navigation">
          {["Dashboard", "My Articles", "Create Article", "My Profile"].map((tab) => (
            <button key={tab} type="button" onClick={() =>
              navigate("/author-dashboard", { state: { authorTab: tab } })
            }>{tab}</button>
          ))}
          <button type="button" className="active" aria-current="page">AI Studio</button>
        </nav>
        <button className="author-logout" onClick={() => navigate("/author-dashboard")}>
          ← Back to Dashboard
        </button>
      </aside>
      <main className="author-main ai-studio-main">
        <header className="author-header">
          <div>
            <p className="ai-studio-eyebrow">Author Workspace</p>
            <h1>AI Studio</h1>
            <p>Discover ideas for your next article.</p>
          </div>
        </header>
        <section className="author-welcome ai-studio-welcome">
          <h2>Find your next story</h2>
          <p>Explore writing ideas inspired by published articles.</p>
        </section>
        <section className="ai-discovery-card">
          <h2>Idea Discovery</h2>
          <p>Enter a topic you would like to write about.</p>
          <form onSubmit={handleDiscoverIdeas}>
            <label htmlFor="focus">Your area of interest</label>
            <div className="ai-studio-form-row">
              <input id="focus" type="text" value={focus} required
                onChange={(e) => setFocus(e.target.value)}
                placeholder="e.g. Technology, education, artificial intelligence" />
              <button type="submit" disabled={loading}>
                {loading ? "Discovering..." : "Discover Ideas"}
              </button>
            </div>
          </form>
          {loading && <p className="ai-loading-message" role="status">
            Generating ideas from published articles. This may take around a minute.
          </p>}
          {error && <p className="ai-error-message" role="alert">{error}</p>}
        </section>
        {(ideas.length > 0 || rawIdeas) && <section className="ai-results">
          <h2>Your Article Ideas</h2>
          {ideas.length > 0 ? (
            <div className="ai-ideas-grid">
              {ideas.map((idea, index) => (
                <article className="ai-idea-card" key={index}>
                  <span className="ai-idea-number">IDEA {index + 1}</span>
                  <h3>{idea.title}</h3>
                  {idea.angle && <div><strong>Unique Angle</strong><p>{idea.angle}</p></div>}
                  {idea.reason && <div><strong>Why it's worth exploring</strong><p>{idea.reason}</p></div>}
                  <button type="button" onClick={() => handleUseIdea(idea)}>Use This Idea</button>
                </article>
              ))}
            </div>
          ) : <div className="ai-idea-card ai-ideas-content">{rawIdeas}</div>}
        </section>}
      </main>
    </div>
  );
}

export default AIStudio;
