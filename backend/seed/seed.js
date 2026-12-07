const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');

// Fixed path to find the .env file in the current directory
dotenv.config(); 

const categories = [
  { name: 'Fashion & Apparel', slug: 'fashion-apparel', icon: '👕' },
  { name: 'Electronics', slug: 'electronics', icon: '📱' },
  { name: 'Home & Living', slug: 'home-living', icon: '🏠' },
  { name: 'Beauty & Personal Care', slug: 'beauty-personal-care', icon: '💄' },
  { name: 'Sports & Outdoors', slug: 'sports-outdoors', icon: '⚽' },
  { name: 'Groceries', slug: 'groceries', icon: '🛒' },
  { name: 'Books & Media', slug: 'books-media', icon: '📚' },
  { name: 'Automotive', slug: 'automotive', icon: '🚗' },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    await Category.deleteMany({});
    console.log('Categories cleared.');

    await Category.insertMany(categories);
    console.log('Categories seeded successfully!');

    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
