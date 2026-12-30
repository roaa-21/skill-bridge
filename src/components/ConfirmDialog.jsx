import { useEffect, useRef } from "react";

// Reusable: asks before an action that cannot be undone.
export default function ConfirmDialog({ title, text, confirmLabel, busy, error, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="card dialog"
      aria-labelledby="confirm-title"
      onCancel={(e) => { // the Escape key
        e.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <div className="stack">
        <h2 id="confirm-title">{title}</h2>
        <div className="muted">{text}</div>
        {error && <div className="err" role="alert">{error}</div>}
        <div className="actions dialog-actions">
          <button className="btn-o" disabled={busy} onClick={onCancel}>Cancel</button>
          <button className="btn" disabled={busy} onClick={onConfirm}>{busy ? "Please wait…" : confirmLabel}</button>
        </div>
      </div>
    </dialog>
  );
}
