import { useState } from "react";
import StatusPill from "../../components/StatusPill.jsx";
import { mockApplicants } from "../../data/mockOpportunities.js";

export default function Applicants() {
  const [list, setList] = useState(mockApplicants);

  // TODO: PATCH /api/applications/:id/status/
  const setStatus = (id, status) => setList(list.map((a) => (a.id === id ? { ...a, status } : a)));

  return (
    <>
      <h1>Applicants</h1>
      <div className="card">
        {list.map((a) => (
          <div className="list-row" key={a.id}>
            <div><b>{a.name}</b><div className="muted">{a.opportunity} · {a.match}% match</div></div>
            {a.status === "pending" ? (
              <div className="actions">
                <button className="b-ok" onClick={() => setStatus(a.id, "accepted")}>Accept</button>
                <button className="b-no" onClick={() => setStatus(a.id, "rejected")}>Reject</button>
              </div>
            ) : <StatusPill status={a.status} />}
          </div>
        ))}
      </div>
    </>
  );
}
