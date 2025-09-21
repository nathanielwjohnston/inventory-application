const { Router } = require("express");
const categoriesController = require("../controllers/categoriesController");
const categoriesRouter = Router();

categoriesRouter.get("/", categoriesController.categoriesGet);

categoriesRouter.get("/new", categoriesController.newCategoryGet);
categoriesRouter.post("/new", categoriesController.newCategoryPost);

categoriesRouter.get("/update", categoriesController.updateCategoryGet);
categoriesRouter.post("/update", categoriesController.updateCategoryPost);

categoriesRouter.post("/:id/delete", categoriesController.deleteCategory);

categoriesRouter.get("/:category", categoriesController.categoryGet);

module.exports = categoriesRouter;
