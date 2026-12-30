import { useState } from "react";
import { getPreferences, updatePreferences } from "../../api/preferences.js";
import PageState from "../../components/PageState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { usePreferences } from "../../context/PreferencesContext.jsx";
import useFetch from "../../hooks/useFetch.js";
import { errorMessage } from "../../utils/apiError.js";

function PreferencesForm({ initial }) {
  const { user } = useAuth();
  const { applyPreferences } = usePreferences();
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failure, setFailure] = useState("");

  const change = (name, value) => {
    setValues({ ...values, [name]: value });
    setSaved(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFailure("");
    try {
      applyPreferences(await updatePreferences(values));
      setSaved(true);
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <label className="fld">Theme
        <select value={values.theme} onChange={(e) => change("theme", e.target.value)}>
          <option value="system">Same as my device</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      {/* Admins receive no notifications, and only students have a skill match. */}
      {user.role !== "admin" && (
        <label className="check">
          <input
            type="checkbox"
            checked={values.notificationsEnabled}
            onChange={(e) => change("notificationsEnabled", e.target.checked)}
          />
          <span>
            <b>Notification alerts</b>
            <span className="muted">Show the number of unread notifications in the menu, and allow email alerts. The Notifications page always stays available.</span>
          </span>
        </label>
      )}
      {user.role === "student" && (
        <label className="fld">Default order of opportunities
          <select value={values.defaultSort} onChange={(e) => change("defaultSort", e.target.value)}>
            <option value="latest">Latest</option>
            <option value="match">Best match</option>
          </select>
        </label>
      )}
      <button className="btn" disabled={saving}>{saving ? "Saving…" : "Save preferences"}</button>
      {saved && <div className="ok-msg" role="status">Preferences saved.</div>}
      {failure && <div className="err" role="alert">{failure}</div>}
    </form>
  );
}

export default function Preferences() {
  const { data, loading, error, reload } = useFetch(getPreferences);
  return (
    <>
      <h1>Preferences</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && <PreferencesForm initial={data} />}
    </>
  );
}
