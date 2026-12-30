import { getMyApplications } from "../../api/applications.js";
import PageState from "../../components/PageState.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function StudentApplications() {
  const { data, loading, error, reload } = useFetch(getMyApplications);
  return (
    <>
      <h1>My Applications</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && (
        <div className="card">
          {data.length === 0 && <div className="muted">You have not applied to any opportunity yet.</div>}
          {data.map((a) => (
            <div className="list-row" key={a.id}>
              <div>
                <b>{a.opportunity.title}</b>
                {/* Old applications can have no date. */}
                <div className="muted">{[a.opportunity.company, a.date].filter(Boolean).join(" · ")}</div>
              </div>
              <StatusPill status={a.status} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
