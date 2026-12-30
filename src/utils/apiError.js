// Turns a failed request into a message that is safe to show to the user.
export function errorMessage(error) {
  if (!error.response) return "Cannot reach the server. Check your connection and try again.";
  if (error.response.status >= 500) return "Something went wrong on the server. Please try again.";
  return error.response.data?.message || "Something went wrong. Please try again.";
}

// Puts the server's validation errors under the matching form fields.
// Returns the message for the whole form, or "" when every error has a field.
export function applyFieldErrors(error, fields, setError) {
  const errors = Object.entries(error.response?.data?.errors || {});
  let unmatched = errors.length === 0;
  for (const [path, message] of errors) {
    const name = path.split(".")[0]; // "skills.0" belongs to "skills"
    if (fields.includes(name)) setError(name, { message });
    else unmatched = true;
  }
  return unmatched ? errorMessage(error) : "";
}
