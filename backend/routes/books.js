const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const { protect, authorize } = require('../middleware/auth');

// @route GET /api/books - Get all books (public)
router.get('/', async (req, res) => {
  try {
    const { genre, author, search, sort, page = 1, limit = 12, minPrice, maxPrice } = req.query;
    
    let query = { isActive: true, stock: { $gt: 0 } };
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (genre) query.genre = { $in: [genre] };
    if (author) query.author = { $regex: author, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortOption = {};
    switch (sort) {
      case 'price_asc': sortOption = { price: 1 }; break;
      case 'price_desc': sortOption = { price: -1 }; break;
      case 'rating': sortOption = { 'ratings.average': -1 }; break;
      case 'newest': sortOption = { createdAt: -1 }; break;
      case 'popular': sortOption = { sold: -1 }; break;
      default: sortOption = { createdAt: -1 };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit))
      .populate('seller', 'name');

    res.json({
      books,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/books/featured
router.get('/featured', async (req, res) => {
  try {
    const books = await Book.find({ isActive: true, isFeatured: true }).limit(8).populate('seller', 'name');
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/books/genres
router.get('/genres', async (req, res) => {
  try {
    const genres = await Book.distinct('genre', { isActive: true });
    res.json(genres.flat().filter((v, i, a) => a.indexOf(v) === i));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/books/:id
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('seller', 'name email').populate('reviews.user', 'name');
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route POST /api/books/:id/review - Add review
router.post('/:id/review', protect, authorize('user'), async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const alreadyReviewed = book.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed this book' });

    book.reviews.push({
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment
    });
    book.updateRatings();
    await book.save();
    res.status(201).json({ message: 'Review added', ratings: book.ratings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
