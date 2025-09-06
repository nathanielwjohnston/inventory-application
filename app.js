require("dotenv").config();
const express = require("express");
const app = express();
const path = require("path");
const indexRouter = require("./routes/indexRouter");
const categoriesRouter = require("./routes/categoriesRouter");
//const itemsRouter = require("./routes/itemsRouter");

app.use(express.static("public"));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

app.use("/", indexRouter);
app.use("/categories", categoriesRouter);
//app.use("/items", itemsRouter);

const port = process.env.PORT || 8080;

app.listen(port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Listening on port ${port}`);
});
