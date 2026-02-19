import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[1,2,3,4,5].map(s => (
      <span key={s} className={`text-sm ${s <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
    ))}
    <span className="text-xs text-gray-500 ml-1">({rating || 0})</span>
  </div>
);

export default function BookCard({ book }) {
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const discount = book.originalPrice > book.price
    ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
    : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
      {/* Cover */}
      <div className="relative h-56 bg-gradient-to-br from-primary-100 to-primary-200 overflow-hidden">
        {book.coverImage ? (
          <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4">
            <span className="text-5xl mb-2">📖</span>
            <span className="text-xs text-center text-primary-700 font-medium line-clamp-2">{book.title}</span>
          </div>
        )}
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
            -{discount}%
          </span>
        )}
        {book.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-semibold">Out of Stock</span>
          </div>
        )}
        {user?.role === 'user' && (
          <button onClick={() => toggleWishlist(book._id)}
            className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isInWishlist(book._id) ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-600 hover:bg-red-50'}`}>
            {isInWishlist(book._id) ? '♥' : '♡'}
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex flex-wrap gap-1 mb-2">
          {book.genre?.slice(0, 2).map(g => (
            <span key={g} className="badge bg-primary-50 text-primary-700">{g}</span>
          ))}
        </div>
        <Link to={`/books/${book._id}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-1 hover:text-primary-600 transition-colors">{book.title}</h3>
        </Link>
        <p className="text-sm text-gray-500 mt-0.5">by {book.author}</p>
        <StarRating rating={book.ratings?.average} />

        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-lg font-bold text-primary-700">₹{book.price}</span>
            {book.originalPrice > book.price && (
              <span className="text-sm text-gray-400 line-through ml-2">₹{book.originalPrice}</span>
            )}
          </div>
          {user?.role === 'user' && book.stock > 0 && (
            <button onClick={() => addToCart(book._id)}
              className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
              Add to Cart
            </button>
          )}
          {!user && (
            <Link to="/login" className="text-primary-600 hover:text-primary-700 text-sm font-medium">Login to Buy</Link>
          )}
        </div>
      </div>
    </div>
  );
}
