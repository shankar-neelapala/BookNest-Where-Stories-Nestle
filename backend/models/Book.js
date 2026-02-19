const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: String,
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: String
}, { timestamps: true });

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  originalPrice: {
    type: Number,
    default: 0
  },
  genre: {
    type: [String],
    required: [true, 'Genre is required']
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true
  },
  publisher: String,
  publishedYear: Number,
  pages: Number,
  language: {
    type: String,
    default: 'English'
  },
  coverImage: {
    type: String,
    default: ''
  },
  images: [String],
  stock: {
    type: Number,
    default: 0,
    min: 0
  },
  sold: {
    type: Number,
    default: 0
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  reviews: [reviewSchema],
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  tags: [String]
}, { timestamps: true });

// Update average rating when reviews change
bookSchema.methods.updateRatings = function() {
  if (this.reviews.length === 0) {
    this.ratings = { average: 0, count: 0 };
  } else {
    const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
    this.ratings = {
      average: Math.round((sum / this.reviews.length) * 10) / 10,
      count: this.reviews.length
    };
  }
};

module.exports = mongoose.model('Book', bookSchema);
