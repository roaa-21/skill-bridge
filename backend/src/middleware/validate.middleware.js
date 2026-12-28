function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            const errors = Object.fromEntries(
                result.error.issues.map(issue => [
                    issue.path.join(".") || "body",
                    issue.message
                ])
            );

            return res.status(400).json({
                message: "Validation failed",
                errors
            });
        }

        req.validatedBody = result.data;
        next();
    };
}

module.exports = validate;