const pool = require("./pool");
const CustomNotFoundError = require("../errors/CustomNotFoundError");

// Categories

// TODO (?): Possibly search with id for category instead of name
// I am going to implement id searching from the start with parts

async function getCategories() {
  const { rows } = await pool.query(
    `
    SELECT name, id FROM categories ORDER BY 
      CASE WHEN name = 'unspecified' THEN 0 ELSE 1 END,
      name
    `
  );
  const categories = rows.map((row) => {
    const encodedName = encodeURIComponent(row.name);
    return { name: row.name, id: row.id, link: `/categories/${encodedName}` };
  });
  return categories;
}

async function insertCategory(newCategoryName) {
  await pool.query("INSERT INTO categories (name) VALUES ($1)", [
    newCategoryName,
  ]);
}

async function updateCategory(newCategoryName, categoryName) {
  await pool.query("UPDATE categories SET name = $1 WHERE name = $2", [
    newCategoryName,
    categoryName,
  ]);
}

async function getPartsByCategory(categoryName) {
  const { rows: categoryIds } = await pool.query(
    "SELECT id FROM categories WHERE name = $1",
    [categoryName]
  );
  const categoryId = categoryIds[0].id;

  const { rows } = await pool.query(
    `
    SELECT p.id, p.reference_number, p.price, cm.name AS car_make_name, cm.id AS car_make_id FROM parts AS p
    LEFT JOIN part_car_makes AS pcm ON p.id=pcm.part_id
    LEFT JOIN car_makes AS cm ON pcm.car_make_id=cm.id
    WHERE p.category_id=$1 ORDER BY p.reference_number
    `,
    [categoryId]
  );

  const parts = [];
  let part;
  let currentPart;

  rows.forEach((row) => {
    if (currentPart !== row.reference_number) {
      // If moved on to new part, add part to parts array and reset values
      // Add part
      if (currentPart) parts.push(part);
      // Reset
      currentPart = row.reference_number;
      part = {
        id: row.id,
        ref: row.reference_number,
        price: row.price,
        car_makes: [],
      };
    }

    // TODO: Changed this and so need to make sure everywhere it is used is updated
    part.car_makes.push({ id: row.car_make_id, name: row.car_make_name });
  });

  // Pushes the final part
  if (currentPart) parts.push(part);

  return parts;
}

async function deleteCategory(categoryId) {
  await pool.query("DELETE FROM categories WHERE id = $1", [categoryId]);
  return;
}

// Parts

async function getPart(id) {
  const { rows } = await pool.query(
    `
    SELECT p.id, p.reference_number, p.price, p.category_id, cm.name AS car_make_name, cm.id AS car_make_id FROM parts AS p
    LEFT JOIN part_car_makes AS pcm ON p.id=pcm.part_id
    LEFT JOIN car_makes AS cm ON pcm.car_make_id=cm.id
    WHERE p.id=$1
    `,
    [id]
  );

  if (!rows[0]) {
    return;
  }

  const part = {};
  rows.forEach((row, index) => {
    if (index === 0) {
      part.id = row.id;
      part.ref = row.reference_number;
      part.price = row.price;
      part.category = row.category_id;
      part.car_makes = [];
    }

    part.car_makes.push({ id: row.car_make_id, name: row.car_make_name });
  });

  return part;
}

async function insertPartCarMakes(partId, makeIds) {
  const values = [];
  const placeholders = makeIds
    .map((id, index) => {
      values.push(partId, id);
      const param = index * 2;
      return `($${param + 1}, $${param + 2})`;
    })
    .join(", ");

  const addMakeQuery = `INSERT INTO part_car_makes (part_id, car_make_id) VALUES ${placeholders}`;

  await pool.query(addMakeQuery, values);
}

// I think this and update works
async function insertPart(newReferenceNumber, categoryId, price, carMakeIds) {
  await pool.query(
    "INSERT INTO parts (reference_number, category_id, price) VALUES ($1, $2, $3)",
    [newReferenceNumber, categoryId, price]
  );

  const { rows: ids } = await pool.query(
    "SELECT id FROM parts WHERE reference_number = $1",
    [newReferenceNumber]
  );

  const newPartId = ids[0].id;

  if (carMakeIds[0]) {
    await insertPartCarMakes(newPartId, carMakeIds);
  }

  return newPartId;
}

async function updatePart(
  id,
  newReferenceNumber,
  newCategoryId,
  newPrice,
  newMakeIds
) {
  const { rowCount: updateCount } = await pool.query(
    "UPDATE parts SET reference_number = $1, category_id = $2, price = $3 WHERE id = $4",
    [newReferenceNumber, newCategoryId, newPrice, id]
  );

  if (updateCount < 0) {
    throw new CustomNotFoundError("No part to update");
  }

  const { rows: idRows } = await pool.query(
    "SELECT car_make_id FROM part_car_makes WHERE part_id = $1",
    [id]
  );

  const currentMakeIds = idRows.map((id) => id.car_make_id);
  const makesToRemove = currentMakeIds.filter((id) => !newMakeIds.includes(id));
  const makesToAdd = newMakeIds.filter((id) => !currentMakeIds.includes(id));

  if (makesToAdd.length > 0) await insertPartCarMakes(id, makesToAdd);

  const values = [id];
  const placeholders = makesToRemove
    .map((makeId, index) => {
      values.push(makeId);
      const param = index + 2; // Starts at 0 index, but needs to be $2 etc.
      return `car_make_id = $${param}`;
    })
    .join(" OR ");

  if (placeholders)
    await pool.query(
      `DELETE FROM part_car_makes WHERE part_id = $1 AND (${placeholders})`,
      values
    );
}

async function getParts() {
  const { rows } = await pool.query(
    "SELECT * FROM parts ORDER BY reference_number"
  );
  const parts = rows.map((row) => {
    return {
      id: row.id,
      referenceNumber: row.reference_number,
      categoryId: row.category_id,
      price: row.price,
    };
  });
  return parts;
}

async function deletePart(partId) {
  await pool.query("DELETE FROM parts WHERE id = $1", [partId]);
  return;
}

// Makes

async function getMakes() {
  const { rows } = await pool.query(
    "SELECT name, id FROM car_makes ORDER BY name"
  );
  const makes = rows.map((row) => {
    return { name: row.name, id: row.id };
  });
  return makes;
}

module.exports = {
  getCategories,
  insertCategory,
  updateCategory,
  getPartsByCategory,
  deleteCategory,

  getPart,
  insertPart,
  updatePart,
  getParts,
  deletePart,

  getMakes,
};
