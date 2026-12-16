import { useMemo, useState } from "react";
import OpportunityCard from "../../components/OpportunityCard.jsx";
import { mockOpportunities, mockStudent } from "../../data/mockOpportunities.js";
import { calcMatch } from "../../utils/skillMatch.js";

export default function Opportunities() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("match");

  const items = useMemo(() => {
    const withMatch = mockOpportunities.map((o) => ({
      ...o,
      match: calcMatch(o.skills, mockStudent.skills).percent,
    }));
    const filtered = withMatch.filter((o) =>
      (o.title + o.company + o.skills.join(" "))
        .toLowerCase()
        .includes(q.toLowerCase())
    );
    return sort === "match"
      ? [...filtered].sort((a, b) => b.match - a.match)
      : filtered;
  }, [q, sort]);

  return (
    <main className="in page">
      <h1>Training opportunities</h1>
      <p className="muted">Find an opportunity that fits your major and skills.</p>
      <div className="filters">
        <input
          type="search"
          aria-label="Search"
          placeholder="Search by title, company, or skill"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="match">Best match</option>
          <option value="default">Default</option>
        </select>
      </div>
      <div className="grid-cards">
        {items.length === 0 && (
          <p className="muted">No opportunities match your search.</p>
        )}
        {items.map((o) => (
          <OpportunityCard key={o.id} item={o} />
        ))}
      </div>
    </main>
  );
}