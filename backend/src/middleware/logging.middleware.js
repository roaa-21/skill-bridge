module.exports = function requestLogger(repository, { silent = false } = {}) {
  return (req, res, next) => {
    const started = process.hrtime.bigint();
    res.once("finish", () => {
      // Do not log headers, query strings, request bodies, or arbitrary raw paths.
      const details = { method: req.method, route: req.route?.path || "(unmatched)",
        status: res.statusCode, durationMs: Number(process.hrtime.bigint()-started)/1e6 };
      if (!silent) console.log(JSON.stringify({ event: "http_request", ...details }));
      if (repository) Promise.resolve().then(() => repository.create({
        userId: req.user?.id ?? null, action: "http_request", details
      })).catch(() => { if (!silent) console.warn("Request log storage unavailable"); });
    });
    next();
  };
};
