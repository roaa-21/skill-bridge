// Today in the user's time zone as YYYY-MM-DD, the format the API uses.
export function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// An open opportunity whose last day has passed no longer accepts applications.
export function opportunityStatus({ status, deadline }) {
  return status === "open" && deadline < today() ? "expired" : status;
}
