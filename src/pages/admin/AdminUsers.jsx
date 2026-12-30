import { useState } from "react";
import { getUsers, setUserActive } from "../../api/admin.js";
import PageState from "../../components/PageState.jsx";
import Pager from "../../components/Pager.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useConfirm from "../../hooks/useConfirm.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function AdminUsers() {
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const params = { role: role || undefined, page, limit: 10 };
  const { data, loading, error, reload, setData } = useFetch(() => getUsers(params), JSON.stringify(params));
  const { ask, dialog } = useConfirm();

  const change = (user, active) => ask({
    title: `${active ? "Activate" : "Deactivate"} ${user.name}?`,
    text: active
      ? "This person will be able to log in again."
      : "This person will be logged out and unable to log in. A company's opportunities will be hidden.",
    confirmLabel: active ? "Activate" : "Deactivate",
    action: async () => {
      const updated = await setUserActive(user.id, active);
      setData((current) => ({ ...current, items: current.items.map((u) => (u.id === user.id ? updated : u)) }));
    },
  });

  return (
    <>
      <h1>Users</h1>
      <label className="fld filter">Role
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All roles</option>
          <option value="student">Students</option>
          <option value="company">Companies</option>
          <option value="admin">Admins</option>
        </select>
      </label>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && (
        <div className="card">
          {data.items.length === 0 && <div className="muted">No users found.</div>}
          {data.items.map((u) => (
            <div className="list-row" key={u.id}>
              <div><b>{u.name}</b><div className="muted">{u.email} · {u.role}</div></div>
              <div className="actions">
                <StatusPill status={u.active ? "active" : "inactive"} />
                {/* The Backend does not allow changing admin accounts here. */}
                {u.role !== "admin" && (u.active
                  ? <button className="b-no" onClick={() => change(u, false)}>Deactivate</button>
                  : <button className="b-ok" onClick={() => change(u, true)}>Activate</button>)}
              </div>
            </div>
          ))}
        </div>
      )}
      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      {dialog}
    </>
  );
}
