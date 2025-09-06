const pool = require("./pool");

// Categories

// TODO (?): Possibly search with id for category instead of name
// I am going to implement id searching from the start with parts

async function getCategories() {
  const { rows } = await pool.query("SELECT name FROM categories");
  const categories = rows.map((row) => {
    const encodedName = encodeURIComponent(row.name);
    return { name: row.name, link: `/categories/${encodedName}` };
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
    SELECT p.reference_number, p.price, cm.name AS car_make FROM parts AS p
    LEFT JOIN part_car_makes AS pcm ON p.id=pcm.part_id
    LEFT JOIN car_makes AS cm ON pcm.car_make_id=cm.id
    WHERE p.category_id=$1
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
        ref: row.reference_number,
        price: row.price,
        car_makes: [],
      };
    }

    part.car_makes.push(row.car_make);
  });

  // Pushes the final part
  if (currentPart) parts.push(part);

  return parts;
}

// Parts

async function getPart(id) {}
async function insertPart(newPartReference, price, category_id) {}
async function updatePart(id, newPartName) {}

module.exports = {
  getCategories,
  insertCategory,
  updateCategory,
  getPartsByCategory,

  getPart,
  insertPart,
  updatePart,
};
