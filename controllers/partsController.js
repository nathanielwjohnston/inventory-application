const db = require("../db/queries");
const { body, validationResult } = require("express-validator");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const { render } = require("ejs");

// Values ensures that the parts of the form filled in persists across the reload
async function renderPartForm(req, res, newPart, values = {}, errors = []) {
  const defaultValues = {
    category: null,
    referenceNumber: null,
    chosenMakes: [],
    makeIds: [],
    price: 0,
    partId: null,
  };

  values = { ...defaultValues, ...values };

  const initialCategories = await db.getCategories();
  const categories = initialCategories.filter(
    (currentCategory) => currentCategory.name !== "unspecified"
  );

  // If category passed from parent function
  if (values.category) {
    const foundCategory = categories.find((currentCategory) => {
      if (
        currentCategory.name === values.category.name ||
        currentCategory.id == values.category.id
      )
        return true;
      return false;
    });

    // If a category has been found that matches the name or id of the category passed in
    if (foundCategory)
      values.category = { name: foundCategory.name, id: foundCategory.id };
  }

  const makes = await db.getMakes();

  // If passed in as a whole object rather than just an id
  if (values.chosenMakes.length > 0) {
    // Fill out makeIds
    values.chosenMakes.forEach((make) => values.makeIds.push(make.id));
  }

  let pageTitle;

  if (newPart) {
    values.formAction = "/parts/new";
    pageTitle = "Add a part";
  } else {
    values.formAction = "/parts/update";
    pageTitle = "Update a part";
  }

  res.render("template", {
    page: "partForm",
    title: pageTitle,
    data: { categories, makes, errors, values, newPart },
  });
}

async function newPartGet(req, res) {
  let values = {};
  let category = req.query.category;
  if (category) values.category = { name: category };
  await renderPartForm(req, res, true, values);
}

const createPartValidator = () => [
  // Part reference number
  body("partReference")
    .trim()
    .notEmpty()
    .withMessage("Part reference cannot be empty")
    .isAlphanumeric()
    .withMessage("Part reference must only contain letters and numbers")
    .isLength({ min: 1, max: 20 })
    .withMessage("Part reference must be between 1 and 20 characters")
    .custom(async (refNum, { req }) => {
      const id = req.body.partId;
      // If updating - no id passed when creating new part
      if (id) {
        const part = await db.getPart(id);
        // If the ref has not changed. This prevents the same ref being
        // invalidated later on
        if (part.ref === refNum) {
          return true;
        }
      }

      const parts = await db.getParts();
      const invalidRef = parts.find(
        (currentPart) => currentPart.referenceNumber === refNum
      );
      if (invalidRef) throw new Error("Part already exists");
    }),
  // Part price
  body("partPrice")
    .isFloat({ min: 0, max: 999.99 })
    .withMessage("Part price must be at least 0 and no more than 999.99"),
  // Part category
  body("category"),
  // Part car makes
  body("carMakes"),
];

async function newPartPost(req, res) {
  const {
    partReference: referenceNumber,
    partPrice: price,
    category: categoryId,
    makes,
  } = req.body;

  // Always puts makeIds into an array
  const makeIds = [].concat(makes || []);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return await renderPartForm(
      req,
      res,
      true,
      {
        referenceNumber,
        category: { id: categoryId },
        price,
        makeIds: makeIds.map((id) => parseInt(id)),
      },
      errors.array()
    );
  }

  const partId = await db.insertPart(
    referenceNumber,
    categoryId,
    price,
    makeIds
  );
  res.redirect(`/parts/${partId}`);
}
async function updatePartGet(req, res) {
  let partId = req.query.part;
  // Only to let one part be updated, no switching between parts

  if (partId) {
    if (isNaN(partId)) {
      throw new CustomNotFoundError("Not an id");
    }
    const part = await db.getPart(partId);

    if (!part) {
      throw new CustomNotFoundError("Not an recognised id");
    }

    await renderPartForm(req, res, false, {
      referenceNumber: part.ref,
      category: { id: part.category },
      chosenMakes: part.car_makes,
      price: part.price,
      partId: part.id,
    });
  } else {
    throw new CustomNotFoundError("No recognised part");
  }
}

async function updatePartPost(req, res) {
  const {
    partReference: referenceNumber,
    partPrice: price,
    category: categoryId,
    makes,
    partId,
  } = req.body;

  // Always puts makeIds into an array
  const makeArray = [].concat(makes || []);
  const makeIds = makeArray.map((makeId) => parseInt(makeId));

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return await renderPartForm(
      req,
      res,
      false,
      {
        referenceNumber,
        category: { id: categoryId },
        price,
        makeIds: makeIds.map((id) => parseInt(id)),
        partId,
      },
      errors.array()
    );
  }

  // NOTE: ref earlier comment, technically this won't even come to pass with an incorrect id
  // in normal use due to any incorrect id being caught before being shown the form,
  // however it is checked anyway in queries.js

  await db.updatePart(partId, referenceNumber, categoryId, price, makeIds);

  res.redirect(`/parts/${partId}`);
}

async function partGet(req, res) {
  const { id: partId } = req.params;

  if (isNaN(partId)) {
    throw new CustomNotFoundError("Not an id");
  }

  const part = await db.getPart(partId);

  if (!part) {
    throw new CustomNotFoundError("No part found");
  }

  const updateLink = `/parts/update?part=${partId}`;

  // TODO: template now probably broken by changes to part query
  // Same in categoryController probably for searching for part by category

  res.render("template", {
    page: "part",
    title: part.ref,
    data: {
      part,
      updateLink,
    },
  });
}

async function deletePart(req, res) {
  const partId = req.params.id;

  if (isNaN(partId)) {
    throw new CustomNotFoundError("Not an id");
  }

  // Check part exists
  const part = await db.getPart(partId);
  if (!part) {
    throw new CustomNotFoundError("No part found");
  }

  await db.deletePart(partId);
  res.redirect("/");
}

// Passed as an array as the validations are essentially middleware that runs first
// The results of the validation is saved in req, which is in effect 'queried'
// by validationResult

module.exports = {
  newPartGet,
  newPartPost: [createPartValidator(), newPartPost],
  updatePartGet,
  updatePartPost: [createPartValidator(), updatePartPost],
  partGet,
  deletePart,
};
