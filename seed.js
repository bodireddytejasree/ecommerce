// seed.js
// Run with: npm run seed
// Populates products in data/db.json (only if it's currently empty).

const store = require('./store');

const data = store.load();

if (data.products.length > 0) {
  console.log(`Products already exist (${data.products.length}) — skipping seed.`);
  process.exit(0);
}

// Real product photos from Unsplash (free to use under the Unsplash License),
// sized/cropped via Unsplash's image params.
function unsplash(photoId) {
  return `https://images.unsplash.com/photo-${photoId}?w=400&h=300&fit=crop&auto=format&q=60`;
}

const products = [
  {
    name: 'Wireless Headphones',
    description: 'Over-ear Bluetooth headphones with noise cancellation and 30-hour battery life.',
    price: 59.99,
    image_url: unsplash('1567928513899-997d98489fbd'),
    stock: 25
  },
  {
    name: 'Mechanical Keyboard',
    description: 'Tactile mechanical keyboard with RGB backlighting and hot-swappable switches.',
    price: 89.5,
    image_url: unsplash('1545112719-ce81d7de0b71'),
    stock: 15
  },
  {
    name: 'Smart Water Bottle',
    description: 'Insulated bottle that tracks your hydration and glows to remind you to drink.',
    price: 34.0,
    image_url: unsplash('1544003484-3cd181d17917'),
    stock: 40
  },
  {
    name: 'Canvas Backpack',
    description: 'Durable canvas backpack with a padded laptop sleeve and multiple pockets.',
    price: 45.75,
    image_url: unsplash('1622560480605-d83c853bc5c3'),
    stock: 20
  },
  {
    name: 'Desk Lamp',
    description: 'Adjustable LED desk lamp with three brightness settings and USB charging port.',
    price: 27.99,
    image_url: unsplash('1605194004886-56d82f482d53'),
    stock: 30
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight running shoes with breathable mesh and cushioned soles.',
    price: 72.0,
    image_url: unsplash('1562183241-b937e95585b6'),
    stock: 18
  }
];

for (const p of products) {
  const id = store.nextId(data, 'products');
  data.products.push({ id, ...p });
}

store.save(data);
console.log(`Seeded ${products.length} products.`);
