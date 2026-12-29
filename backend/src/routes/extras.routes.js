const express = require("express");
const { z } = require("zod");
const validate = require("../middleware/validate.middleware");
const preferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  notificationsEnabled: z.boolean(),
  defaultSort: z.enum(["latest", "match"])
});
module.exports = function createExtraRoutes(preferences, map, opportunities, auth) {
  const router = express.Router();
  router.get("/preferences/me", auth.authenticate, async (req, res) => res.json(await preferences.get(req.user.id)));
  router.put("/preferences/me", auth.authenticate, validate(preferencesSchema),
    async (req, res) => res.json(await preferences.update(req.user.id, req.validatedBody)));
  // City already published as part of a posting; never expose a user's GPS or address.
  router.get("/opportunities/:id/map", auth.authenticate, async (req, res) => {
    const item = await opportunities.getById(req.params.id, req.user);
    res.json(await map.locate(item.city));
  });
  return router;
};
