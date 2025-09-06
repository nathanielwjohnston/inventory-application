const { Router } = require("express");
const categoriesController = require("../controllers/categoriesController");
const categoriesRouter = Router();

categoriesRouter.get("/", categoriesController.categoriesGet);

categoriesRouter.get("/new", categoriesController.newCategoryGet);
categoriesRouter.post("/new", categoriesController.newCategoryPost);

// will i need query params or something to default the current category?
categoriesRouter.get("/update", categoriesController.updateCategoryGet);
categoriesRouter.post("/update", categoriesController.updateCategoryPost);

categoriesRouter.get("/:category", categoriesController.categoryGet);

module.exports = categoriesRouter;
