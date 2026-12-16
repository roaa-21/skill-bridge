import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import SkillMatch from "../../components/SkillMatch.jsx";
import { mockOpportunities, mockStudent } from "../../data/mockOpportunities.js";
import { calcMatch } from "../../utils/skillMatch.js";

export default function OpportunityDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applied, setApplied] = useState(false);

  const item = mockOpportunities.find((o) => String(o.id) === id);
  if (!item) return <main className="in page"><h1>Opportunity not found</h1><Link to="/opportunities">Back</Link></main>;

  const { percent, matched, missing } = calcMatch(item.skills, mockStudent.skills);

  const apply = () => {
    if (!user) return navigate("/login");
    // TODO: POST /api/applications/ with { opportunityId: item.id }
    setApplied(true);
  };

  return (
    <main className="in page">
      <div className="muted crumbs"><Link to="/opportunities">Opportunities</Link> / {item.title}</div>
      <div className="details">
        <div className="details-main">
          <div className="card"><h1>{item.title}</h1><div className="muted">{item.company} · {item.city}</div></div>
          <div className="card"><h3>About the internship</h3><p className="muted">{item.description}</p></div>
          <div className="card"><h3>Requirements</h3><ul>{item.requirements.map((r) => <li key={r} className="muted">{r}</li>)}</ul></div>
        </div>
        <aside className="details-side">
          <div className="card stack">
            <b>Your skill match</b>
            <SkillMatch value={percent} />
            <div className="chips">
              {matched.map((s) => <span key={s} className="chip ok">{s}</span>)}
              {missing.map((s) => <span key={s} className="chip miss">{s} missing</span>)}
            </div>
            {user && user.role !== "student" ? (
              <div className="muted">Only students can apply.</div>
            ) : (
              <button className="btn full" onClick={apply} disabled={applied}>
                {applied ? "Application sent" : "Apply Now"}
              </button>
            )}
          </div>
          <div className="card stack">
            <div className="kv"><span className="muted">Duration</span><b>{item.duration}</b></div>
            <div className="kv"><span className="muted">Apply by</span><b>{item.deadline}</b></div>
            <div className="kv"><span className="muted">Major</span><b>{item.major}</b></div>
          </div>
        </aside>
      </div>
    </main>
  );
}
