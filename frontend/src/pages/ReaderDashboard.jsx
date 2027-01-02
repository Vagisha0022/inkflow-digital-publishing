
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ReaderDashboard.css";
import API_BASE_URL from "../config";
const API_URL = `${API_BASE_URL}/api/reader`;

function ReaderDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Home");
  const [articles, setArticles] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);
  const [likedArticleList, setLikedArticleList] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [comments, setComments] = useState([]);
const [commentText, setCommentText] = useState("");
const [commentLoading, setCommentLoading] = useState(false);
const [commentBusy, setCommentBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [likedLoading, setLikedLoading] = useState(false);
  const [likedError, setLikedError] = useState("");
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [notice, setNotice] = useState("");

  // Like functionality
  const [likeCounts, setLikeCounts] = useState({});
  const [likedArticles, setLikedArticles] = useState({});
  const [likeBusy, setLikeBusy] = useState({});

  const userEmail = profile?.email || localStorage.getItem("email") || "Reader";
  const readerName = profile?.fullName || "Reader";
  const initials = readerName === "Reader" ? "R" : readerName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

  const readerRequest = async (path, options = {}, baseUrl = API_URL) => {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      throw new Error("Please log in again; no access token was found.");
    }

    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${currentToken}`,
      },
    });

    const body = await response.text();
    let payload = body;

    try {
      payload = body ? JSON.parse(body) : null;
    } catch {
      // Response may be plain text.
    }

    if (!response.ok) {
      const message =
        payload && typeof payload === "object"
          ? payload.message || payload.error
          : payload;

      throw new Error(message || `Request failed (${response.status}).`);
    }

    return payload;
  };

  useEffect(() => {
    if (activeTab === "Explore Articles") {
      fetchArticles();
    }


    if (activeTab === "Bookmarks") {
      fetchBookmarks();
    }

    if (activeTab === "Liked Articles") {
      fetchLikedArticles();
    }
  }, [activeTab]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setProfileLoading(true);
    setProfileError("");

    try {
      const data = await readerRequest("/profile", {}, API_URL.replace(/\/reader$/, "/auth"));
      setProfile(data);
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  const fetchArticles = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await readerRequest("/articles");
      setArticles(data);
      // Fetch like counts for all articles.
      const counts = {};

      await Promise.all(
        data.map(async (article) => {
          try {
            counts[article.id] = await readerRequest(
              `/articles/${article.id}/likes`
            );
          } catch {
            counts[article.id] = 0;
          }
        })
      );

      setLikeCounts(counts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const fetchComments = async (articleId) => {
  try {
    const data = await readerRequest(`/articles/${articleId}/comments`);
    setComments(data);
  } catch (err) {
    setError(err.message);
  }
};
const addComment = async () => {
  if (!commentText.trim()) {
    setError("Please enter a comment.");
    return;
  }

  setCommentBusy(true);
  setError("");

  try {
    await readerRequest(`/articles/${selectedArticle.id}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: commentText.trim(),
      }),
    });

    setCommentText("");
    await fetchComments(selectedArticle.id);
    setNotice("");
  } catch (err) {
    setError(err.message);
  } finally {
    setCommentBusy(false);
  }
};
const deleteComment = async (commentId) => {
  setCommentBusy(true);
  setError("");

  try {
    await readerRequest(`/articles/comments/${commentId}`, {
      method: "DELETE",
    });

    await fetchComments(selectedArticle.id);
    setNotice("Comment deleted successfully.");
  } catch (err) {
    setError(err.message);
  } finally {
    setCommentBusy(false);
  }
};

const searchArticles = async () => {
  if (!searchKeyword.trim()) {
    await fetchArticles();
    return;
  }

  setSearchLoading(true);
  setError("");

  try {
    const data = await readerRequest(
      `/search?keyword=${encodeURIComponent(searchKeyword.trim())}`
    );

    setArticles(data);

    // Fetch like counts for the search results.
    const counts = {};

    await Promise.all(
      data.map(async (article) => {
        try {
          counts[article.id] = await readerRequest(
            `/articles/${article.id}/likes`
          );
        } catch {
          counts[article.id] = 0;
        }
      })
    );

    setLikeCounts((previous) => ({
      ...previous,
      ...counts,
    }));
  } catch (err) {
    setError(err.message);
  } finally {
    setSearchLoading(false);
  }
};


  const fetchLikedArticles = async () => {
    setLikedLoading(true);
    setLikedError("");

    try {
      const data = await readerRequest("/liked-articles");

      setLikedArticleList(data);

      // Mark all articles returned by the backend as liked.
      const likedStatus = {};

      data.forEach((article) => {
        likedStatus[article.id] = true;
      });

      setLikedArticles((previous) => ({
        ...previous,
        ...likedStatus,
      }));
    } catch (err) {
      setLikedError(err.message);
    } finally {
      setLikedLoading(false);
    }
  };

  const fetchBookmarks = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await readerRequest("/bookmarks");
      setBookmarks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchArticle = async (articleId) => {
    setLoading(true);
    setError("");
    setSelectedArticle(null);

    try {
      const data = await readerRequest(`/articles/${articleId}`);
      setSelectedArticle(data);
      await fetchComments(articleId);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addBookmark = async (articleId) => {
    setError("");

    try {
      await readerRequest(`/articles/${articleId}/bookmark`, {
        method: "POST",
      });

      setNotice("Article added to bookmarks.");

      if (activeTab === "Bookmarks") {
        await fetchBookmarks();
      }

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const removeBookmark = async (articleId) => {
    setError("");

    try {
      await readerRequest(`/articles/${articleId}/bookmark`, {
        method: "DELETE",
      });

      setNotice("Bookmark removed.");
      await fetchBookmarks();

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const confirmBookmark = async () => {
    if (!dialog || bookmarkBusy) return;

    setBookmarkBusy(true);
    setError("");

    try {
      const succeeded =
        dialog.type === "add"
          ? await addBookmark(dialog.articleId)
          : await removeBookmark(dialog.articleId);

      if (succeeded) setDialog(null);
    } finally {
      setBookmarkBusy(false);
    }
  };

  // Like an article.
  const likeArticle = async (articleId) => {
    if (likeBusy[articleId]) return;

    setLikeBusy((previous) => ({
      ...previous,
      [articleId]: true,
    }));

    setError("");

    try {
      await readerRequest(`/articles/${articleId}/like`, {
        method: "POST",
      });

      setLikedArticles((previous) => ({
        ...previous,
        [articleId]: true,
      }));

      setLikeCounts((previous) => ({
        ...previous,
        [articleId]: (previous[articleId] || 0) + 1,
      }));

      setNotice("You liked this article.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLikeBusy((previous) => ({
        ...previous,
        [articleId]: false,
      }));
    }
  };

  // Unlike an article.
  const unlikeArticle = async (articleId) => {
    if (likeBusy[articleId]) return;

    setLikeBusy((previous) => ({
      ...previous,
      [articleId]: true,
    }));

    setError("");

    try {
      await readerRequest(`/articles/${articleId}/like`, {
        method: "DELETE",
      });

      setLikedArticles((previous) => ({
        ...previous,
        [articleId]: false,
      }));

      setLikeCounts((previous) => ({
        ...previous,
        [articleId]: Math.max(0, (previous[articleId] || 0) - 1),
      }));

      // Remove the article from the Liked Articles list.
      setLikedArticleList((previous) =>
        previous.filter((article) => article.id !== articleId)
      );

      setNotice("You removed your like.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLikeBusy((previous) => ({
        ...previous,
        [articleId]: false,
      }));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("email");
    localStorage.removeItem("role");

    navigate("/");
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSelectedArticle(null);
    setError("");
    setNotice("");
    setDialog(null);
  };

  return (
    <div className="reader-dashboard">
      <aside className="reader-sidebar">
        <div className="reader-brand">
          <span className="reader-brand-icon">I</span>
          <span>InkFlow</span>
        </div>

        <p className="sidebar-heading">MENU</p>

        <nav className="reader-nav">
          {[
            "Home",
            "Explore Articles",
            "Bookmarks",
            "Liked Articles",
            "My Profile",
          ].map((tab) => (
            <button
              key={tab}
              className={
                activeTab === tab ? "nav-item active" : "nav-item"
              }
              onClick={() => changeTab(tab)}
            >
              {tab === "Home" && "⌂"}
              {tab === "Explore Articles" && "⌕"}
              {tab === "Bookmarks" && "♧"}
              {tab === "Liked Articles" && "♡"}
              {tab === "My Profile" && "♙"}
              <span>{tab}</span>
            </button>
          ))}
        </nav>

        <button className="reader-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="reader-main">
        <header className="reader-header">
          <div>
            <p className="reader-header-label">READER SPACE</p>
            <h2>{selectedArticle ? "Reading Article" : activeTab}</h2>
          </div>

          <div className="reader-user">
            <div className="reader-avatar">
              {initials}
            </div>

            <div>
              <strong>{readerName}</strong>
              <p>{userEmail}</p>
            </div>
          </div>
        </header>

        {!selectedArticle && (
          <section className="reader-welcome">
            <div>
              <p className="welcome-tag">WELCOME TO INKFLOW</p>
              <h1>Every story opens a new world.</h1>
              <p>
                Discover ideas, explore perspectives and find
                stories that inspire you.
              </p>
              <button onClick={() => changeTab("Explore Articles")}>
                Explore Stories →
              </button>
            </div>
          </section>
        )}

        <section className="reader-content">
          {!selectedArticle && activeTab !== "My Profile" && (
            <div className="section-heading">
              <div>
                <p className="reader-header-label">YOUR READING SPACE</p>
                <h2>
                  {activeTab === "Home" ? "Your Library" : activeTab}
                </h2>
              </div>
            </div>
          )}

          {notice && (
            <p className="bookmark-message" role="status">
              {notice}
            </p>
          )}

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          {activeTab === "Home" && !selectedArticle && (
            <div className="reader-cards">
              <div className="reader-card">
                <span className="reader-card-icon">⌕</span>
                <h3>Explore Articles</h3>
                <p>
                  Discover interesting stories from different authors.
                </p>
                <button onClick={() => changeTab("Explore Articles")}>
                  Explore →
                </button>
              </div>

              <div className="reader-card">
                <span className="reader-card-icon">♧</span>
                <h3>Bookmarks</h3>
                <p>
                  Find the stories you saved for later reading.
                </p>
                <button onClick={() => changeTab("Bookmarks")}>
                  View Bookmarks →
                </button>
              </div>

              <div className="reader-card">
                <span className="reader-card-icon">♡</span>
                <h3>Liked Articles</h3>
                <p>
                  Revisit the articles you enjoyed reading.
                </p>
                <button onClick={() => changeTab("Liked Articles")}>
                  View Likes →
                </button>
              </div>
            </div>
          )}

          {activeTab === "Explore Articles" && !selectedArticle && (
            <>

              <form
                className="article-search"
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!searchLoading) searchArticles();
                }}
              >
                <label htmlFor="article-search-input">Search articles</label>
                <div className="article-search-controls">
                  <div className="article-search-field">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <circle cx="10.5" cy="10.5" r="6.5" />
                      <path d="m16 16 4.5 4.5" />
                    </svg>
                    <input
                      id="article-search-input"
                      type="search"
                      placeholder="Search by title or keyword"
                      value={searchKeyword}
                      onChange={(event) => setSearchKeyword(event.target.value)}
                    />
                  </div>
                  <button className="article-search-submit" type="submit" disabled={searchLoading}>
                    {searchLoading ? "Searching..." : "Search"}
                  </button>
                  <button
                    className="article-search-clear"
                    type="button"
                    disabled={searchLoading || !searchKeyword}
                    onClick={() => {
                      setSearchKeyword("");
                      fetchArticles();
                    }}
                  >
                    Clear
                  </button>
                </div>
              </form>

              {loading && <p>Loading articles...</p>}

              {!loading && !error && articles.length === 0 && (
                <p>No published articles available yet.</p>
              )}

              <div className="reader-cards">
                {!loading &&
                  articles.map((article) => (
                    <div className="reader-card" key={article.id}>
                      <h3>{article.title}</h3>
                      <p>
                        {article.subtitle ||
                          "Discover this story on InkFlow."}
                      </p>
                      <p>By: {article.authorEmail}</p>

                      <p className="like-count">
                        ♥ {likeCounts[article.id] ?? 0} Likes
                      </p>

                      <div className="article-actions">
                        <button onClick={() => fetchArticle(article.id)}>
                          Read Article →
                        </button>

                        <button
                          onClick={() =>
                            setDialog({
                              type: "add",
                              articleId: article.id,
                            })
                          }
                        >
                          ♧ Bookmark Article
                        </button>

                        <button
                          className={
                            likedArticles[article.id]
                              ? "liked-button"
                              : "like-button"
                          }
                          disabled={likeBusy[article.id]}
                          onClick={() =>
                            likedArticles[article.id]
                              ? unlikeArticle(article.id)
                              : likeArticle(article.id)
                          }
                        >
                          {likeBusy[article.id]
                            ? "Please wait..."
                            : likedArticles[article.id]
                              ? "♥ Unlike"
                              : "♡ Like"}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}

          {activeTab === "Bookmarks" && !selectedArticle && (
            <>
              {loading && <p>Loading bookmarks...</p>}

              {!loading && !error && bookmarks.length === 0 && (
                <div className="reader-placeholder">
                  <h3>No Bookmarks Yet</h3>
                  <p>
                    Explore articles and bookmark your favourite stories.
                  </p>

                  <button
                    className="explore-empty-button"
                    onClick={() => changeTab("Explore Articles")}
                  >
                    Explore Articles →
                  </button>
                </div>
              )}

              <div className="reader-cards">
                {!loading &&
                  bookmarks.map((bookmark) => (
                    <div
                      className="reader-card"
                      key={bookmark.articleId}
                    >
                      <h3>{bookmark.title}</h3>
                      <p>{bookmark.subtitle}</p>
                      <p>By: {bookmark.authorEmail}</p>

                      <div className="article-actions">
                        <button
                          onClick={() =>
                            fetchArticle(bookmark.articleId)
                          }
                        >
                          Read Article →
                        </button>

                        <button
                          onClick={() =>
                            setDialog({
                              type: "remove",
                              articleId: bookmark.articleId,
                            })
                          }
                        >
                          Remove Bookmark
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}

          {/* Liked Articles */}
          {activeTab === "Liked Articles" && !selectedArticle && (
            <>
              {likedLoading && <p>Loading liked articles...</p>}
              {likedError && <p className="error-message" role="alert">{likedError}</p>}

              {!likedLoading &&
                !likedError &&
                likedArticleList.length === 0 && (
                  <div className="reader-placeholder">
                    <h3>No Liked Articles Yet</h3>
                    <p>
                      Articles you like will appear here. Explore stories
                      and tap the Like button to save them to this list.
                    </p>

                    <button
                      className="explore-empty-button"
                      onClick={() => changeTab("Explore Articles")}
                    >
                      Explore Articles →
                    </button>
                  </div>
                )}

              <div className="reader-cards">
                {!likedLoading &&
                  likedArticleList.map((article) => (
                    <div className="reader-card" key={article.id}>
                      <h3>{article.title}</h3>

                      <p>
                        {article.subtitle ||
                          "Discover this story on InkFlow."}
                      </p>

                      <p>By: {article.authorEmail}</p>

                      <div className="article-actions">
                        <button
                          onClick={() => fetchArticle(article.id)}
                        >
                          Read Article →
                        </button>

                        <button
                          className="liked-button"
                          disabled={likeBusy[article.id]}
                          onClick={() => unlikeArticle(article.id)}
                        >
                          {likeBusy[article.id]
                            ? "Please wait..."
                            : "♥ Unlike"}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}

          {selectedArticle && (
            <div className="reader-placeholder article-detail">
              <button
                className="back-button"
                onClick={() => setSelectedArticle(null)}
              >
                ← Back to Articles
              </button>

              <h1>{selectedArticle.title}</h1>

              {selectedArticle.subtitle && (
                <h3>{selectedArticle.subtitle}</h3>
              )}

              <p>By: {selectedArticle.authorEmail}</p>

              <p>
                Published:{" "}
                {selectedArticle.publishedAt
                  ? new Date(
                      selectedArticle.publishedAt
                    ).toLocaleDateString()
                  : "Date unavailable"}
              </p>

              <hr />
              <div className="article-body">
                {selectedArticle.content}
              </div>
              <section className="comments-section" aria-labelledby="comments-heading">
                <div className="comments-heading">
                  <h2 id="comments-heading">Comments</h2>
                  <span className="comments-count">{comments.length}</span>
                </div>

                <form className="comment-composer" onSubmit={(event) => {
                  event.preventDefault();
                  if (!commentBusy) addComment();
                }}>
                  <label htmlFor="comment-input">Write a comment</label>
                  <textarea
                    id="comment-input"
                    placeholder="Share your thoughts on this article..."
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    rows="3"
                  />
                  <div className="comment-composer-actions">
                    <button type="submit" disabled={commentBusy || !commentText.trim()}>
                      {commentBusy ? "Please wait..." : "Post Comment"}
                    </button>
                  </div>
                </form>

                {comments.length === 0 ? (
                  <p className="comments-empty">No comments yet. Be the first to comment!</p>
                ) : (
                  <div className="comments-list">
                    {comments.map((comment) => (
                      <article className="comment-card" key={comment.id}>
                        <div className="comment-author">
                          <span className="comment-avatar" aria-hidden="true">
                            {(comment.userEmail || "?").charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <strong>{comment.userEmail}</strong>
                            {comment.createdAt && (
                              <time dateTime={comment.createdAt}>
                                {new Date(comment.createdAt).toLocaleString()}
                              </time>
                            )}
                          </div>
                        </div>
                        <p className="comment-content">{comment.content}</p>
                        {comment.userEmail === userEmail && (
                          <div className="comment-actions">
                            <button type="button" onClick={() => deleteComment(comment.id)} disabled={commentBusy}>
                              Delete
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          
{activeTab === "My Profile" && !selectedArticle && (
            <div className="reader-profile-card">
              {profileLoading && <p role="status">Loading profile...</p>}
              {profileError && (
                <div role="alert">
                  <p>{profileError}</p>
                  <button className="profile-retry" onClick={fetchProfile}>Retry</button>
                </div>
              )}
              {!profileLoading && !profileError && profile && (
                <>
                  <div className="profile-identity">
                    <div className="profile-avatar">{initials}</div>
                    <div>
                      <h2>{profile.fullName || "Reader"}</h2>
                      <p>{profile.email}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

        </section>

        {dialog && (
          <div
            className="dialog-overlay"
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget &&
                !bookmarkBusy
              ) {
                setDialog(null);
              }
            }}
          >
            <div
              className="bookmark-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="bookmark-dialog-title"
            >
              <button
                className="dialog-close"
                aria-label="Close dialog"
                disabled={bookmarkBusy}
                onClick={() => setDialog(null)}
              >
                ×
              </button>

              <h3 id="bookmark-dialog-title">
                {dialog.type === "add"
                  ? "Add Bookmark?"
                  : "Remove Bookmark?"}
              </h3>

              <p>
                {dialog.type === "add"
                  ? "Do you want to save this article to your bookmarks?"
                  : "Are you sure you want to remove this article from your bookmarks?"}
              </p>

              <div className="dialog-actions">
                <button
                  className="cancel-button"
                  disabled={bookmarkBusy}
                  onClick={() => setDialog(null)}
                >
                  Cancel
                </button>

                <button
                  className="confirm-button"
                  onClick={confirmBookmark}
                  disabled={bookmarkBusy}
                >
                  {bookmarkBusy ? "Saving..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ReaderDashboard;
