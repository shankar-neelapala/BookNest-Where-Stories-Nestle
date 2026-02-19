const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Book = require('./models/Book');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/booknest';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Book.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Create admin
    const adminPass = await bcrypt.hash('demo123', 12);
    const admin = await User.create({
      name: 'BookNest Admin',
      email: 'admin@demo.com',
      password: adminPass,
      role: 'admin',
      isActive: true
    });

    // Create seller
    const sellerPass = await bcrypt.hash('demo123', 12);
    const seller = await User.create({
      name: 'BookWorld Seller',
      email: 'seller@demo.com',
      password: sellerPass,
      role: 'seller',
      isActive: true
    });

    // Create user
    const userPass = await bcrypt.hash('demo123', 12);
    await User.create({
      name: 'Sarah Reader',
      email: 'user@demo.com',
      password: userPass,
      role: 'user',
      isActive: true
    });

    console.log('👥 Created demo users');

    // Create books
    const booksData = [
      { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', description: 'A story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan, told by Nick Carraway.', price: 299, originalPrice: 499, genre: ['Fiction', 'Classic'], publisher: 'Scribner', publishedYear: 1925, pages: 180, stock: 50, sold: 120, isFeatured: true, ratings: { average: 4.5, count: 230 }, coverImage: 'https://covers.openlibrary.org/b/id/8432209-L.jpg' },
      { title: 'To Kill a Mockingbird', author: 'Harper Lee', description: 'A powerful story of racial injustice and loss of innocence through the eyes of a young girl in the American South.', price: 349, originalPrice: 599, genre: ['Fiction', 'Classic'], publisher: 'J. B. Lippincott & Co.', publishedYear: 1960, pages: 281, stock: 35, sold: 95, isFeatured: true, ratings: { average: 4.8, count: 180 }, coverImage: 'https://covers.openlibrary.org/b/id/8739161-L.jpg' },
      { title: '1984', author: 'George Orwell', description: 'A dystopian social science fiction novel about a totalitarian society where Big Brother watches every move you make.', price: 279, originalPrice: 449, genre: ['Fiction', 'Science Fiction', 'Dystopian'], publisher: 'Secker & Warburg', publishedYear: 1949, pages: 328, stock: 60, sold: 200, isFeatured: true, ratings: { average: 4.7, count: 310 }, coverImage: 'https://covers.openlibrary.org/b/id/8432209-L.jpg' },
      { title: 'Sapiens', author: 'Yuval Noah Harari', description: 'A brief history of humankind, exploring how Homo sapiens came to dominate Earth and examining the myths that helped us achieve this.', price: 499, originalPrice: 799, genre: ['Non-Fiction', 'History'], publisher: 'Harper', publishedYear: 2011, pages: 443, stock: 40, sold: 150, isFeatured: true, ratings: { average: 4.6, count: 275 }, coverImage: 'https://covers.openlibrary.org/b/id/8739161-L.jpg' },
      { title: 'Harry Potter and the Philosopher\'s Stone', author: 'J.K. Rowling', description: 'The first book in the magical series about a young boy who discovers he is a wizard and is invited to study at Hogwarts School.', price: 399, originalPrice: 599, genre: ['Fiction', 'Fantasy', 'Children'], publisher: 'Bloomsbury', publishedYear: 1997, pages: 223, stock: 80, sold: 300, isFeatured: true, ratings: { average: 4.9, count: 420 }, coverImage: 'https://covers.openlibrary.org/b/id/8432209-L.jpg' },
      { title: 'The Alchemist', author: 'Paulo Coelho', description: 'A philosophical novel about a young Andalusian shepherd who dreams of finding a worldly treasure located near the Egyptian pyramids.', price: 249, originalPrice: 399, genre: ['Fiction', 'Self-Help'], publisher: 'HarperOne', publishedYear: 1988, pages: 197, stock: 55, sold: 180, ratings: { average: 4.4, count: 290 }, coverImage: 'https://covers.openlibrary.org/b/id/8739161-L.jpg' },
      { title: 'Atomic Habits', author: 'James Clear', description: 'An easy and proven way to build good habits and break bad ones. Transform your life with tiny changes that create remarkable results.', price: 449, originalPrice: 699, genre: ['Non-Fiction', 'Self-Help'], publisher: 'Avery', publishedYear: 2018, pages: 319, stock: 45, sold: 220, isFeatured: true, ratings: { average: 4.7, count: 350 }, coverImage: 'https://covers.openlibrary.org/b/id/8432209-L.jpg' },
      { title: 'The Silent Patient', author: 'Alex Michaelides', description: 'A famous painter shoots her husband five times and then never speaks another word. A criminal psychotherapist is determined to uncover her motive.', price: 379, originalPrice: 599, genre: ['Fiction', 'Mystery', 'Thriller'], publisher: 'Celadon Books', publishedYear: 2019, pages: 336, stock: 30, sold: 110, ratings: { average: 4.5, count: 200 }, coverImage: 'https://covers.openlibrary.org/b/id/8739161-L.jpg' },
    ];

    for (const bookData of booksData) {
      await Book.create({ ...bookData, seller: seller._id });
    }

    console.log(`📚 Created ${booksData.length} sample books`);
    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Demo Credentials:');
    console.log('   Admin:  admin@demo.com / demo123');
    console.log('   Seller: seller@demo.com / demo123');
    console.log('   User:   user@demo.com / demo123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
