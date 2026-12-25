import RejectionDialog, { RejectionDetails } from "../components/RejectionDialog";
import { useEffect, useState } from "react";
import "../styles/EditorDashboard.css";
import API_BASE_URL from "../config";
const API_URL = `${API_BASE_URL}/api/editor`;


function EditorDashboard() {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectedArticles, setRejectedArticles] = useState([]);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [articles, setArticles] = useState([]);
  const [pendingArticles, setPendingArticles] = useState([]);
const [revisionArticles, setRevisionArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [feedback, setFeedback] = useState("");
const [actionMessage, setActionMessage] = useState("");
const [actionError, setActionError] = useState("");
const [processing, setProcessing] = useState(false);



const [approvedArticles, setApprovedArticles] = useState([]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/articles`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error(await response.text() || "Unable to fetch articles");
      }

      const data = await response.json();
      setArticles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const fetchPendingArticles = async () => {
  try {
    setError("");
    const response = await fetch(`${API_URL}/pending-review`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error("Unable to fetch pending articles");
    }

    const data = await response.json();
    setPendingArticles(data);
  } catch (err) {
    setError(err.message);
  }
};

const fetchRevisionArticles = async () => {
  try {
    setError("");
    const response = await fetch(`${API_URL}/revision-requested`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error("Unable to fetch revision articles");
    }

    const data = await response.json();
    setRevisionArticles(data);
  } catch (err) {
    setError(err.message);
  }
};
const fetchApprovedArticles = async () => {
  try {
    setError("");
    const response = await fetch(`${API_URL}/approved`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error("Unable to fetch approved articles");
    }

    const data = await response.json();
    setApprovedArticles(data);
  } catch (err) {
    setError(err.message);
  }
};
  const handleViewArticle = async (articleId) => {
  try {
    setError("");
    setActionError("");
    setActionMessage("");
    setFeedback("");

    const response = await fetch(`${API_URL}/articles/${articleId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    if (!response.ok) {
      throw new Error(await response.text() || "Unable to fetch article");
    }

    const data = await response.json();
    setSelectedArticle(data);
  } catch (err) {
    setError(err.message);
  }
};
  const handleStartReview = async (articleId) => {
  try {
    setProcessing(true);
    setActionError("");
    setActionMessage("");

    const response = await fetch(
      `${API_URL}/articles/${articleId}/review`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(await response.text() || "Unable to start review");
    }

    const updatedArticle = await response.json();

    setPendingArticles((previous) =>
      previous.filter((article) => article.id !== articleId)
    );

    setArticles((previous) =>
      previous.filter((article) => article.id !== articleId)
    );

    setSelectedArticle(updatedArticle);
    setActionMessage("Review started successfully!");
    setActiveTab("Submitted Articles");

    await fetchPendingArticles();
  } catch (err) {
    setActionError(err.message);
  } finally {
    setProcessing(false);
  }
};
  const handleRequestRevision = async () => {
  if (!feedback.trim()) {
    setActionError("Please enter feedback for the author.");
    return;
  }

  try {
    setProcessing(true);
    setActionError("");
    setActionMessage("");

    const response = await fetch(
      `${API_URL}/articles/${selectedArticle.id}/request-revision`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ feedback }),
      }
    );
    if (!response.ok) {
      throw new Error(await response.text() || "Unable to request revision");
    }

    const updatedArticle = await response.json();

    setArticles((previousArticles) =>
      previousArticles.map((article) =>
        article.id === updatedArticle.id ? updatedArticle : article
      )
    );

    setSelectedArticle(updatedArticle);
    setFeedback("");
    setActionMessage("Revision requested successfully. Feedback sent to the author.");
  } catch (err) {
    setActionError(err.message);
  } finally {
    setProcessing(false);
  }

};
  const handleApproveArticle = async () => {
  try {
    setProcessing(true);
    setActionError("");
    setActionMessage("");

    const response = await fetch(
      `${API_URL}/articles/${selectedArticle.id}/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    if (!response.ok) {
      throw new Error(await response.text() || "Unable to approve article");
    }

    const updatedArticle = await response.json();

    setPendingArticles((previous) =>
      previous.filter((article) => article.id !== updatedArticle.id)
    );

    setSelectedArticle(updatedArticle);
    setActionMessage("Article approved successfully!");
  } catch (err) {
    setActionError(err.message);
  } finally {
    setProcessing(false);
  }
};
  const fetchRejectedArticles = async () => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/rejected`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (!response.ok) throw new Error("Unable to fetch rejected articles");
      setRejectedArticles(await response.json());
    } catch (err) { setError(err.message); }
  };

  const handleRejectArticle = async (reason) => {
    try {
      setProcessing(true);
      setActionError("");
      setActionMessage("");
      const response = await fetch(`${API_URL}/articles/${selectedArticle.id}/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) throw new Error(await response.text() || "Unable to reject article");
      const updatedArticle = await response.json();
      setPendingArticles((previous) => previous.filter((article) => article.id !== updatedArticle.id));
      setSelectedArticle(updatedArticle);
      setRejectOpen(false);
      setActionMessage("Article rejected successfully!");
    } catch (err) { setActionError(err.message); }
    finally { setProcessing(false); }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="editor-dashboard">
      <aside className="editor-sidebar">
        <h2>InkFlow</h2>
        <p>Editor Panel</p>

        <button className={activeTab === "Dashboard" ? "active" : ""} onClick={() => setActiveTab("Dashboard")}>
          Dashboard
        </button>

       <button
  onClick={() => {
    setActiveTab("Submitted Articles");
    fetchArticles();
    setSelectedArticle(null);
  }}
>
  Submitted Articles
</button>

<button
  onClick={() => {
    setActiveTab("Pending Review");
    fetchPendingArticles();
    setSelectedArticle(null);
  }}
>
  Pending Review
</button>

<button
  onClick={() => {
    setActiveTab("Revision Requested");
    fetchRevisionArticles();
    setSelectedArticle(null);
  }}
>
  Revision Requested
</button>

        <button
          className={activeTab === "Approved Articles" ? "active" : ""}
          onClick={() => {
            setActiveTab("Approved Articles");
            setSelectedArticle(null);
            fetchApprovedArticles();
          }}
        >
          Approved Articles
        </button>

        <button className={activeTab === "Rejected Articles" ? "active" : ""}
          onClick={() => { setActiveTab("Rejected Articles"); setSelectedArticle(null); fetchRejectedArticles(); }}>
          Rejected Articles
        </button>
        <button className="editor-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="editor-main">
        <h1>{activeTab}</h1>

        {activeTab === "Dashboard" && (
          <div className="editor-welcome">
            <h2>Welcome to your Editor Dashboard!</h2>
            <p>Manage submitted articles and editorial reviews here.</p>

            <h3>Total Articles: {articles.length}</h3>
          </div>
        )}

        {selectedArticle && ["Submitted Articles", "Pending Review", "Revision Requested", "Approved Articles", "Rejected Articles"].includes(activeTab) && (
      <div className="editor-article-details">
        <button onClick={() => setSelectedArticle(null)}>
          Back to Articles
        </button>

        <h2>{selectedArticle.title}</h2>

        <h4>{selectedArticle.subtitle}</h4>

        <p>
          <strong>Author:</strong>{" "}
          {selectedArticle.authorEmail || "Not available"}
        </p>

        <p>
          <strong>Status:</strong> {selectedArticle.status}
        </p>

        <hr />

        <div className="editor-article-content">
          {selectedArticle.content}
        </div>
        <RejectionDetails article={selectedArticle} />

        {(selectedArticle.status === "UNDER_REVIEW") && (
          <section className="editor-revision-section">
            <h3>Request Revision</h3>
            <p>Provide feedback explaining what the author needs to improve.</p>
            <label htmlFor="revision-feedback">Feedback</label>
            <textarea
              id="revision-feedback"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Enter your feedback for the author..."
              maxLength={5000}
              rows={6}
            />
            <p className="editor-character-count">{feedback.length}/5000 characters</p>
            {actionError && <p className="editor-error" role="alert">{actionError}</p>}
            <button type="button" onClick={handleRequestRevision} disabled={processing}>
              {processing ? "Sending..." : "Request Revision"}
            </button>
          </section>
        )}
        {actionMessage && <p className="editor-success" role="status">{actionMessage}</p>}
      {selectedArticle.status === "UNDER_REVIEW" && (
  <div className="editor-review-actions">
    <button
      type="button"
      onClick={handleApproveArticle}
      disabled={processing}
    >
      {processing ? "Processing..." : "Approve Article"}
    </button>

    <button
      type="button"
      onClick={() => { setActionError(""); setRejectOpen(true); }}
      disabled={processing}
    >
      {processing ? "Processing..." : "Reject Article"}
    </button>
  </div>
)}
      </div>
        )}

        {activeTab === "Submitted Articles" && !selectedArticle && (
          <div>
      <>
        <h2>Submitted Articles</h2>

        {loading && <p>Loading articles...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && articles.length === 0 && (
          <p>No articles available for review.</p>
        )}

        {!loading && articles.map((article) => (
          <div className="editor-article-card" key={article.id}>
            <h3>{article.title}</h3>

            <p>{article.subtitle}</p>

            <p>
              <strong>Author:</strong> {article.authorEmail}
            </p>

            <p>
              <strong>Status:</strong> {article.status}
            </p>

            <p>
              <strong>Submitted:</strong>{" "}
              {article.submittedAt
                ? new Date(article.submittedAt).toLocaleString()
                : "Not available"}
            </p>
            <button
  type="button"
  onClick={() => handleStartReview(article.id)}
  disabled={processing}
>
  {processing ? "Starting..." : "Start Review"}
</button>
            <button onClick={() => handleViewArticle(article.id)}>
              View Article
            </button>
          </div>
        ))}
      </>
  </div>
)}
{activeTab === "Pending Review" && !selectedArticle && (
  <div>
    <h2>Pending Review</h2>

    {error && <p className="editor-error">{error}</p>}

    {error ? null : pendingArticles.length === 0 ? (
      <p>No articles are currently under review.</p>
    ) : (
      pendingArticles.map((article) => (
        <div className="editor-article-card" key={article.id}>
          <h3>{article.title}</h3>
          <p>{article.subtitle}</p>
          <p><strong>Author:</strong> {article.authorEmail}</p>
          <p><strong>Status:</strong> {article.status}</p>

          <button onClick={() => handleViewArticle(article.id)}>
            View Article
          </button>
        </div>
      ))
    )}
  </div>
)}
{activeTab === "Revision Requested" && !selectedArticle && (
  <div>
    <h2>Articles Sent for Revision</h2>

    {error && <p className="editor-error">{error}</p>}

    {error ? null : revisionArticles.length === 0 ? (
      <p>No articles have been sent for revision.</p>
    ) : (
      revisionArticles.map((article) => (
        <div className="editor-article-card" key={article.id}>
          <h3>{article.title}</h3>

          <p>{article.subtitle}</p>

          <p>
            <strong>Author:</strong> {article.authorEmail}
          </p>

          <p>
            <strong>Status:</strong> {article.status}
          </p>

          <p>
            <strong>Feedback sent:</strong>
          </p>

          <p>{article.revisionFeedback || "No feedback available"}</p>

          <button onClick={() => handleViewArticle(article.id)}>
            View Article
          </button>
        </div>
      ))
    )}
  </div>
)}
{activeTab === "Approved Articles" && !selectedArticle && (
  <div>
    <h2>Approved Articles</h2>

    {error && <p className="editor-error">{error}</p>}

    {error ? null : approvedArticles.length === 0 ? (
      <p>No articles have been approved yet.</p>
    ) : (
      approvedArticles.map((article) => (
        <div className="editor-article-card" key={article.id}>
          <h3>{article.title}</h3>

          <p>{article.subtitle}</p>

          <p>
            <strong>Author:</strong> {article.authorEmail}
          </p>

          <p>
            <strong>Status:</strong> {article.status}
          </p>

          <button onClick={() => handleViewArticle(article.id)}>
            View Article
          </button>
        </div>
      ))
    )}
  </div>
)}

        {activeTab === "Rejected Articles" && !selectedArticle && (
          <section>
            {error && <p className="editor-error" role="alert">{error}</p>}
            {!error && rejectedArticles.length === 0 && <p>No rejected articles.</p>}
            {!error && rejectedArticles.map((article) => (
              <article className="editor-article-card" key={article.id}>
                <h2>{article.title}</h2>
                <p>Author: {article.authorEmail}</p>
                <RejectionDetails article={article} />
                <button onClick={() => handleViewArticle(article.id)}>View Article</button>
              </article>
            ))}
          </section>
        )}
        {rejectOpen && <RejectionDialog busy={processing} error={actionError}
          onClose={() => setRejectOpen(false)} onSubmit={handleRejectArticle} />}
      </main>
    </div>
  );
}

export default EditorDashboard;