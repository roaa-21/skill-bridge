// Optional external email provider. No network requests are made without configuration.
function createEmailService({ apiKey, from, fetchImpl = globalThis.fetch } = {}) {
  async function send({ to, subject, text }) {
    if (!apiKey || !from) return { status: "disabled" };
    try {
      const response = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ from, to: [to], subject, text }),
        signal: AbortSignal.timeout(5000)
      });
      // Never log a recipient, message, credential, or provider response body.
      if (!response.ok) {
        console.warn("Email provider returned HTTP " + response.status);
        return { status: "failed" };
      }
      return { status: "submitted" };
    } catch {
      console.warn("Email provider unavailable");
      return { status: "failed" };
    }
  }
  return { send };
}
module.exports = createEmailService;
