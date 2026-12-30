import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { getNotifications, markNotificationRead } from "../../api/dashboard.js";
import PageState from "../../components/PageState.jsx";
import useFetch from "../../hooks/useFetch.js";
import { errorMessage } from "../../utils/apiError.js";

export default function Notifications() {
  const { data, loading, error, reload, setData } = useFetch(getNotifications);
  const { refreshUnread } = useOutletContext();
  const [busyId, setBusyId] = useState(null);
  const [failure, setFailure] = useState("");

  const markRead = async (id) => {
    setBusyId(id);
    setFailure("");
    try {
      const updated = await markNotificationRead(id);
      setData((list) => list.map((n) => (n.id === id ? updated : n)));
      refreshUnread();
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <h1>Notifications</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {failure && <div className="err" role="alert">{failure}</div>}
      {data && (
        <div className="card">
          {data.length === 0 && <div className="muted">You have no notifications yet.</div>}
          {data.map((n) => (
            <div className="list-row" key={n.id}>
              <div>
                {n.read ? n.message : <b>{n.message}</b>}
                <div className="muted">{new Date(n.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</div>
              </div>
              {!n.read && (
                <button className="btn-o" disabled={busyId !== null} onClick={() => markRead(n.id)}>Mark as read</button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
