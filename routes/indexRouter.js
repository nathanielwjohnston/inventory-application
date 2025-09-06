const { Router } = require("express");
const indexRouter = Router();

indexRouter.get("/", (req, res) => {
  // can get categories/items from db if needed here
  res.render("template", { page: "home", title: "home", data: "" });
});

module.exports = indexRouter;
