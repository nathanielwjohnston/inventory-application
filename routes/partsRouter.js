const { Router } = require("express");
const partsController = require("../controllers/partsController");
const partsRouter = Router();

partsRouter.get("/new", partsController.newPartGet);
partsRouter.post("/new", partsController.newPartPost);

partsRouter.get("/update", partsController.updatePartGet);
partsRouter.post("/update", partsController.updatePartPost);

partsRouter.get("/:id", partsController.partGet);

module.exports = partsRouter;
