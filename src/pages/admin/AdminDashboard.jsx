import { useState } from "react";
import { getPendingCompanies, getStats, updateCompanyStatus } from "../../api/dashboard.js";
import PageState from "../../components/PageState.jsx";
import StatCard from "../../components/StatCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import { errorMessage } from "../../utils/apiError.js";

const BARS = [["Pending", "pending", "mid"], ["Accepted", "accepted", "good"], ["Rejected", "rejected", "bad"]];
const BAR_HEIGHT = 140; // pixels, for the largest bar

export default function AdminDashboard() {
  const stats = useFetch(getStats);
  const pending = useFetch(getPendingCompanies);
  const [busyId, setBusyId] = useState(null);
  const [failure, setFailure] = useState("");

  const decide = async (id, status) => {
    setBusyId(id);
    setFailure("");
    try {
      await updateCompanyStatus(id, status);
      pending.setData((list) => list.filter((c) => c.id !== id));
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const byStatus = stats.data?.applicationsByStatus;
  const largest = byStatus ? Math.max(1, ...Object.values(byStatus)) : 1;

  return (
    <>
      <h1>Admin dashboard</h1>
      <PageState loading={stats.loading} error={stats.error} onRetry={stats.reload} />
      {stats.data && (
        <div className="grid-stats">
          <StatCard label="Students" value={stats.data.students} />
          <StatCard label="Companies" value={stats.data.companies} />
          <StatCard label="Opportunities" value={stats.data.opportunities} />
          <StatCard label="Applications" value={stats.data.applications} />
        </div>
      )}
      <div className="grid-2">
        {byStatus && (
          <section className="card">
            <h2>Applications by status</h2>
            <div className="bars">
              {BARS.map(([label, key, tone]) => (
                <div className="bar-col" key={key}>
                  <div className={`bar-v ${tone}`} style={{ height: (byStatus[key] / largest) * BAR_HEIGHT }} />
                  <span>{label} ({byStatus[key]})</span>
                </div>
              ))}
            </div>
          </section>
        )}
        <section className="card">
          <h2>Companies awaiting approval</h2>
          <PageState loading={pending.loading} error={pending.error} onRetry={pending.reload} />
          {failure && <div className="err" role="alert">{failure}</div>}
          {pending.data?.length === 0 && <div className="muted">No pending companies.</div>}
          {pending.data?.map((c) => (
            <div className="list-row" key={c.id}>
              <div><b>{c.name}</b><div className="muted">{c.email}</div></div>
              <div className="actions">
                <button className="b-ok" disabled={busyId !== null} onClick={() => decide(c.id, "approved")}>Approve</button>
                <button className="b-no" disabled={busyId !== null} onClick={() => decide(c.id, "rejected")}>Reject</button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
