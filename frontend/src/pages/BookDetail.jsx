import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const StarRating = ({ rating, interactive, onRate }) => (
  <div className="flex items-center gap-1">
    {[1,2,3,4,5].map(s => (
      <button key={s} onClick={() => onRate && onRate(s)}
        className={`text-xl ${s <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'} ${onRate ? 'hover:text-yellow-400 cursor-pointer' : 'cursor-default'} transition-colors`}>
        ★
      </button>
    ))}
  </div>
);

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  useEffect(() => {
    API.get(`/books/${id}`)
      .then(res => { setBook(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => addToCart(book._id, qty);

  const handleReview = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    try {
      await API.post(`/books/${id}/review`, reviewForm);
      toast.success('Review submitted!');
      const res = await API.get(`/books/${id}`);
      setBook(res.data);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-16 text-center"><div className="animate-spin text-4xl">⏳</div></div>;
  if (!book) return <div className="max-w-5xl mx-auto px-4 py-16 text-center"><p className="text-gray-500">Book not found</p></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid md:grid-cols-5 gap-0">
          {/* Cover */}
          <div className="md:col-span-2 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center p-8 min-h-80">
            {book.coverImage ? (
              <img src={book.coverImage} alt={book.title} className="w-48 h-64 object-cover rounded-xl shadow-lg" />
            ) : (
              <div className="text-center">
                <div className="text-8xl">📖</div>
                <p className="mt-3 text-primary-800 font-medium">{book.title}</p>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="md:col-span-3 p-8">
            <div className="flex flex-wrap gap-2 mb-3">
              {book.genre?.map(g => <span key={g} className="badge bg-primary-50 text-primary-700">{g}</span>)}
            </div>
            <h1 className="text-2xl font-serif font-bold text-gray-900">{book.title}</h1>
            <p className="text-gray-600 mt-1">by <span className="font-medium text-primary-700">{book.author}</span></p>
            
            <div className="flex items-center gap-3 mt-2">
              <StarRating rating={book.ratings?.average} />
              <span className="text-sm text-gray-500">{book.ratings?.count || 0} reviews</span>
            </div>

            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-3xl font-bold text-primary-700">₹{book.price}</span>
              {book.originalPrice > book.price && (
                <>
                  <span className="text-lg text-gray-400 line-through">₹{book.originalPrice}</span>
                  <span className="text-green-600 text-sm font-medium">
                    {Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)}% off
                  </span>
                </>
              )}
            </div>

            <p className="text-gray-600 mt-4 text-sm leading-relaxed">{book.description}</p>

            <div className="grid grid-cols-2 gap-3 mt-4 text-sm text-gray-600">
              {book.publisher && <div><span className="font-medium">Publisher:</span> {book.publisher}</div>}
              {book.publishedYear && <div><span className="font-medium">Year:</span> {book.publishedYear}</div>}
              {book.pages && <div><span className="font-medium">Pages:</span> {book.pages}</div>}
              {book.language && <div><span className="font-medium">Language:</span> {book.language}</div>}
              <div><span className="font-medium">Stock:</span> {book.stock > 0 ? `${book.stock} available` : <span className="text-red-500">Out of stock</span>}</div>
            </div>

            {user?.role === 'user' && book.stock > 0 && (
              <div className="flex items-center gap-3 mt-6">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button onClick={() => setQty(q => Math.max(1, q-1))} className="px-3 py-2 hover:bg-gray-100 rounded-l-lg">−</button>
                  <span className="px-4 py-2 text-sm font-medium">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(book.stock, q+1))} className="px-3 py-2 hover:bg-gray-100 rounded-r-lg">+</button>
                </div>
                <button onClick={handleAddToCart} className="btn-primary flex-1">🛒 Add to Cart</button>
                <button onClick={() => toggleWishlist(book._id)}
                  className={`px-4 py-2 rounded-lg border transition-colors ${isInWishlist(book._id) ? 'bg-red-50 border-red-200 text-red-500' : 'border-gray-300 text-gray-600 hover:border-red-200 hover:text-red-500'}`}>
                  {isInWishlist(book._id) ? '♥' : '♡'}
                </button>
              </div>
            )}
            {!user && (
              <Link to="/login" className="btn-primary mt-6 inline-block">Login to Purchase</Link>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-xl font-serif font-bold text-gray-900 mb-6">Reviews ({book.ratings?.count || 0})</h2>

        {user?.role === 'user' && (
          <form onSubmit={handleReview} className="mb-8 bg-primary-50 rounded-xl p-4">
            <h3 className="font-medium mb-3">Write a Review</h3>
            <StarRating rating={reviewForm.rating} onRate={r => setReviewForm({...reviewForm, rating: r})} />
            <textarea value={reviewForm.comment} onChange={e => setReviewForm({...reviewForm, comment: e.target.value})}
              className="input-field mt-3" rows={3} placeholder="Share your thoughts..." />
            <button type="submit" disabled={reviewLoading} className="btn-primary mt-3 text-sm">
              {reviewLoading ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {book.reviews?.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-4">
            {book.reviews?.map((review, i) => (
              <div key={i} className="border-b border-gray-100 last:border-0 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm">
                    {review.userName?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{review.userName}</p>
                    <StarRating rating={review.rating} />
                  </div>
                  <span className="ml-auto text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                {review.comment && <p className="mt-2 text-sm text-gray-600 ml-11">{review.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
