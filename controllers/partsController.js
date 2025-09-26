const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");

// TODO: go over all error handling for both parts and categories

async function newPartGet(req, res) {
  // TODO: Will eventually need to make it so that neither parts nor
  // categories can be duplicated
  const initialCategories = await db.getCategories();
  const categories = initialCategories.filter(
    (category) => category.name !== "unspecified"
  );
  const makes = await db.getMakes();

  let category = req.query.category;
  if (category) {
    if (categories.includes(category)) {
      data.category = category;
    }
  }

  res.render("template", {
    page: "newPartForm",
    title: "Add a part",
    data: { categories, makes, category },
  });
}

async function newPartPost(req, res) {
  const {
    partRef: referenceNumber,
    partPrice: price,
    categorySelection: categoryId,
    makes,
  } = req.body;

  // Always puts makeIds into an array
  const makeIds = [].concat(makes || []);

  const partId = await db.insertPart(
    referenceNumber,
    categoryId,
    price,
    makeIds
  );
  res.redirect(`/parts/${partId}`);
}
async function updatePartGet(req, res) {
  const initialCategories = await db.getCategories();
  const categories = initialCategories.filter(
    (category) => category.name !== "unspecified"
  );
  const makes = await db.getMakes();

  let data;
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

    data = { categories, makes, part };
  } else {
    throw new CustomNotFoundError("No recognised part");
  }

  res.render("template", {
    page: "updatePartForm",
    title: "Update a part",
    data: data,
  });
}
async function updatePartPost(req, res) {
  const {
    referenceUpdate: referenceNumber,
    priceUpdate: price,
    categoryUpdate: categoryId,
    makes,
    partId,
  } = req.body;

  // Always puts makeIds into an array
  const makeArray = [].concat(makes || []);
  const makeIds = makeArray.map((makeId) => parseInt(makeId));

  // NOTE: ref earlier comment, technically this won't even come to pass with an incorrect id
  // in normal use due to any incorrect id being caught before being shown the form,
  // however is checked anyway in queries.js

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

module.exports = {
  newPartGet,
  newPartPost,
  updatePartGet,
  updatePartPost,
  partGet,
  deletePart,
};
