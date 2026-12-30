import { useState } from "react";
import { getApplicants } from "../../api/applications.js";
import PageState from "../../components/PageState.jsx";
import Pager from "../../components/Pager.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useFetch from "../../hooks/useFetch.js";
import usePages from "../../hooks/usePages.js";

export default function AdminApplications() {
  const { data, loading, error, reload } = useFetch(() => getApplicants());
  const [status, setStatus] = useState("");
  const shown = (data || []).filter((a) => !status || a.status === status);
  const { items, page, totalPages, setPage } = usePages(shown);

  return (
    <>
      <h1>Applications</h1>
      <label className="fld filter">Status
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
      </label>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && (
        <div className="card">
          {shown.length === 0 && <div className="muted">No applications found.</div>}
          {items.map((a) => (
            <div className="list-row" key={a.id}>
              <div>
                <b>{a.student.name}</b>
                <div className="muted">
                  {[a.opportunity.title, a.match != null && `${a.match}% match`, a.date].filter(Boolean).join(" · ")}
                </div>
              </div>
              <StatusPill status={a.status} />
            </div>
          ))}
        </div>
      )}
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}
