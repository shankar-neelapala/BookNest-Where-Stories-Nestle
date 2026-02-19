const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// All seller routes require authentication and seller role
router.use(protect, authorize('seller'));

// @route GET /api/seller/books - Get seller's books
router.get('/books', async (req, res) => {
  try {
    const books = await Book.find({ seller: req.user._id }).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route POST /api/seller/books - Create book
router.post('/books', async (req, res) => {
  try {
    const book = await Book.create({ ...req.body, seller: req.user._id });
    res.status(201).json({ message: 'Book created', book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route PUT /api/seller/books/:id - Update book
router.put('/books/:id', async (req, res) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, seller: req.user._id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    Object.assign(book, req.body);
    await book.save();
    res.json({ message: 'Book updated', book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route DELETE /api/seller/books/:id - Delete book
router.delete('/books/:id', async (req, res) => {
  try {
    const book = await Book.findOneAndDelete({ _id: req.params.id, seller: req.user._id });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/seller/stats
router.get('/stats', async (req, res) => {
  try {
    const books = await Book.find({ seller: req.user._id });
    const bookIds = books.map(b => b._id);
    
    const totalBooks = books.length;
    const totalStock = books.reduce((sum, b) => sum + b.stock, 0);
    const totalSold = books.reduce((sum, b) => sum + b.sold, 0);
    
    // Get orders containing seller's books
    const orders = await Order.find({
      'items.book': { $in: bookIds },
      orderStatus: { $ne: 'cancelled' }
    });

    let revenue = 0;
    orders.forEach(order => {
      order.items.forEach(item => {
        if (bookIds.some(id => id.toString() === item.book.toString())) {
          revenue += item.price * item.quantity;
        }
      });
    });

    res.json({ totalBooks, totalStock, totalSold, totalOrders: orders.length, revenue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
