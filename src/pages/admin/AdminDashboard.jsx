import { useState } from "react";
import StatCard from "../../components/StatCard.jsx";

// TODO: replace with GET /api/dashboard/stats/ (use a chart library later)
const BARS = [["Pending", 140, "mid"], ["Accepted", 90, "good"], ["Rejected", 50, "bad"]];
const PENDING = ["Sample Company X", "Sample Company Y", "Sample Company Z"];

export default function AdminDashboard() {
  const [pending, setPending] = useState(PENDING);
  const remove = (name) => setPending(pending.filter((p) => p !== name));

  return (
    <>
      <h1>Admin dashboard</h1>
      <div className="grid-stats">
        <StatCard label="Students" value="320" />
        <StatCard label="Companies" value="45" />
        <StatCard label="Opportunities" value="120" />
        <StatCard label="Applications" value="860" />
      </div>
      <div className="grid-2">
        <section className="card">
          <h2>Applications by status</h2>
          <div className="bars">
            {BARS.map(([label, h, tone]) => (
              <div className="bar-col" key={label}>
                <div className={`bar-v ${tone}`} style={{ height: h }} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <h2>Companies awaiting approval</h2>
          {pending.length === 0 && <div className="muted">No pending companies.</div>}
          {pending.map((p) => (
            <div className="list-row" key={p}>
              <b>{p}</b>
              <div className="actions">
                <button className="b-ok" onClick={() => remove(p)}>Approve</button>
                <button className="b-no" onClick={() => remove(p)}>Reject</button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
