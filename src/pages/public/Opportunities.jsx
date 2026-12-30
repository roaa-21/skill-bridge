import { useEffect, useState } from "react";
import { getOpportunities } from "../../api/opportunities.js";
import OpportunityCard from "../../components/OpportunityCard.jsx";
import PageState from "../../components/PageState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function Opportunities() {
  const { user } = useAuth();
  const isStudent = user?.role === "student"; // only students have a skill match
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("match");
  const [page, setPage] = useState(1);

  // Wait until typing stops before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(q.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  const params = { search, sort: isStudent ? sort : "latest", page };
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
        {isStudent && (
          <select
            aria-label="Sort"
            value={sort}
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
              {search ? "No opportunities match your search." : "No opportunities are open right now."}
            </p>
          )}
          {data.items.map((o) => (
            <OpportunityCard key={o.id} item={o} />
          ))}
        </div>
      )}
      {data?.totalPages > 1 && (
        <div className="kv pager">
          <button className="btn-o" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted">Page {data.page} of {data.totalPages}</span>
          <button className="btn-o" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </main>
  );
}
