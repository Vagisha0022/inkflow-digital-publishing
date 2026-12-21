import { RejectionDetails } from "../components/RejectionDialog";

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/AuthorDashboard.css";

const API_URL = "http://192.168.208.1:8080/api/author";

// Remove common commentary wrappers before placing AI text in the editor.
function cleanImprovedArticle(value) {
  let text = value.trim();
  text = text.replace(
    /^here(?:'s| is) (?:an? |the )?(?:improved|revised|edited|polished) (?:version of (?:your|the) (?:text|article)|text|article)[^\r\n]*:\s*/i,
    ""
  );
  text = text.replace(
    /\n\s*(?:I made the following changes|Changes made|Explanation of changes|Here are the changes(?: I made)?):\s*[\s\S]*$/i,
    ""
  );
  text = text.replace(/\n\s*Let me know if you (?:have|need|would like)[^\r\n]*\s*$/i, "");
  return text.trim();
}

function parseSuggestedTitles(value) {
  if (typeof value !== "string") return [];
  const lines = value.replace(/\*\*/g, "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const numbered = lines.filter(line => /^(?:\d+[.)]|[-*])\s+/.test(line));
  const candidates = numbered.length ? numbered : lines.filter(line =>
    !/^(?:here(?: are|'s| is)|these titles|the titles|let me know|title suggestions|suggested titles)/i.test(line)
  );
  return [...new Set(candidates.map(line => line.replace(/^(?:\d+[.)]|[-*])\s*/, "")
    .replace(/^["“']|["”']$/g, "").trim())
    .filter(line => line && line.length <= 200 && !/^(?:these titles|the titles|let me know)/i.test(line)))].slice(0, 5);
}

function AuthorDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [articles, setArticles] = useState([]);
  const [activeTab, setActiveTab] = useState(location.state?.authorTab || "Dashboard");
  const [loading, setLoading] = useState(true);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [error, setError] = useState("");
const [title, setTitle] = useState("");
const [subtitle, setSubtitle] = useState("");
const [content, setContent] = useState("");
const [improvingContent, setImprovingContent] = useState(false);
const [aiMessage, setAiMessage] = useState("");
const [aiError, setAiError] = useState("");
const [generatingTitles, setGeneratingTitles] = useState(false);
const [suggestedTitles, setSuggestedTitles] = useState([]);
const [titleError, setTitleError] = useState("");
const [writingSuggestion, setWritingSuggestion] = useState(null);
const [assistantSection, setAssistantSection] = useState("titles");
const suggestionRequest = useRef(0);
const titleRequest = useRef(0);
const assistantPanel = useRef(null);
const titleInput = useRef(null);
const contentInput = useRef(null);
const [assistantOpen, setAssistantOpen] = useState(true);
const [saving, setSaving] = useState(false);
const [formMessage, setFormMessage] = useState("");
const [formError, setFormError] = useState("");
const [editingArticleId, setEditingArticleId] = useState(null);
const [selectedArticle, setSelectedArticle] = useState(null);
  const [articleActionMessage, setArticleActionMessage] = useState("");
  const [articleActionError, setArticleActionError] = useState("");
  const [deletingArticleId, setDeletingArticleId] = useState(null);
  useEffect(() => {
  const suggestedTitle = location.state?.prefillTitle;

  if (!suggestedTitle) return;

  setEditingArticleId(null);
  setTitle(suggestedTitle);
  setSubtitle("");
  setContent("");
  setFormMessage("");
  setFormError("");
  setActiveTab("Create Article");

  navigate(location.pathname, {
    replace: true,
    state: null,
  });
}, [location.state, location.pathname, navigate]);

  const getToken = () => localStorage.getItem("token");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load author profile");
        }

        const data = await response.json();
        if (!data || typeof data !== "object") throw new Error("Author profile is unavailable.");
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const fetchMyArticles = async () => {
    setArticlesLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/articles`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load your articles");
      }

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("The article list could not be read.");
      setArticles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setArticlesLoading(false);
    }
  };

  useEffect(() => {
    if (!aiMessage) return;
    const timeout = window.setTimeout(() => setAiMessage(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [aiMessage]);

  const revealAssistantOnSmallScreen = () => {
    if (window.matchMedia("(max-width: 900px)").matches) {
      assistantPanel.current?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  };

  const clearWritingSuggestion = () => {
    suggestionRequest.current += 1;
    titleRequest.current += 1;
    setAssistantSection("titles");
    setAssistantOpen(true);
    setGeneratingTitles(false);
    setSuggestedTitles([]);
    setTitleError("");
    setWritingSuggestion(null);
    setAiMessage("");
    setAiError("");
    setImprovingContent(false);
  };

  const handleGenerateTitles = async () => {
  setAssistantSection("titles");
  setAssistantOpen(true);
  if (!content.trim()) {
    setTitleError("Please write some article content first.");
    return;
  }

  const requestId = ++titleRequest.current;
  setGeneratingTitles(true);
  setTitleError("");
  setSuggestedTitles([]);

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${window.location.protocol}//${window.location.hostname}:8080/api/ai/titles`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ topic: content }),
      }
    );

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
        data.message || `AI request failed. Status: ${response.status}`
      );
    }

    if (!data.titles) {
      throw new Error("AI did not return any title suggestions.");
    }

    const titles = parseSuggestedTitles(data.titles);
    if (!titles.length) throw new Error("AI did not return usable title suggestions.");
    if (requestId !== titleRequest.current) return;
    setSuggestedTitles(titles);
    revealAssistantOnSmallScreen();
  } catch (err) {
    if (requestId === titleRequest.current) setTitleError(err.message || "Unable to generate titles.");
  } finally {
    if (requestId === titleRequest.current) setGeneratingTitles(false);
  }
};

  const handleImproveWriting = async () => {
  setAssistantSection("writing");
  setAssistantOpen(true);
  if (!content.trim()) {
    setAiError("Please write some article content first.");
    return;
  }

  const requestId = ++suggestionRequest.current;
  const sourceContent = content;
  setWritingSuggestion(null);
  setImprovingContent(true);
  setAiMessage("");
  setAiError("");

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${window.location.protocol}//${window.location.hostname}:8080/api/ai/improve`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      }
    );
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
        data.message || `AI request failed. Status: ${response.status}`
      );
    }

    if (!data.improvedContent) {
      throw new Error("AI did not return improved content.");
    }

    const revised = typeof data.improvedContent === "string"
      ? cleanImprovedArticle(data.improvedContent)
      : "";
    if (!revised) throw new Error("AI did not return revised article text.");
    if (requestId !== suggestionRequest.current) return;
    setWritingSuggestion({ text: revised, source: sourceContent });
    revealAssistantOnSmallScreen();
  } catch (err) {
    if (requestId === suggestionRequest.current) {
      setAiError(err.message || "Unable to generate a writing suggestion.");
    }
  } finally {
    if (requestId === suggestionRequest.current) setImprovingContent(false);
  }
};


const handleCreateArticle = async (e) => {
  e.preventDefault();

  setSaving(true);
  setFormMessage("");
  setFormError("");

  try {
    const response = await fetch(`${API_URL}/articles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({
        title,
        subtitle,
        content,
      }),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || "Unable to create article");
    }

    const newArticle = await response.json();

    setArticles((previousArticles) => [
      newArticle,
      ...previousArticles,
    ]);

    setTitle("");
    setSubtitle("");
    setContent("");

    clearWritingSuggestion();
    setFormMessage("Article saved successfully as a draft!");
  } catch (err) {
    setFormError(err.message);
  } finally {
    setSaving(false);
  }
};

  const handleUpdateArticle = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormMessage("");
    setFormError("");
    try {
      const response = await fetch(`${API_URL}/articles/${editingArticleId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ title, subtitle, content }),
      });
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to update article");
      }
      const updatedArticle = await response.json();
      setArticles(previous => previous.map(article =>
        article.id === editingArticleId ? updatedArticle : article
      ));
      setEditingArticleId(null);
      setTitle("");
      setSubtitle("");
      setContent("");
      clearWritingSuggestion();
      setArticleActionMessage("Article updated successfully!");
      setActiveTab("My Articles");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };
  const handleViewArticle = (article) => {
  setSelectedArticle(article);
};

  const handleEditArticle = (article) => {
    clearWritingSuggestion();
    setEditingArticleId(article.id);
    setTitle(article.title || "");
    setSubtitle(article.subtitle || "");
    setContent(article.content || "");
    setFormMessage("");
    setFormError("");
    setArticleActionMessage("");
    setArticleActionError("");
    setActiveTab("Create Article");
  };

  const handleDeleteArticle = async (articleId) => {
    if (!window.confirm("Are you sure you want to delete this draft?")) return;
    setDeletingArticleId(articleId);
    setArticleActionMessage("");
    setArticleActionError("");
    try {
      const response = await fetch(`${API_URL}/articles/${articleId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to delete article");
      }
      setArticles(previous => previous.filter(article => article.id !== articleId));
      setArticleActionMessage("Article deleted successfully!");
    } catch (err) {
      setArticleActionError(err.message);
    } finally {
      setDeletingArticleId(null);
    }
  };
  const handleSubmitArticle = async (articleId) => {
  const confirmed = window.confirm(
    "Are you sure you want to submit this article for editorial review?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_URL}/articles/${articleId}/submit`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || "Unable to submit article");
    }

    const updatedArticle = await response.json();

    setArticles((previousArticles) =>
      previousArticles.map((article) =>
        article.id === articleId ? updatedArticle : article
      )
    );

    alert("Article submitted successfully for editorial review!");
  } catch (err) {
    alert(err.message);
  }
};

  useEffect(() => {
    fetchMyArticles();
  }, []);

  const recentArticles = [...articles]
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
    .slice(0, 3);

  useEffect(() => {
    if (!formMessage) return;
    const timeout = window.setTimeout(() => setFormMessage(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [formMessage]);

  useEffect(() => {
    if (!articleActionMessage) return;
    const timeout = window.setTimeout(() => setArticleActionMessage(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [articleActionMessage]);

  const handleTabChange = (tab) => {
    if (tab !== "Create Article") clearWritingSuggestion();
    if (tab !== "Create Article" && editingArticleId !== null) {
      setEditingArticleId(null);
      setTitle("");
      setSubtitle("");
      setContent("");
    }
    setArticleActionMessage("");
    setArticleActionError("");
    setActiveTab(tab);
    setFormMessage("");
    setFormError("");

    if (tab === "My Articles" || tab === "Dashboard") {
      fetchMyArticles();
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  if (loading) {
    return <div className="author-message">Loading author profile...</div>;
  }

  if (!profile) {
    return <div className="author-message" role="alert">{error || "Author profile is unavailable."}</div>;
  }

  return (
    <div className="author-dashboard">
      <aside className="author-sidebar">
        <div className="author-logo">InkFlow</div>

        <h3>Author Workspace</h3>

        <nav className="author-nav">
          <button
            className={activeTab === "Dashboard" ? "active" : ""}
            onClick={() => handleTabChange("Dashboard")}
          >
            Dashboard
          </button>

          <button
            className={activeTab === "My Articles" ? "active" : ""}
            onClick={() => handleTabChange("My Articles")}
          >
            My Articles
          </button>

          <button
            className={activeTab === "Create Article" ? "active" : ""}
            onClick={() => handleTabChange("Create Article")}
          >
            Create Article
          </button>

          <button
            className={activeTab === "My Profile" ? "active" : ""}
            onClick={() => handleTabChange("My Profile")}
          >
            My Profile
          </button>
          <button
  type="button"
  onClick={() => navigate("/ai-studio")}
>
  AI Studio
</button>
        </nav>

        <button className="author-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="author-main">
        {activeTab === "Dashboard" && (
          <>
            <header className="author-header">
              <div>
                <h1>Author Dashboard</h1>
                <p>Manage your writing and publishing journey.</p>
              </div>
            </header>

            <section className="author-welcome">
              <h2>Welcome, {profile.fullName}!</h2>
              <p>
                Welcome to your InkFlow workspace. You can manage your
                articles and profile from here.
              </p>
            </section>

            <section className="author-overview" aria-labelledby="overview-title">
              <div className="author-overview-heading">
                <div>
                  <p className="author-overview-label">WRITING SPACE</p>
                  <h2 id="overview-title">Writing Overview</h2>
                </div>
                <button className="author-primary-action" onClick={() => handleTabChange("Create Article")}>
                  Create Article
                </button>
              </div>
            {articlesLoading ? (
                <p role="status">Loading your articles...</p>
              ) : error ? (
                <div role="alert">
                  <p>{error}</p>
                  <button className="author-text-action" onClick={fetchMyArticles}>Retry</button>
                </div>
              ) : (
                <>
                  <div className="author-overview-total">
                    <strong>{articles.length}</strong>
                    <span>Total articles</span>
                  </div>
                  <div className="author-recent-heading">
                    <h3>Recent Articles</h3>
                    <button className="author-text-action" onClick={() => handleTabChange("My Articles")}>
                      View all articles →
                    </button>
                  </div>
                  {recentArticles.length ? (
                    <ul className="author-recent-list">
                      {recentArticles.map((article) => (
                        <li key={article.id}>
                          <span>{article.title}</span>
                          <small>{article.createdAt ? new Date(article.createdAt).toLocaleDateString() : "Date unavailable"}</small>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="author-overview-empty">You haven't written any articles yet.</p>}
                </>
              )}
            </section>
          </>
        )}

        {activeTab === "My Articles" && (
          <>
            {selectedArticle ? (
  <section className="author-article-detail">
    <button
      type="button"
      onClick={() => setSelectedArticle(null)}
    >
      ← Back to Articles
    </button>

    <h2>{selectedArticle.title}</h2>

    {selectedArticle.subtitle && (
      <h3>{selectedArticle.subtitle}</h3>
    )}

    <p className="author-article-detail-status">
      Status: {selectedArticle.status?.replaceAll("_", " ")}
    </p>

    <div className="author-article-detail-content">
      {selectedArticle.content}
    </div>
    <RejectionDetails article={selectedArticle} />
  </section>) : (
              <>
            <header className="author-header">
              <div>
                <h1>My Articles</h1>
                <p>View and manage all the articles you have written.</p>
              </div>
            </header>
            <p className="author-draft-hint">Drafts and revision requests can be edited. Rejected articles are final.</p>
            {articleActionMessage && <p className="author-form-message" role="status">{articleActionMessage}</p>}
            {articleActionError && <p className="author-form-message author-form-error" role="alert">{articleActionError}</p>}

            {articlesLoading ? (
              <p className="author-list-message" role="status">Loading your articles...</p>
            ) : error ? (
              <p className="author-list-message" role="alert">{error}</p>
            ) : articles.length === 0 ? (
              <section className="author-profile-card">
                <h2>No Articles Yet</h2>
                <p>You haven't written any articles yet.</p>
              </section>
            ) : (
              <div className="author-articles-list">
                {articles.map((article) => (
                  <div className="author-article-card" key={article.id}>
                    <button
  type="button"
  className="author-view-button"
  onClick={() => handleViewArticle(article)}
>
  View Article
</button>
                    <h2>{article.title}</h2>

                    {article.subtitle && <p>{article.subtitle}</p>}

                    <span className="author-article-status" data-status={article.status}>
                      {article.status?.replaceAll("_", " ")}
                    </span>
                    <RejectionDetails article={article} />
                    {article.status === "REVISION_REQUESTED" && (
                      <div className="author-revision-feedback">
                        <h4>Editorial Feedback</h4>
                        <p>{article.revisionFeedback || "No feedback provided by the editor."}</p>
                      </div>
                    )}

                    {(article.status === "DRAFT" || article.status === "REVISION_REQUESTED") && (
                      <div className="author-article-actions">
                        <button type="button" onClick={() => handleEditArticle(article)}>Edit</button>
                        <button type="button" className="author-submit-button" onClick={() => handleSubmitArticle(article.id)}>
                          {article.status === "REVISION_REQUESTED"
                            ? "Resubmit for Review"
                            : "Submit for Review"}
                        </button>
                        {article.status === "DRAFT" && (
                          <button type="button" className="author-delete-button" onClick={() => handleDeleteArticle(article.id)} disabled={deletingArticleId === article.id}>
                            {deletingArticleId === article.id ? "Deleting..." : "Delete"}
                          </button>
                        )}
                      </div>
                    )}
                    <p className="author-article-date">
                      Created:{" "}
                      {article.createdAt
                        ? new Date(article.createdAt).toLocaleDateString()
                        : "Not available"}
                    </p>
                  </div>
                ))}
              </div>
            )}
              </>
            )}
          </>
        )}

        {activeTab === "My Profile" && (
          <>
            <header className="author-header">
              <div>
                <h1>My Profile</h1>
                <p>View your account information.</p>
              </div>
            </header>

            <section className="author-profile-card">
              <h2>Personal Information</h2>

              <div className="author-profile-row">
                <span className="author-profile-label">Full Name</span>
                <span className="author-profile-value">{profile.fullName}</span>
              </div>

              <div className="author-profile-row">
                <span className="author-profile-label">Email Address</span>
                <span className="author-profile-value">{profile.email}</span>
              </div>

              <div className="author-profile-row">
                <span className="author-profile-label">Role</span>
                <span className="author-profile-value">{profile.role}</span>
              </div>

            </section>
          </>
        )}


{activeTab === "Create Article" && (
  <>
    <header className="author-header">
      <div>
        <h1>{editingArticleId !== null ? "Edit Article" : "Create Article"}</h1>
        <p>{editingArticleId !== null ? "Update your draft." : "Write and save your article as a draft."}</p>
      </div>
    </header>

    <div className={`author-writing-layout${assistantOpen ? "" : " author-writing-layout-closed"}`}>
    <section className="author-editor-card">
      <h2>Article Details</h2>

      {formMessage && (
        <p className="author-form-message" role="status">{formMessage}</p>
      )}

      {formError && (
        <p className="author-form-message author-form-error" role="alert">
          {formError}
        </p>
      )}

      <form
  onSubmit={editingArticleId ? handleUpdateArticle : handleCreateArticle}
>
<div className="author-form-group">
  <label htmlFor="author-title">Article Title *</label>

  <input
    id="author-title"
    ref={titleInput}
    onFocus={() => { setAssistantSection("titles"); setAssistantOpen(true); }}
    onClick={() => { setAssistantSection("titles"); setAssistantOpen(true); }}
    type="text"
    placeholder="Enter your article title"
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    maxLength={200}
    required
  />

  <small>{title.length}/200 characters</small>

  <button
    type="button"
    className="author-ai-button"
    onClick={handleGenerateTitles}
    disabled={generatingTitles || !content.trim()}
  >
    {generatingTitles ? "Generating Titles..." : "✨ Generate Titles with AI"}
  </button>

  <p className="author-ai-hint">Uses your article content to suggest titles.</p>
</div>

        <div className="author-form-group">
          <label htmlFor="author-subtitle">Subtitle</label>
          <input
            id="author-subtitle"
            onFocus={() => { setAssistantSection("titles"); setAssistantOpen(true); }}
            type="text"
            placeholder="Enter an optional subtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            maxLength={300}
          />
          <small>{subtitle.length}/300 characters</small>
        </div>

        <div className="author-form-group">
  <label htmlFor="author-content">Article Content *</label>

  <textarea
    id="author-content"
    ref={contentInput}
    onFocus={() => { setAssistantSection("writing"); setAssistantOpen(true); }}
    onClick={() => { setAssistantSection("writing"); setAssistantOpen(true); }}
    placeholder="Start writing your article here..."
    value={content}
    onChange={(e) => setContent(e.target.value)}
    required
  />

  <button
    type="button"
    className="author-ai-button"
    onClick={handleImproveWriting}
    disabled={improvingContent || !content.trim()}
  >
    {improvingContent ? "Generating suggestion..." : "Get AI Suggestion"}
  </button>

  {aiMessage && (
    <p className="author-form-message" role="status">
      {aiMessage}
    </p>
  )}

  {aiError && (
    <p className="author-form-message author-form-error" role="alert">
      {aiError}
    </p>
  )}
</div>


        <button
          type="submit"
          className="author-save-button"
          disabled={saving}
        >
          {saving ? "Saving..." : editingArticleId !== null ? "Save Changes" : "Save as Draft"}
        </button>
      </form>
    </section>
    {assistantOpen && <aside ref={assistantPanel} className="author-suggestion-panel" aria-label="AI writing assistant">
      <header className="author-assistant-header">
        <span className="author-assistant-label">Writing tools</span>
        <h2>AI Assistant</h2>
        <p>Review suggestions and choose what to use in your article.</p>
      </header>
      {assistantSection === "titles" && <section className="author-assistant-section" aria-label="Title suggestions">
        <h3>Title suggestions</h3>
        {generatingTitles && <p role="status">Generating titles...</p>}
        {titleError && <p className="author-assistant-error" role="alert">{titleError}</p>}
        {!generatingTitles && !titleError && !suggestedTitles.length &&
          <p>Write your content, then select Generate Titles with AI.</p>}
        {suggestedTitles.length > 0 && (
          <div className="author-title-options">
            {suggestedTitles.map((suggestedTitle, index) => (
              <button type="button" key={suggestedTitle} aria-pressed={title === suggestedTitle}
                onClick={() => {
                  setTitle(suggestedTitle);
                  titleInput.current?.focus();
                  setAssistantOpen(false);
                }}>
                <span className="author-title-number">{index + 1}</span>
                <span>{suggestedTitle}</span>
              </button>
            ))}
          </div>
        )}
      </section>}
      {assistantSection === "writing" && <section className="author-assistant-section" aria-label="Writing suggestion">
        <h3>Writing suggestion</h3>
        <p>Your original stays in the editor until you apply a suggestion.</p>
        {improvingContent && <p role="status">Generating your suggestion...</p>}
        {writingSuggestion && (
          <>
            <div className="author-suggestion-text" tabIndex={0} aria-label="Suggested revision">{writingSuggestion.text}</div>
            {content !== writingSuggestion.source && (
              <p role="status">Your article has changed. Get a new suggestion before applying.</p>
            )}
            <div className="author-suggestion-actions">
              <button type="button" disabled={content !== writingSuggestion.source} onClick={() => {
                setContent(writingSuggestion.text);
                setWritingSuggestion(null);
                setAiMessage("Suggestion applied.");
                contentInput.current?.focus();
                setAssistantOpen(false);
              }}>Apply suggestion</button>
              <button type="button" className="author-suggestion-dismiss" onClick={() => {
                setWritingSuggestion(null);
                contentInput.current?.focus();
                setAssistantOpen(false);
              }}>
                Dismiss
              </button>
            </div>
          </>
        )}
      </section>}
    </aside>}
    </div>
  </>
)}

      </main>
    </div>
  );
}

export default AuthorDashboard;
