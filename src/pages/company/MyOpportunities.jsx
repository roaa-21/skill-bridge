import { Link } from "react-router-dom";
import { getMyOpportunities } from "../../api/opportunities.js";
import PageState from "../../components/PageState.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function MyOpportunities() {
  const { data, loading, error, reload } = useFetch(getMyOpportunities);
  return (
    <>
      <h1>My Opportunities</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && (
        <div className="card">
          {data.length === 0 && <div className="muted">You have not added any opportunities yet.</div>}
          {data.map((o) => (
            <div className="list-row" key={o.id}>
              <div>
                <b>{o.title}</b>
                <div className="muted">{o.duration} · Apply by {o.deadline}</div>
              </div>
              <div className="actions">
                {o.status === "closed" && <StatusPill status="closed" />}
                <Link className="btn-o" to={`/company/opportunities/${o.id}/edit`}>Edit</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
