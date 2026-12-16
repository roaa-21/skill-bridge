import { Link } from "react-router-dom";
import { mockOpportunities } from "../../data/mockOpportunities.js";

export default function MyOpportunities() {
  // TODO: GET /api/opportunities/mine/
  return (
    <>
      <h1>My Opportunities</h1>
      <div className="card">
        {mockOpportunities.map((o) => (
          <div className="list-row" key={o.id}>
            <div>
              <b>{o.title}</b>
              <div className="muted">{o.duration} · Apply by {o.deadline}</div>
            </div>
            <Link className="btn-o" to={`/company/opportunities/${o.id}/edit`}>Edit</Link>
          </div>
        ))}
      </div>
    </>
  );
}