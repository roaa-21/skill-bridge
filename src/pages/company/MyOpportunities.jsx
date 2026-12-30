import { Link } from "react-router-dom";
import { closeOpportunity, deleteOpportunity, getMyOpportunities } from "../../api/opportunities.js";
import PageState from "../../components/PageState.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useConfirm from "../../hooks/useConfirm.jsx";
import useFetch from "../../hooks/useFetch.js";
import { opportunityStatus } from "../../utils/date.js";

export default function MyOpportunities() {
  const { data, loading, error, reload, setData } = useFetch(getMyOpportunities);
  const { ask, dialog } = useConfirm();

  const close = (o) => ask({
    title: `Close "${o.title}"?`,
    text: "Students will no longer be able to apply. You can still decide on the applications you received. A closed opportunity cannot be opened again.",
    confirmLabel: "Close opportunity",
    action: async () => {
      const { status } = await closeOpportunity(o.id);
      setData((list) => list.map((x) => (x.id === o.id ? { ...x, status } : x)));
    },
  });

  const remove = (o) => ask({
    title: `Delete "${o.title}"?`,
    text: "It will disappear from the site, and you will no longer be able to decide on its pending applications. This cannot be undone.",
    confirmLabel: "Delete opportunity",
    action: async () => {
      await deleteOpportunity(o.id);
      setData((list) => list.filter((x) => x.id !== o.id));
    },
  });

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
                <StatusPill status={opportunityStatus(o)} />
                <Link className="b-edit" to={`/company/opportunities/${o.id}/edit`}>Edit</Link>
                {o.status === "open" && <button className="b-edit" onClick={() => close(o)}>Close</button>}
                <button className="b-no" onClick={() => remove(o)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {dialog}
    </>
  );
}
