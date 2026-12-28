function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err.code === "EMAIL_EXISTS") {
        return res.status(409).json({
            message: "Email already exists",
            errors: { email: "Already used" }
        });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON"
        });
    }

    if (err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({
            message: err.message
        });
    }

    console.error("Unexpected server error:", err.name);

    res.status(500).json({
        message: "Internal server error"
    });
}

module.exports = errorHandler;