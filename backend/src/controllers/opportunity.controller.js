function createOpportunityController(opportunityService) {
  const handle = handler => (req, res, next) =>
    Promise.resolve()
      .then(() => handler(req, res))
      .catch(next);

  const getAll = handle(async (req, res) => {
    const result = await opportunityService.getAll(
      req.query,
      req.user
    );

    res.status(200).json(result);
  });

  const getById = handle(async (req, res) => {
    const result = await opportunityService.getById(
      req.params.id,
      req.user
    );

    res.status(200).json(result);
  });

  const getMine = handle(async (req, res) => {
    const result = await opportunityService.getMine(
      req.user.id
    );

    res.status(200).json(result);
  });

  const create = handle(async (req, res) => {
    const result = await opportunityService.create(
      req.user,
      req.validatedBody
    );

    res.status(201).json(result);
  });

  const update = handle(async (req, res) => {
    const result = await opportunityService.update(
      req.params.id,
      req.user,
      req.validatedBody
    );

    res.status(200).json(result);
  });

  const close = handle(async (req, res) => {
    const result = await opportunityService.close(
      req.params.id,
      req.user
    );

    res.status(200).json(result);
  });

  const deleteOpportunity = handle(async (req, res) => res.json(await opportunityService.deleteOpportunity(req.params.id, req.user)));

  return {
    deleteOpportunity,
    getAll,
    getById,
    getMine,
    create,
    update,
    close
  };
}

module.exports = createOpportunityController;