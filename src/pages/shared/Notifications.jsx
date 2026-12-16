import { mockNotifications } from "../../data/mockOpportunities.js";

export default function Notifications() {
  return (
    <>
      <h1>Notifications</h1>
      <div className="card">
        {mockNotifications.map((n) => <div className="list-row" key={n}>{n}</div>)}
      </div>
    </>
  );
}
