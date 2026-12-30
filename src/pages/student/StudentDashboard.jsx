import { Link } from "react-router-dom";
import { getStats } from "../../api/dashboard.js";
import PageState from "../../components/PageState.jsx";
import StatCard from "../../components/StatCard.jsx";
import SkillMatch from "../../components/SkillMatch.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function StudentDashboard() {
  const { data: stats, loading, error, reload } = useFetch(getStats);

  return (
    <>
      <h1>Welcome back</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {stats && (
        <>
          <div className="grid-stats">
            <StatCard label="Applications sent" value={stats.applicationsSent} />
            <StatCard label="Accepted" value={stats.accepted} tone="good" />
            <StatCard label="Under review" value={stats.pending} tone="mid" />
            <StatCard label="Matching opportunities" value={stats.matchingOpportunities} tone="accent" />
          </div>
          <section className="card stack">
            <h2>Recommended for you</h2>
            {stats.recommended.length === 0 && (
              <div className="muted">No recommendations yet. Add more skills to <Link to="/student/skills"><b>your profile</b></Link>.</div>
            )}
            {stats.recommended.map((o) => (
              <div key={o.id} className="stack-sm">
                <div className="kv"><Link to={`/opportunities/${o.id}`}><b>{o.title}</b></Link></div>
                <SkillMatch value={o.match} />
              </div>
            ))}
          </section>
        </>
      )}
    </>
  );
}
