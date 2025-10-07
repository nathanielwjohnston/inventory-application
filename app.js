require("dotenv").config();
const express = require("express");
const app = express();
const path = require("path");
const indexRouter = require("./routes/indexRouter");
const categoriesRouter = require("./routes/categoriesRouter");
const partsRouter = require("./routes/partsRouter");
const CustomNotFoundError = require("./errors/CustomNotFoundError");

app.use(express.static("public"));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

app.use("/", indexRouter);
app.use("/categories", categoriesRouter);
app.use("/parts", partsRouter);
// 404 handler
app.use((req, res, next) => {
  console.log(req.originalUrl);
  next(new CustomNotFoundError("No page found"));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  let message;
  if (status === 500) {
    message = "Internal Server Error";
  } else {
    message = err.message;
  }
  res.status(status);
  res.render("template", {
    page: "error.ejs",
    title: `${status} - ${err.message}`,
    data: {
      status,
      message,
    },
  });
});

// On errors, with Express 5, handling async errors appear much handier
// As an example, Express will automatically catch any of my errors from
// the queries file, meaning if I have a syntax or server problem, the site
// won't crash

const port = process.env.PORT || 8080;

app.listen(port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Listening on port ${port}`);
});
