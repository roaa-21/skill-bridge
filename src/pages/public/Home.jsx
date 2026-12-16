import { Link } from "react-router-dom";
import SkillMatch from "../../components/SkillMatch.jsx";

const STEPS = [
  ["01", "Build your profile", "Add your university, major, and skills once."],
  ["02", "Find matched opportunities", "Every opportunity shows how well your skills fit."],
  ["03", "Apply and track", "Follow your application status and get notified."],
];

export default function Home() {
  return (
    <>
      <section className="in hero">
        <div className="hero-text">
          <span className="chip tag">Student training platform</span>
          <h1>Your bridge to the <span className="accent">right internship</span></h1>
          <p className="muted lead">Build your profile, add your skills, and see how well you match every training opportunity before you apply.</p>
          <div className="hero-btns">
            <Link className="btn" to="/login">Get Started</Link>
            <Link className="btn-o" to="/opportunities">Browse Opportunities</Link>
          </div>
        </div>
        <div className="card hero-card">
          <b>Frontend Developer Intern</b>
          <div className="muted">Sample Company · 3 months</div>
          <SkillMatch value={80} />
          <div className="chips">
            {["HTML", "CSS", "JavaScript", "React"].map((s) => <span key={s} className="chip ok">{s}</span>)}
            <span className="chip miss">Node.js missing</span>
          </div>
        </div>
      </section>
      <section className="in how" id="how">
        <h2>How it works</h2>
        <div className="grid-3">
          {STEPS.map(([n, t, d]) => (
            <div className="card" key={n}>
              <div className="step-n">{n}</div>
              <h3>{t}</h3>
              <p className="muted">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
