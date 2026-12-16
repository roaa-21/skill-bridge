import StatusPill from "../../components/StatusPill.jsx";
import { mockApplications } from "../../data/mockOpportunities.js";

export default function StudentApplications() {
  // TODO: GET /api/applications/my/
  return (
    <>
      <h1>My Applications</h1>
      <div className="card">
        {mockApplications.map((a) => (
          <div className="list-row" key={a.id}>
            <div><b>{a.title}</b><div className="muted">{a.company} · {a.date}</div></div>
            <StatusPill status={a.status} />
          </div>
        ))}
      </div>
    </>
  );
}
