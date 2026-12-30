// Reusable: loading and error states for pages that read from the API.
export default function PageState({ loading, error, onRetry }) {
  if (loading) return <div className="card muted" role="status">Loading…</div>;
  if (!error) return null;
  return (
    <div className="card stack" role="alert">
      <span className="err">{error}</span>
      {onRetry && <div><button className="btn-o" onClick={onRetry}>Try again</button></div>}
    </div>
  );
}
