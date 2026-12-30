import { useState } from "react";
import { addSkill, getSkills, removeSkill } from "../../api/students.js";
import PageState from "../../components/PageState.jsx";
import useFetch from "../../hooks/useFetch.js";
import { errorMessage } from "../../utils/apiError.js";

export default function StudentSkills() {
  const { data: skills, loading, error, reload, setData } = useFetch(getSkills);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  const run = async (action) => {
    setBusy(true);
    setFailure("");
    try {
      await action();
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const add = (e) => {
    e.preventDefault();
    const name = value.trim();
    if (!name) return;
    run(async () => {
      const skill = await addSkill(name);
      setData((list) => [...list, skill]);
      setValue("");
    });
  };

  const remove = (id) => run(async () => {
    await removeSkill(id);
    setData((list) => list.filter((s) => s.id !== id));
  });

  return (
    <>
      <h1>My Skills</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {skills && (
        <div className="card stack">
          <form className="inline" onSubmit={add}>
            <input aria-label="New skill" placeholder="Add a skill, e.g. Node.js" maxLength={80} value={value} onChange={(e) => setValue(e.target.value)} />
            <button className="btn" disabled={busy}>Add</button>
          </form>
          {failure && <div className="err" role="alert">{failure}</div>}
          {skills.length === 0 && <div className="muted">You have not added any skills yet.</div>}
          <div className="chips">
            {skills.map((s) => (
              <span key={s.id} className="chip removable">
                {s.name}
                <button aria-label={`Remove ${s.name}`} disabled={busy} onClick={() => remove(s.id)}>×</button>
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
