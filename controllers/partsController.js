const db = require("../db/queries");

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
      // TODO: Maybe should be an error or something instead and on a different page?
      res.render("template", {
        page: "notFound",
        title: "Not found",
        data: "",
      });
      return;
    }
    const part = await db.getPart(partId);
    data = { categories, makes, part };
  } else {
    res.render("template", {
      page: "notFound",
      title: "Not found",
      data: "",
    });
    return;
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

  await db.updatePart(partId, referenceNumber, categoryId, price, makeIds);

  res.redirect(`/parts/${partId}`);
}
async function partGet(req, res) {
  const { id: partId } = req.params;
  const part = await db.getPart(partId);
  // TODO: need more effective error catching in db queries
  // for times like this when I want to see if a given id
  // actually matches up to a part
  if (!part) {
    res.render("template", {
      page: "notFound",
      title: "Page not found",
      data: "",
    });
    return;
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
