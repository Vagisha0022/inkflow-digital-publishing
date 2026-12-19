import { useEffect, useRef, useState } from "react";
import "./RejectionDialog.css";

export function RejectionDetails({ article }) {
  if (article.status !== "REJECTED") return null;
  const stage = article.rejectionStage === "EDITOR" ? "Editor"
    : article.rejectionStage === "PUBLISHER" ? "Publisher" : "Not recorded";
  return (
    <section className="rejection-details">
      <h3>Rejection details</h3>
      <p><strong>Rejected by</strong> {stage}</p>
      {article.rejectedByEmail && <p><strong>Reviewer</strong> {article.rejectedByEmail}</p>}
      {article.rejectedAt && <p><strong>Date</strong> {new Date(article.rejectedAt).toLocaleString()}</p>}
      <p><strong>Reason</strong> {article.rejectionReason || "No reason was recorded."}</p>
    </section>
  );
}

export default function RejectionDialog({ onClose, onSubmit, busy, error }) {
  const ref = useRef(null);
  const [reason, setReason] = useState("");
  const [validation, setValidation] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function submit(event) {
    event.preventDefault();
    if (!reason.trim()) {
      setValidation("Enter a rejection reason.");
      return;
    }
    onSubmit(reason.trim());
  }
  return (
    <dialog ref={ref} className="rejection-dialog" onCancel={(event) => {
      event.preventDefault();
      if (!busy) onClose();
    }}>
      <form onSubmit={submit}>
        <h2>Reject Article</h2>
        <p>This decision is final. The reason will be visible to the author and editor.</p>
        <label htmlFor="rejection-reason">Rejection reason</label>
        <textarea id="rejection-reason" required maxLength={5000} rows={5} value={reason}
          onChange={(event) => { setReason(event.target.value); setValidation(""); }} />
        <small>{reason.length}/5000 characters</small>
        {(validation || error) && <p className="rejection-error" role="alert">{validation || error}</p>}
        <div className="rejection-actions">
          <button type="button" className="rejection-cancel" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" disabled={busy}>{busy ? "Submitting..." : "Submit Rejection"}</button>
        </div>
      </form>
    </dialog>
  );
}
