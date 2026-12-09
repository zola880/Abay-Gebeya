// backend/seed/seed.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const User = require('../models/User');
const Shop = require('../models/Shop');
const Product = require('../models/Product');

dotenv.config();

const categories = [
  { name: 'Fashion & Apparel', slug: 'fashion-apparel', icon: '👕' },
  { name: 'Electronics', slug: 'electronics', icon: '📱' },
  { name: 'Home & Living', slug: 'home-living', icon: '🏠' },
  { name: 'Beauty & Personal Care', slug: 'beauty-personal-care', icon: '💄' },
  { name: 'Sports & Outdoors', slug: 'sports-outdoors', icon: '⚽' },
  { name: 'Health & Wellness', slug: 'health-wellness', icon: '🧴' },
  { name: 'Groceries', slug: 'groceries', icon: '🛒' },
  { name: 'Books & Media', slug: 'books-media', icon: '📚' },
  { name: 'Automotive', slug: 'automotive', icon: '🚗' },
];

const demoShops = [
  {
    name: 'Royal Fashion', logo: '👑',
    category: 'Fashion & Apparel', rating: 4.8, email: 'owner1@abay.et',
    description: 'Premium clothing, shoes and accessories for the whole family, in the heart of Bahir Dar.',
    street: 'Near Tana Hotel, Kebele 02', coords: [37.395, 11.595],
    products: [
      { name: 'Running Sneakers', price: 4500, stock: 25, img: '/images/fc-sneaker.jpg', desc: 'Lightweight everyday sneakers with cushioned sole.' },
      { name: 'Classic Cotton Shirt', price: 1200, stock: 40, img: '/images/cat-fashion.jpg', desc: 'Breathable cotton shirt, multiple colors.' },
      { name: 'Leather Handbag', price: 3800, stock: 15, img: '/images/fc-bag.jpg', desc: 'Genuine leather handbag with gold fittings.' },
    ],
  },
  {
    name: 'Tech World', logo: 'T',
    category: 'Electronics', rating: 4.7, email: 'owner2@abay.et',
    description: 'Phones, laptops, audio and accessories — genuine products with warranty in Bahir Dar.',
    street: 'Piazza Area, Kebele 01', coords: [37.410, 11.600],
    products: [
      { name: 'Wireless Headphones', price: 2600, stock: 30, img: '/images/fc-headphones.jpg', desc: 'Noise-isolating wireless headphones, 20h battery.' },
      { name: 'Smartphone X15', price: 18500, stock: 12, img: '/images/cat-electronics.jpg', desc: '6.5" display, 128GB storage, dual SIM.' },
      { name: 'UltraBook 14', price: 42000, stock: 6, img: '/images/shop-2.jpg', desc: 'Slim laptop for work and study, 16GB RAM.' },
    ],
  },
  {
    name: 'Dream Home', logo: '🏠',
    category: 'Home & Living', rating: 4.9, email: 'owner3@abay.et',
    description: 'Furniture and home décor that makes every Bahir Dar house feel like home.',
    street: 'Bahir Dar Bridge Road, Kebele 03', coords: [37.385, 11.588],
    products: [
      { name: 'Modern Sofa', price: 28000, stock: 8, img: '/images/cat-home.jpg', desc: 'Three-seater sofa with washable covers.' },
      { name: 'Cozy Living Set', price: 15500, stock: 10, img: '/images/shop-3.jpg', desc: 'Armchair + side table + lamp bundle.' },
    ],
  },
  {
    name: 'Beauty Zone', logo: '🪷',
    category: 'Beauty & Personal Care', rating: 4.8, email: 'owner4@abay.et',
    description: 'Cosmetics, skincare and personal care from trusted brands, delivered in Bahir Dar.',
    street: 'Mega Plaza, Kebele 04', coords: [37.402, 11.592],
    products: [
      { name: 'Makeup Kit', price: 2200, stock: 35, img: '/images/cat-beauty.jpg', desc: 'Complete everyday makeup kit.' },
      { name: 'Skincare Set', price: 1800, stock: 28, img: '/images/shop-4.jpg', desc: 'Cleanser, toner and moisturizer set.' },
      { name: 'Vitamin C Serum', price: 950, stock: 50, img: '/images/cat-wellness.jpg', desc: 'Brightening serum for all skin types.' },
    ],
  },
];

const catSlugFor = (cat) =>
  cat === 'Fashion & Apparel' ? 'fashion-apparel' :
  cat === 'Electronics' ? 'electronics' :
  cat === 'Home & Living' ? 'home-living' : 'beauty-personal-care';

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    await Category.deleteMany({});
    const cats = await Category.insertMany(categories);
    const catBySlug = {};
    cats.forEach((c) => { catBySlug[c.slug] = c._id; });
    console.log('Categories seeded.');

    const adminExists = await User.findOne({ email: 'admin@abaygebeya.et' });
    if (!adminExists) {
      await User.create({ name: 'Super Admin', email: 'admin@abaygebeya.et', password: 'admin123456', role: 'admin' });
      console.log('Admin created: admin@abaygebeya.et / admin123456');
    }

    for (const spec of demoShops) {
      let owner = await User.findOne({ email: spec.email });
      if (!owner) {
        owner = await User.create({ name: `${spec.name} Owner`, email: spec.email, password: '123456', role: 'shop_owner' });
      }

      let shop = await Shop.findOne({ name: spec.name });
      if (!shop) {
        shop = await Shop.create({
          owner: owner._id,
          name: spec.name,
          logo: spec.logo,
          description: spec.description,
          category: spec.category,
          phone: '0911000000',
          email: spec.email,
          address: { street: spec.street, city: 'Bahir Dar' },
          location: { type: 'Point', coordinates: spec.coords },
          approvalStatus: 'approved',
          rating: spec.rating,
          totalReviews: 210,
        });
      } else if (shop.logo !== spec.logo) {
        shop.logo = spec.logo;
        await shop.save();
      }

      await Product.deleteMany({ shop: shop._id });
      await Product.create(
        spec.products.map((p) => ({
          shop: shop._id,
          name: p.name,
          description: p.desc,
          category: catBySlug[catSlugFor(spec.category)],
          price: p.price,
          stock: p.stock,
          images: [{ url: p.img, public_id: 'local' }],
        }))
      );
      console.log(`Shop seeded: ${spec.name} (${spec.products.length} products)`);
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();