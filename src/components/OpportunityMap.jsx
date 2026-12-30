import { useState } from "react";
import { getOpportunityMap } from "../api/opportunities.js";
import useFetch from "../hooks/useFetch.js";

// The search can return towns with the same name in other countries (there is
// also a Jenin in Poland), so places in or near Palestine come first.
const isLocal = (p) => p.latitude > 31 && p.latitude < 33 && p.longitude > 34 && p.longitude < 36;
const localFirst = (places) => [...places.filter(isLocal), ...places.filter((p) => !isLocal(p))];

// The provider leaves the country empty for some places.
const label = (p) => `${p.name}${p.country ? `, ${p.country}` : ""} (${p.latitude.toFixed(2)}, ${p.longitude.toFixed(2)})`;

function embedUrl({ latitude, longitude }) {
  const box = [longitude - 0.08, latitude - 0.05, longitude + 0.08, latitude + 0.05].map((n) => n.toFixed(5));
  const query = new URLSearchParams({ bbox: box.join(","), layer: "mapnik", marker: `${latitude},${longitude}` });
  return `https://www.openstreetmap.org/export/embed.html?${query}`;
}

export default function OpportunityMap({ opportunityId, city }) {
  const { data, loading, error, reload } = useFetch(() => getOpportunityMap(opportunityId), opportunityId);
  const [choice, setChoice] = useState(0);

  if (loading) return <div className="muted" role="status">Loading map…</div>;
  if (error) {
    return (
      <div className="stack">
        <div className="muted">The map is not available right now.</div>
        <div><button className="btn-o" onClick={reload}>Reload map</button></div>
      </div>
    );
  }

  const places = localFirst(data.locations);
  if (places.length === 0) return <div className="muted">{city} was not found on the map.</div>;
  const place = places[choice];

  return (
    <div className="stack">
      {places.length > 1 && (
        <label className="fld">Place
          <select value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
            {places.map((p, i) => <option key={i} value={i}>{label(p)}</option>)}
          </select>
        </label>
      )}
      <iframe className="map" title={`Map of ${city}`} src={embedUrl(place)} loading="lazy" />
      <div className="muted">
        <a className="link" href={place.mapUrl} target="_blank" rel="noreferrer">Open in OpenStreetMap</a>
        {" · "}City location only. Source: {data.source}
      </div>
    </div>
  );
}
