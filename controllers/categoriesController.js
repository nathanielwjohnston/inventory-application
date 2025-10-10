const db = require("../db/queries");
const { body, validationResult } = require("express-validator");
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
    data: { category: "", errors: [] },
  });
}

const validateNewCategory = [
  body("categoryName")
    .trim()
    .notEmpty()
    .withMessage("Category name cannot be empty")
    .isAlpha(undefined, { ignore: " " })
    .withMessage("Category must only contain letters")
    .isLength({ min: 1, max: 20 })
    .withMessage("Category must be between 1 and 20 characters")
    .custom(async (category) => {
      const categories = await db.getCategories();
      const invalidCategory = categories.find(
        (currentCategory) => currentCategory.name === category
      );
      if (invalidCategory) throw new Error("Category already exists");
    }),
];

async function newCategoryPost(req, res) {
  const newCategoryName = req.body.categoryName;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("template", {
      page: "newCategoryForm",
      title: "Add a Category",
      data: { category: newCategoryName, errors: errors.array() },
    });
  }

  await db.insertCategory(newCategoryName);

  const encodedName = encodeURIComponent(newCategoryName);
  res.redirect(`/categories/${encodedName}`);
}

const validateCategoryUpdate = [
  body("categoryUpdate"),
  body("updatedName")
    .trim()
    .notEmpty()
    .withMessage("Category name cannot be empty")
    .isAlpha(undefined, { ignore: " " })
    .withMessage("Category must only contain letters")
    .isLength({ min: 1, max: 20 })
    .withMessage("Category must be between 1 and 20 characters")
    .custom(async (category, { req }) => {
      if (category === req.body.categoryUpdate) {
        throw new Error("This is the same name");
      }
      const categories = await db.getCategories();
      const invalidCategory = categories.find(
        (currentCategory) => currentCategory.name === category
      );
      if (invalidCategory) throw new Error("Category already exists");
    }),
];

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
    data: { ...data, newCategory: "", errors: [] },
  });
}

async function updateCategoryPost(req, res) {
  const initialCategories = await db.getCategories();
  const categories = initialCategories.filter(
    (category) => category.name !== "unspecified"
  );

  const currentCategoryName = req.body.categoryUpdate;
  const newCategoryName = req.body.updatedName;

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("template", {
      page: "updateCategoryForm",
      title: "Update a category",
      data: {
        categories,
        category: currentCategoryName,
        newCategory: newCategoryName,
        errors: errors.array(),
      },
    });
  }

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
  const category = categories.find(
    (category) => parseInt(category.id) === parseInt(categoryId)
  );

  if (!category) {
    throw new CustomNotFoundError("Category not found");
  }

  await db.deleteCategory(categoryId);
  res.redirect("/");
}

module.exports = {
  categoriesGet,
  newCategoryGet,
  newCategoryPost: [validateNewCategory, newCategoryPost],
  updateCategoryGet,
  updateCategoryPost: [validateCategoryUpdate, updateCategoryPost],
  categoryGet,
  deleteCategory,
};
