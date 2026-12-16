import { Link } from "react-router-dom";
import StatCard from "../../components/StatCard.jsx";
import SkillMatch from "../../components/SkillMatch.jsx";
import { mockOpportunities, mockStudent, mockApplications } from "../../data/mockOpportunities.js";
import { calcMatch } from "../../utils/skillMatch.js";

export default function StudentDashboard() {
  // TODO: replace with GET /api/dashboard/stats/
  const count = (s) => mockApplications.filter((a) => a.status === s).length;
  const top = mockOpportunities
    .map((o) => ({ ...o, match: calcMatch(o.skills, mockStudent.skills).percent }))
    .sort((a, b) => b.match - a.match)
    .slice(0, 3);

  return (
    <>
      <h1>Welcome back</h1>
      <div className="grid-stats">
        <StatCard label="Applications sent" value={mockApplications.length} />
        <StatCard label="Accepted" value={count("accepted")} tone="good" />
        <StatCard label="Under review" value={count("pending")} tone="mid" />
        <StatCard label="Matching opportunities" value={top.length} tone="accent" />
      </div>
      <section className="card stack">
        <h2>Recommended for you</h2>
        {top.map((o) => (
          <div key={o.id} className="stack-sm">
            <div className="kv"><Link to={`/opportunities/${o.id}`}><b>{o.title}</b></Link></div>
            <SkillMatch value={o.match} />
          </div>
        ))}
      </section>
    </>
  );
}
