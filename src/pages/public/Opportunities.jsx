import { useEffect, useState } from "react";
import { getMajors, getOpportunities } from "../../api/opportunities.js";
import OpportunityCard from "../../components/OpportunityCard.jsx";
import PageState from "../../components/PageState.jsx";
import Pager from "../../components/Pager.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { usePreferences } from "../../context/PreferencesContext.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function Opportunities() {
  const { user } = useAuth();
  const { preferences } = usePreferences();
  const isStudent = user?.role === "student"; // only students have a skill match
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(""); // empty: the server uses the saved preference
  const [major, setMajor] = useState("");
  const [page, setPage] = useState(1);

  // Wait until typing stops before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(q.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  const { data: majors } = useFetch(getMajors);
  const params = { search, page, major: major || undefined, sort: (isStudent ? sort : "latest") || undefined };
  const { data, loading, error, reload } = useFetch(() => getOpportunities(params), JSON.stringify(params));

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
          aria-label="Major"
          value={major}
          onChange={(e) => {
            setMajor(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All majors</option>
          {majors?.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        {isStudent && (
          <select
            aria-label="Sort"
            value={sort || preferences.defaultSort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="match">Best match</option>
            <option value="latest">Latest</option>
          </select>
        )}
      </div>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && (
        <div className="grid-cards">
          {data.items.length === 0 && (
            <p className="muted">
              {search || major ? "No opportunities match your search." : "No opportunities are open right now."}
            </p>
          )}
          {data.items.map((o) => (
            <OpportunityCard key={o.id} item={o} />
          ))}
        </div>
      )}
      {data && <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </main>
  );
}
