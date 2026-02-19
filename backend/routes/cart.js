const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Book = require('../models/Book');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('user'));

// @route GET /api/cart
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.book');
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route POST /api/cart/add
router.post('/add', async (req, res) => {
  try {
    const { bookId, quantity = 1 } = req.body;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const user = await User.findById(req.user._id);
    const existingItem = user.cart.find(item => item.book.toString() === bookId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      user.cart.push({ book: bookId, quantity });
    }

    await user.save();
    const updatedUser = await User.findById(req.user._id).populate('cart.book');
    res.json({ message: 'Added to cart', cart: updatedUser.cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route PUT /api/cart/update
router.put('/update', async (req, res) => {
  try {
    const { bookId, quantity } = req.body;
    const user = await User.findById(req.user._id);
    const item = user.cart.find(i => i.book.toString() === bookId);
    
    if (!item) return res.status(404).json({ message: 'Item not in cart' });

    if (quantity <= 0) {
      user.cart = user.cart.filter(i => i.book.toString() !== bookId);
    } else {
      item.quantity = quantity;
    }

    await user.save();
    const updatedUser = await User.findById(req.user._id).populate('cart.book');
    res.json({ message: 'Cart updated', cart: updatedUser.cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route DELETE /api/cart/remove/:bookId
router.delete('/remove/:bookId', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter(i => i.book.toString() !== req.params.bookId);
    await user.save();
    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route DELETE /api/cart/clear
router.delete('/clear', async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { cart: [] });
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
