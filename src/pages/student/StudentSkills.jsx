import { useState } from "react";
import { mockStudent } from "../../data/mockOpportunities.js";

export default function StudentSkills() {
  const [skills, setSkills] = useState(mockStudent.skills);
  const [value, setValue] = useState("");

  const add = (e) => {
    e.preventDefault();
    const v = value.trim();
    if (!v || skills.some((s) => s.toLowerCase() === v.toLowerCase())) return;
    // TODO: POST /api/students/me/skills/
    setSkills([...skills, v]);
    setValue("");
  };

  return (
    <>
      <h1>My Skills</h1>
      <div className="card stack">
        <form className="inline" onSubmit={add}>
          <input aria-label="New skill" placeholder="Add a skill, e.g. Node.js" value={value} onChange={(e) => setValue(e.target.value)} />
          <button className="btn">Add</button>
        </form>
        <div className="chips">
          {skills.map((s) => (
            <span key={s} className="chip removable">
              {s}
              <button aria-label={`Remove ${s}`} onClick={() => setSkills(skills.filter((x) => x !== s))}>×</button>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
