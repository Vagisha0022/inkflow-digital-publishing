import RejectionDialog, { RejectionDetails } from "../components/RejectionDialog";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/PublisherDashboard.css";
import API_BASE_URL from "../config";
const API = `${API_BASE_URL}/api/publisher`;
const tabs = ["Dashboard", "Approved Articles", "Scheduled Articles", "Published Articles", "Rejected Articles", "My Profile"];
const formatDate = (value) => value ? new Date(value).toLocaleString() : "Not available";
const utcDate = (value) => value && new Date(/[zZ]|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`);
const formatPublicationDate = (value) => value ? utcDate(value).toLocaleString() : "Not available";
const statusLabel = (status) => status === "APPROVED" ? "Approved by Editors" : status?.replaceAll("_", " ");
const localInput = (value) => {
  if (!value) return "";
  const date = utcDate(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

async function request(path, options = {}) {
  const response = await fetch(path === "/profile" ? `${API_BASE_URL}/api/auth/profile` : API + path, {
    ...options,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...options.headers,
    },
  });
  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try { message = JSON.parse(text).message || text; } catch { /* Plain text response */ }
    throw new Error(message || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

function ActionDialog({ action, onClose, onConfirm, busy, error }) {
  const dialog = useRef(null);
  const initialDateTime = localInput(action.article.scheduledAt);
  const [date, setDate] = useState(initialDateTime.slice(0, 10));
  const [time, setTime] = useState(initialDateTime.slice(11, 16));
  const [validation, setValidation] = useState("");
  const scheduling = action.type === "schedule";
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  function submit(event) {
    event.preventDefault();
    const dateTime = date && time ? `${date}T${time}` : "";
    if (scheduling && (!dateTime || !Number.isFinite(new Date(dateTime).getTime()) || new Date(dateTime) <= new Date())) {
      setValidation("Choose a publication date and time in the future.");
      return;
    }
    setValidation("");
    onConfirm(scheduling ? new Date(dateTime).toISOString() : dateTime);
  }
  return (
    <dialog ref={dialog} className="publisher-dialog" onCancel={(event) => {
      event.preventDefault();
      if (!busy) onClose();
    }}>
      <form onSubmit={submit}>
        <h2>{scheduling ? (action.article.status === "SCHEDULED" ? "Reschedule Publication" : "Schedule Publication") : "Publish Article"}</h2>
        <p className="publisher-dialog-title">{action.article.title}</p>
        {scheduling ? (
          <>
            <p>Choose when this article should be published.</p>
            <div className="publisher-schedule-fields">
              <label>Publication date
                <input type="date" required value={date}
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)}
                  onChange={(event) => { setDate(event.target.value); setValidation(""); }} />
              </label>
              <label>Publication time
                <input type="time" required value={time}
                  onChange={(event) => { setTime(event.target.value); setValidation(""); }} />
              </label>
            </div>
          </>
        ) : <p>This article will become available to readers immediately.</p>}
        {(validation || error) && <p className="publisher-error" role="alert">{validation || error}</p>}
        <div className="publisher-actions">
          <button type="button" className="publisher-secondary" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="submit" disabled={busy}>{busy ? "Saving..." : scheduling ? "Confirm Schedule" : "Publish Now"}</button>
        </div>
      </form>
    </dialog>
  );
}

function PublisherDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Dashboard");
  const [lists, setLists] = useState({ approved: [], scheduled: [], published: [], rejected: [] });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState(null);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const loadSequence = useRef(0);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function load(silent = false) {
    const sequence = ++loadSequence.current;
    if (!silent) setLoading(true);
    setError("");
    try {
      const [approved, scheduled, published, rejected, account] = await Promise.all([
        request("/articles"), request("/scheduled"), request("/published"), request("/rejected"), request("/profile"),
      ]);
      const nextLists = { approved, scheduled, published, rejected };
      if (sequence !== loadSequence.current) return null;
      setLists(nextLists);
      setProfile(account);
      return nextLists;
    } catch (err) {
      if (sequence === loadSequence.current) setError(err.message);
      return null;
    } finally {
      if (sequence === loadSequence.current) setLoading(false);
    }
  }
  useEffect(() => {
    load();
    const interval = window.setInterval(() => {
      if (!document.hidden) load(true);
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);
  function changeTab(next) {
    setTab(next);
    setSelected(null);
    setNotice("");
    setError("");
    load();
  }
  async function viewArticle(article) {
    setDetailLoading(true);
    setError("");
    try { setSelected(await request(`/articles/${article.id}`)); }
    catch (err) { setError(err.message); }
    finally { setDetailLoading(false); }
  }
  async function confirmAction(dateTime) {
    setBusy(true);
    setActionError("");
    try {
      const path = `/articles/${action.article.id}`;
      if (action.type === "reject") {
        await request(`${path}/reject`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: dateTime }),
        });
      } else if (action.type === "schedule") {
        const updated = await request(`${path}/schedule?scheduledAt=${encodeURIComponent(dateTime)}`, { method: "POST" });
        if (!updated || !["SCHEDULED", "PUBLISHED"].includes(updated.status)) {
          throw new Error("The server did not confirm the schedule. Refresh the article list before retrying.");
        }
        setAction(null);
        setSelected(null);
        setTab(updated.status === "SCHEDULED" ? "Scheduled Articles" : "Published Articles");
        const refreshed = await load();
        const destination = updated.status === "SCHEDULED" ? refreshed?.scheduled : refreshed?.published;
        if (destination && !destination.some((article) => article.id === updated.id)) {
          setError("The schedule was accepted, but the article could not be found in the refreshed list. Please refresh.");
        } else if (destination) {
          setNotice(updated.status === "SCHEDULED" ? "Publication schedule saved." : "Article published successfully.");
        }
        return;
      } else {
        await request(`${path}/publish`, { method: "POST" });
      }
      setNotice(action.type === "reject" ? "Article rejected successfully." : action.type === "schedule" ? "Publication schedule saved." : "Article published successfully.");
      setAction(null);
      setSelected(null);
      await load();
    } catch (err) { setActionError(err.message); }
    finally { setBusy(false); }
  }
  function openAction(type, article) {
    setActionError("");
    setAction({ type, article });
  }
  const currentList = {
    "Approved Articles": lists.approved,
    "Scheduled Articles": lists.scheduled,
    "Published Articles": lists.published,
    "Rejected Articles": lists.rejected,
  }[tab] ?? [];
  function articleCard(article) {
    return (
      <article className="publisher-card" key={article.id}>
        <span className="publisher-badge">{statusLabel(article.status)}</span>
        <h3>{article.title}</h3>
        {article.subtitle && <p>{article.subtitle}</p>}
        <p><strong>Author</strong> {article.authorEmail}</p>
        {article.status === "APPROVED" && <p>Created {formatDate(article.createdAt)}</p>}
        {article.status === "SCHEDULED" && <p>Scheduled {formatPublicationDate(article.scheduledAt)}</p>}
        {article.status === "PUBLISHED" && <p>Published {formatPublicationDate(article.publishedAt)}</p>}
        <RejectionDetails article={article} />
        <button onClick={() => viewArticle(article)} disabled={detailLoading}>View Article</button>
        {article.status === "SCHEDULED" && <div className="publisher-actions">
          <button onClick={() => openAction("publish", article)}>Publish Now</button>
          <button className="publisher-secondary" onClick={() => openAction("schedule", article)}>Reschedule</button>
        </div>}
      </article>
    );
  }
  return (
    <div className="publisher-dashboard">
      <aside className="publisher-sidebar">
        <div className="publisher-brand"><span>I</span> InkFlow</div>
        <p>Publisher workspace</p>
        <nav aria-label="Publisher navigation">
          {tabs.map((item) => <button key={item} className={tab === item ? "active" : ""}
            onClick={() => changeTab(item)}>{item}</button>)}
        </nav>
        <button className="publisher-logout" onClick={() => navigate("/")}>Back to Login</button>
      </aside>
      <main className="publisher-main">
        <header><p className="publisher-eyebrow">Publisher workspace</p><h1>{selected ? "Article Details" : tab}</h1></header>
        {notice && <div className="publisher-notice" role="status">
          <span>{notice}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice("")}>×</button>
        </div>}
        {error && <div className="publisher-error" role="alert">{error} <button onClick={() => load()}>Retry</button></div>}
        {loading ? <p role="status">Loading publisher data...</p> : !error && (
          selected ? (
            <article className="publisher-detail">
              <button className="publisher-secondary" onClick={() => setSelected(null)}>← Back to Articles</button>
              <span className="publisher-badge">{statusLabel(selected.status)}</span>
              <h2>{selected.title}</h2>
              {selected.subtitle && <p className="publisher-subtitle">{selected.subtitle}</p>}
              <p>Author: {selected.authorEmail}</p>
              <div className="publisher-content">{selected.content}</div>
              <RejectionDetails article={selected} />
              {["APPROVED", "SCHEDULED"].includes(selected.status) && <div className="publisher-actions">
                <button onClick={() => openAction("publish", selected)}>Publish Now</button>
                <button className="publisher-secondary" onClick={() => openAction("schedule", selected)}>
                  {selected.status === "SCHEDULED" ? "Reschedule" : "Schedule Publication"}
                </button>
                {selected.status === "APPROVED" && <button className="publisher-secondary"
                  onClick={() => openAction("reject", selected)}>Reject Article</button>}
              </div>}
            </article>
          ) : tab === "Dashboard" ? (
            <>
              <section className="publisher-stats" aria-label="Article status summary">
                {[
                  ["Approved by Editors", lists.approved.length],
                  ["Scheduled Articles", lists.scheduled.length],
                  ["Published Articles", lists.published.length],
                ].map(([label, count]) => (
                  <div className="publisher-stat" key={label}>
                    <span>{label}</span><strong>{count}</strong>
                  </div>
                ))}
              </section>
            </>
          ) : tab === "My Profile" ? (
            <section className="publisher-detail">
              <h2>{profile?.fullName}</h2>
              <p>Email: {profile?.email}</p>
            </section>
          ) : (
            <section className="publisher-section">
              {currentList.length ? <div className="publisher-grid">{currentList.map(articleCard)}</div>
                : <p className="publisher-empty">No {tab.toLowerCase()} to show.</p>}
            </section>
          )
        )}
        {action?.type === "reject" && <RejectionDialog busy={busy} error={actionError}
          onClose={() => setAction(null)} onSubmit={confirmAction} />}
        {action && action.type !== "reject" && <ActionDialog key={action.type + action.article.id} action={action} busy={busy}
          error={actionError} onClose={() => setAction(null)} onConfirm={confirmAction} />}
      </main>
    </div>
  );
}

export default PublisherDashboard;
