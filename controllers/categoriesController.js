const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");

async function categoriesGet(req, res) {
  const categories = await db.getCategories();

  res.render("template", {
    page: "categories",
    title: "Categories",
    data: { categories },
  });
}

async function newCategoryGet(req, res) {
  res.render("template", {
    page: "newCategoryForm",
    title: "Add a Category",
    data: "",
  });
}

async function newCategoryPost(req, res) {
  const newCategoryName = req.body.categoryName;

  await db.insertCategory(newCategoryName);

  const encodedName = encodeURIComponent(newCategoryName);
  res.redirect(`/categories/${encodedName}`);
}

async function updateCategoryGet(req, res) {
  const initialCategories = await db.getCategories();
  const categories = initialCategories.filter(
    (category) => category.name !== "unspecified"
  );

  let data;

  // If category doesn't exist, all that happens is the option isn't picked
  // as opposed to, say, throwing an error

  if (req.query.category) {
    data = { categories, category: req.query.category };
  } else {
    data = { categories };
  }

  res.render("template", {
    page: "updateCategoryForm",
    title: "Update a category",
    data: data,
  });
}

async function updateCategoryPost(req, res) {
  const currentCategoryName = req.body.categoryUpdate;
  const newCategoryName = req.body.updatedName;

  await db.updateCategory(newCategoryName, currentCategoryName);
  const encodedName = encodeURIComponent(newCategoryName);
  res.redirect(`/categories/${encodedName}`);
}

async function categoryGet(req, res) {
  // NOTE: req.params automatically decodes the uri
  const { category: categoryName } = req.params;
  const categories = await db.getCategories();
  const category = categories.find(
    (category) => category.name === categoryName
  );

  if (!category) {
    throw new CustomNotFoundError("Category not found");
  }

  const parts = await db.getPartsByCategory(category.name);
  const encodedName = encodeURIComponent(category.name);
  const updateLink = `/categories/update?category=${encodedName}`;

  res.render("template", {
    page: "category",
    title: category.name,
    data: {
      category,
      parts,
      updateLink,
    },
  });
}

async function deleteCategory(req, res) {
  const categoryId = req.params.id;

  // Check category exists
  const categories = await db.getCategories();
  const category = categories.find((category) => category.id === categoryId);

  if (!category) {
    throw new CustomNotFoundError("Category not found");
  }

  await db.deleteCategory(categoryId);
  res.redirect("/");
}

module.exports = {
  categoriesGet,
  newCategoryGet,
  newCategoryPost,
  updateCategoryGet,
  updateCategoryPost,
  categoryGet,
  deleteCategory,
};
