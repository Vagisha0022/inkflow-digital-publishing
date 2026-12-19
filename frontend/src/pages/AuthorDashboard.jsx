import { RejectionDetails } from "../components/RejectionDialog";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AuthorDashboard.css";

const API_URL = "http://192.168.208.1:8080/api/author";

function AuthorDashboard() {
  const [profile, setProfile] = useState(null);
  const [articles, setArticles] = useState([]);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [error, setError] = useState("");
const [title, setTitle] = useState("");
const [subtitle, setSubtitle] = useState("");
const [content, setContent] = useState("");
const [saving, setSaving] = useState(false);
const [formMessage, setFormMessage] = useState("");
const [formError, setFormError] = useState("");
const [editingArticleId, setEditingArticleId] = useState(null);
const [selectedArticle, setSelectedArticle] = useState(null);
  const [articleActionMessage, setArticleActionMessage] = useState("");
  const [articleActionError, setArticleActionError] = useState("");
  const [deletingArticleId, setDeletingArticleId] = useState(null);
  const navigate = useNavigate();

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
      setArticles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setArticlesLoading(false);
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

  if (error && !profile) {
    return <div className="author-message">{error}</div>;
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
            type="text"
            placeholder="Enter your article title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            required
          />
          <small>{title.length}/200 characters</small>
        </div>

        <div className="author-form-group">
          <label htmlFor="author-subtitle">Subtitle</label>
          <input
            id="author-subtitle"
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
            placeholder="Start writing your article here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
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
  </>
)}

      </main>
    </div>
  );
}

export default AuthorDashboard;
