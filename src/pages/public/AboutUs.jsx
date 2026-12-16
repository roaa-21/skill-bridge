const GOALS = [
  ["For students", "Discover training opportunities that fit your major and skills, and see how well you match before you apply."],
  ["For companies", "Publish opportunities, receive applications, and choose the right trainees faster."],
  ["For everyone", "One platform that replaces scattered posts and manual follow-up."],
];

export default function AboutUs() {
  return (
    <main className="in page">
      <h1>About Skill Bridge</h1>
      <p className="muted lead">
        Skill Bridge connects university students with companies and institutions that offer
        practical training, and makes the whole process clear from the first search to the final decision.
      </p>
      <div className="grid-3" style={{ marginTop: 28 }}>
        {GOALS.map(([title, text]) => (
          <div className="card" key={title}>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </div>
        ))}
      </div>
    </main>
  );
}