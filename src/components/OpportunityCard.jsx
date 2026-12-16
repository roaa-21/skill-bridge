import { Link } from "react-router-dom";
import SkillMatch from "./SkillMatch.jsx";

export default function OpportunityCard({ item }) {
  return (
    <article className="card opp">
      <div>
        <h3 className="opp-title">{item.title}</h3>
        <div className="muted">{item.company}</div>
      </div>
      <div className="chips">
        {item.skills.map((s) => <span key={s} className="chip">{s}</span>)}
      </div>
      <div className="muted">{item.duration} · Apply by {item.deadline}</div>
      {item.match != null && <SkillMatch value={item.match} />}
      <Link className="btn center" to={`/opportunities/${item.id}`}>View details</Link>
    </article>
  );
}
