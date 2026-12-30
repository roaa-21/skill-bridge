import { useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { errorMessage } from "../utils/apiError.js";

// ask({ title, text, confirmLabel, action }) opens the dialog; `action` runs after "yes".
// The dialog stays open with the message when the action fails.
export default function useConfirm() {
  const [request, setRequest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const ask = (next) => {
    setError("");
    setRequest(next);
  };

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      await request.action();
      setRequest(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const dialog = request && (
    <ConfirmDialog
      title={request.title}
      text={request.text}
      confirmLabel={request.confirmLabel}
      busy={busy}
      error={error}
      onConfirm={confirm}
      onCancel={() => setRequest(null)}
    />
  );
  return { ask, dialog };
}
