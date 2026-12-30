import { deleteAnyOpportunity, getAllOpportunities } from "../../api/admin.js";
import PageState from "../../components/PageState.jsx";
import Pager from "../../components/Pager.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useConfirm from "../../hooks/useConfirm.jsx";
import useFetch from "../../hooks/useFetch.js";
import usePages from "../../hooks/usePages.js";
import { opportunityStatus } from "../../utils/date.js";

export default function AdminOpportunities() {
  const { data, loading, error, reload, setData } = useFetch(getAllOpportunities);
  const { items, page, totalPages, setPage } = usePages(data || []);
  const { ask, dialog } = useConfirm();

  const remove = (o) => ask({
    title: `Delete "${o.title}"?`,
    text: `This opportunity from ${o.company} will disappear from the site. This cannot be undone.`,
    confirmLabel: "Delete opportunity",
    action: async () => {
      await deleteAnyOpportunity(o.id);
      setData((list) => list.filter((x) => x.id !== o.id));
    },
  });

  return (
    <>
      <h1>Opportunities</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && (
        <div className="card">
          {data.length === 0 && <div className="muted">There are no opportunities.</div>}
          {items.map((o) => (
            <div className="list-row" key={o.id}>
              <div><b>{o.title}</b><div className="muted">{o.company} · {o.city} · Apply by {o.deadline}</div></div>
              <div className="actions">
                <StatusPill status={opportunityStatus(o)} />
                <button className="b-no" onClick={() => remove(o)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
      {dialog}
    </>
  );
}
