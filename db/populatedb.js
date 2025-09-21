// dotenv config is required here as populatedb is not run off of
// app.js
require("dotenv").config();
const { Client } = require("pg");

// TODO: This still needs double checked
// TODO: Would like to use console args to switch
// between populating for local and db envs
// TODO: Need to insert car makes

// ON DELETE SET DEFAULT: means that the user really needs to
// set a category when adding a part, but if that category gets deleted
// the part will gain the 'unspecified' category.

const SQL = `
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR ( 255 )
);

INSERT INTO categories (name) VALUES ('unspecified');

INSERT INTO categories (name)
VALUES ('Brake Discs'),('Brake Pads'),
('Coil Springs'),('Filters'),('Wheel Bearings'),
('Brake Calipers'),('Spark Plugs'),('Glow Plugs'),
('Control Arms'),('Droplinks'),('Track Rod Ends'),
('Inner Tie Rods'),('Driveshafts'),('Ball Joints'),
('ABS Sensors'),('Timing Belt Kits'),('Fan Belts'),
('Idler Pulleys'),('Tensioners'),('Bushions'),
('Batteries'),('Exhausts')
;

CREATE TABLE IF NOT EXISTS parts (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    reference_number VARCHAR ( 255 ),
    price NUMERIC (5, 2),
    category_id INTEGER DEFAULT 1 REFERENCES categories(id)
        ON DELETE SET DEFAULT
);

CREATE TABLE IF NOT EXISTS car_makes (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR ( 255 )
);

INSERT INTO car_makes (name) 
VALUES ('Peugeot'),('Ford'),('Toyota'),('BMW'),('Audi'),
('Mercedes'),('Vauxhall'),('Volkswagen'),('Citroen'),
('Seat'),('Hyundai'),('Kia'),('Honda');

CREATE TABLE IF NOT EXISTS part_car_makes (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    part_id INTEGER REFERENCES parts(id) ON DELETE CASCADE,
    car_make_id INTEGER REFERENCES car_makes(id) ON DELETE CASCADE, 
    UNIQUE (part_id, car_make_id)
);

`;

async function main() {
  const client = new Client({
    connectionString: process.env.DB_URL,
    ssl: {
      rejectUnauthorized: false,
    },
  });
  await client.connect();
  await client.query(SQL);
  await client.end();
}

main();
