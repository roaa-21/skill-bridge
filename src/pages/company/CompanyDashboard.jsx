import { Link } from "react-router-dom";
import StatCard from "../../components/StatCard.jsx";
import { mockOpportunities, mockApplicants } from "../../data/mockOpportunities.js";

export default function CompanyDashboard() {
  const count = (s) => mockApplicants.filter((a) => a.status === s).length;
  return (
    <>
      <div className="kv"><h1>Company dashboard</h1><Link className="btn" to="/company/add">+ Add opportunity</Link></div>
      <div className="grid-stats">
        <StatCard label="Published opportunities" value={mockOpportunities.length} />
        <StatCard label="Applications received" value={mockApplicants.length} tone="accent" />
        <StatCard label="Accepted" value={count("accepted")} tone="good" />
        <StatCard label="Under review" value={count("pending")} tone="mid" />
      </div>
    </>
  );
}
