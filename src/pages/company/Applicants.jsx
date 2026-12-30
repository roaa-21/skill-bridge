import { useState } from "react";
import { getApplicants, updateApplicationStatus, updateApplicationStatuses } from "../../api/applications.js";
import { getMyOpportunities } from "../../api/opportunities.js";
import PageState from "../../components/PageState.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useConfirm from "../../hooks/useConfirm.jsx";
import useFetch from "../../hooks/useFetch.js";
import { errorMessage } from "../../utils/apiError.js";

export default function Applicants() {
  const [filter, setFilter] = useState("");
  const mine = useFetch(getMyOpportunities);
  const applicants = useFetch(() => getApplicants(filter || undefined), filter);
  const [selected, setSelected] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [failure, setFailure] = useState("");
  const { ask, dialog } = useConfirm();

  const ready = mine.data && applicants.data;
  // Applications of a deleted opportunity stay in the list, but nobody can decide on them.
  const exists = (a) => mine.data.some((o) => o.id === a.opportunity.id);
  const open = ready ? applicants.data.filter((a) => a.status === "pending" && exists(a)) : [];
  const chosen = open.filter((a) => selected.includes(a.id)).map((a) => a.id);

  const decide = async (id, status) => {
    setBusyId(id);
    setFailure("");
    try {
      const updated = await updateApplicationStatus(id, status);
      applicants.setData((list) => list.map((a) => (a.id === id ? updated : a)));
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const decideAll = (status) => {
    const verb = status === "accepted" ? "Accept" : "Reject";
    const people = chosen.length === 1 ? "1 applicant" : `${chosen.length} applicants`;
    ask({
      title: `${verb} ${people}?`,
      text: "Each student will be notified. A decision cannot be changed later.",
      confirmLabel: `${verb} ${people}`,
      action: async () => {
        await updateApplicationStatuses(chosen, status);
        applicants.setData((list) => list.map((a) => (chosen.includes(a.id) ? { ...a, status } : a)));
        setSelected([]);
      },
    });
  };

  const toggle = (id) =>
    setSelected(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);

  return (
    <>
      <h1>Applicants</h1>
      {mine.data?.length > 0 && (
        <label className="fld filter">Opportunity
          <select value={filter} onChange={(e) => { setFilter(e.target.value); setSelected([]); setFailure(""); }}>
            <option value="">All opportunities</option>
            {mine.data.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
          </select>
        </label>
      )}
      <PageState
        loading={mine.loading || applicants.loading}
        error={mine.error || applicants.error}
        onRetry={() => { mine.reload(); applicants.reload(); }}
      />
      {failure && <div className="err" role="alert">{failure}</div>}
      {ready && (
        <div className="card">
          {applicants.data.length === 0 && (
            <div className="muted">{filter ? "No one has applied to this opportunity yet." : "No one has applied yet."}</div>
          )}
          {open.length > 0 && (
            <div className="list-row bulk">
              <label className="check">
                <input
                  type="checkbox"
                  checked={chosen.length === open.length}
                  onChange={() => setSelected(chosen.length === open.length ? [] : open.map((a) => a.id))}
                />
                <span>Select all pending ({open.length})</span>
              </label>
              <div className="actions">
                <button className="b-ok" disabled={chosen.length === 0} onClick={() => decideAll("accepted")}>Accept selected ({chosen.length})</button>
                <button className="b-no" disabled={chosen.length === 0} onClick={() => decideAll("rejected")}>Reject selected ({chosen.length})</button>
              </div>
            </div>
          )}
          {applicants.data.map((a) => {
            const canDecide = a.status === "pending" && exists(a);
            return (
              <div className="list-row" key={a.id}>
                <div className="check">
                  {canDecide && (
                    <input type="checkbox" aria-label={`Select ${a.student.name}`} checked={chosen.includes(a.id)} onChange={() => toggle(a.id)} />
                  )}
                  <div>
                    <b>{a.student.name}</b>
                    {/* Old applications can have no saved match. */}
                    <div className="muted">
                      {a.opportunity.title}{a.match != null && ` · ${a.match}% match`}{!exists(a) && " · Opportunity deleted"}
                    </div>
                  </div>
                </div>
                {canDecide ? (
                  <div className="actions">
                    <button className="b-ok" disabled={busyId !== null} onClick={() => decide(a.id, "accepted")}>Accept</button>
                    <button className="b-no" disabled={busyId !== null} onClick={() => decide(a.id, "rejected")}>Reject</button>
                  </div>
                ) : <StatusPill status={a.status} />}
              </div>
            );
          })}
        </div>
      )}
      {dialog}
    </>
  );
}
