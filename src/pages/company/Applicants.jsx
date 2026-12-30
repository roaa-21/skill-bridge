import { useState } from "react";
import { getApplicants, updateApplicationStatus } from "../../api/applications.js";
import PageState from "../../components/PageState.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useFetch from "../../hooks/useFetch.js";
import { errorMessage } from "../../utils/apiError.js";

export default function Applicants() {
  const { data, loading, error, reload, setData } = useFetch(() => getApplicants());
  const [busyId, setBusyId] = useState(null);
  const [failure, setFailure] = useState("");

  const setStatus = async (id, status) => {
    setBusyId(id);
    setFailure("");
    try {
      const updated = await updateApplicationStatus(id, status);
      setData((list) => list.map((a) => (a.id === id ? updated : a)));
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <h1>Applicants</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {failure && <div className="err" role="alert">{failure}</div>}
      {data && (
        <div className="card">
          {data.length === 0 && <div className="muted">No one has applied yet.</div>}
          {data.map((a) => (
            <div className="list-row" key={a.id}>
              <div>
                <b>{a.student.name}</b>
                {/* Old applications can have no saved match. */}
                <div className="muted">{a.opportunity.title}{a.match != null && ` · ${a.match}% match`}</div>
              </div>
              {a.status === "pending" ? (
                <div className="actions">
                  <button className="b-ok" disabled={busyId !== null} onClick={() => setStatus(a.id, "accepted")}>Accept</button>
                  <button className="b-no" disabled={busyId !== null} onClick={() => setStatus(a.id, "rejected")}>Reject</button>
                </div>
              ) : <StatusPill status={a.status} />}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
