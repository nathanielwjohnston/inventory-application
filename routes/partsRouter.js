const { Router } = require("express");
const partsController = require("../controllers/partsController");
const partsRouter = Router();

partsRouter.get("/new", partsController.newPartGet);
partsRouter.post("/new", partsController.newPartPost);

partsRouter.get("/update", partsController.updatePartGet);
partsRouter.post("/update", partsController.updatePartPost);

// Passing the id through the url like this is probably the way to go
// for update POST as well for future reference
partsRouter.post("/:id/delete", partsController.deletePart);

partsRouter.get("/:id", partsController.partGet);

module.exports = partsRouter;
