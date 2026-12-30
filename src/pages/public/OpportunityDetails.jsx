import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { applyToOpportunity } from "../../api/applications.js";
import { getOpportunity } from "../../api/opportunities.js";
import OpportunityMap from "../../components/OpportunityMap.jsx";
import PageState from "../../components/PageState.jsx";
import SkillMatch from "../../components/SkillMatch.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import useFetch from "../../hooks/useFetch.js";
import { errorMessage } from "../../utils/apiError.js";
import { today } from "../../utils/date.js";

export default function OpportunityDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  // The reply depends on who is asking (skill match, already applied).
  const { data: item, loading, error, reload, setData } = useFetch(() => getOpportunity(id), `${id}:${user?.id}`);

  if (!item) {
    return (
      <main className="in page stack">
        <PageState loading={loading} error={error} onRetry={reload} />
        <Link to="/opportunities">Back to opportunities</Link>
      </main>
    );
  }

  const closed = item.status !== "open" || item.deadline < today();

  const apply = async () => {
    if (!user) return navigate("/login", { state: { from: `/opportunities/${id}` } });
    setSending(true);
    setFailure("");
    try {
      await applyToOpportunity(item.id);
      setData((current) => ({ ...current, hasApplied: true }));
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  let applyLabel = "Apply Now";
  if (item.hasApplied) applyLabel = "Application sent";
  else if (closed) applyLabel = "Applications closed";
  else if (sending) applyLabel = "Sending…";

  return (
    <main className="in page">
      <div className="muted crumbs"><Link to="/opportunities">Opportunities</Link> / {item.title}</div>
      <div className="details">
        <div className="details-main">
          <div className="card"><h1>{item.title}</h1><div className="muted">{item.company} · {item.city}</div></div>
          <div className="card"><h3>About the internship</h3><p className="muted">{item.description}</p></div>
          <div className="card">
            <h3>Requirements</h3>
            {item.requirements.length === 0 && <p className="muted">No extra requirements.</p>}
            <ul>{item.requirements.map((r, i) => <li key={i} className="muted">{r}</li>)}</ul>
          </div>
          <div className="card">
            <h3>Location</h3>
            {/* The map service is for signed-in users only. */}
            {user
              ? <OpportunityMap key={item.id} opportunityId={item.id} city={item.city} />
              : <div className="muted"><Link className="link" to="/login" state={{ from: `/opportunities/${id}` }}>Log in</Link> to see {item.city} on the map.</div>}
          </div>
        </div>
        <aside className="details-side">
          <div className="card stack">
            <b>{item.match ? "Your skill match" : "Required skills"}</b>
            {item.match && <SkillMatch value={item.match.percent} />}
            <div className="chips">
              {item.match ? (
                <>
                  {item.match.matched.map((s) => <span key={s} className="chip ok">{s}</span>)}
                  {item.match.missing.map((s) => <span key={s} className="chip miss">{s} missing</span>)}
                </>
              ) : item.skills.map((s, i) => <span key={i} className="chip">{s}</span>)}
            </div>
            {user && user.role !== "student" ? (
              <div className="muted">Only students can apply.</div>
            ) : (
              <button className="btn full" onClick={apply} disabled={sending || closed || item.hasApplied}>
                {applyLabel}
              </button>
            )}
            {failure && <div className="err" role="alert">{failure}</div>}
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
