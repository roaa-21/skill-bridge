import { Link } from "react-router-dom";
import { getCompanyProfile } from "../../api/companies.js";
import { getStats } from "../../api/dashboard.js";
import PageState from "../../components/PageState.jsx";
import StatCard from "../../components/StatCard.jsx";
import StatusPill from "../../components/StatusPill.jsx";
import useFetch from "../../hooks/useFetch.js";

const APPROVAL = {
  pending: "An admin is reviewing your company. You can publish opportunities once it is approved.",
  approved: "Your company is approved. You can publish opportunities.",
  rejected: "Your company was not approved, so you cannot publish opportunities.",
};

export default function CompanyDashboard() {
  const { data, loading, error, reload } = useFetch(async () => {
    const [stats, company] = await Promise.all([getStats(), getCompanyProfile()]);
    return { stats, company };
  });

  return (
    <>
      <div className="kv"><h1>Company dashboard</h1><Link className="btn" to="/company/add">+ Add opportunity</Link></div>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && (
        <>
          <section className="card stack-sm">
            <div className="kv"><b>{data.company.name}</b><StatusPill status={data.company.status} /></div>
            <div className="muted">{APPROVAL[data.company.status]}</div>
          </section>
          <div className="grid-stats">
            <StatCard label="Published opportunities" value={data.stats.publishedOpportunities} />
            <StatCard label="Applications received" value={data.stats.applicationsReceived} tone="accent" />
            <StatCard label="Accepted" value={data.stats.accepted} tone="good" />
            <StatCard label="Under review" value={data.stats.pending} tone="mid" />
          </div>
        </>
      )}
    </>
  );
}
