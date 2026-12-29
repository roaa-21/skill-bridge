// Optional external email provider. No network requests are made without configuration.
class EmailService {
  constructor({ apiKey, from, fetchImpl = globalThis.fetch } = {}) {
    Object.assign(this, { apiKey, from, fetchImpl });
  }

  async send({ to, subject, text }) {
    if (!this.apiKey || !this.from) return { status: "disabled" };
    try {
      const response = await this.fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + this.apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ from: this.from, to: [to], subject, text }),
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
}
module.exports = EmailService;
