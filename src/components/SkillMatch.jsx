// Reusable: shows match percentage with a progress bar.
export default function SkillMatch({ value }) {
  const tone = value >= 75 ? "good" : "mid";
  return (
    <div>
      <span className={`pill ${tone}`}>{value}%</span>
      <div className="bar"><div className={tone} style={{ width: `${value}%` }} /></div>
    </div>
  );
}
