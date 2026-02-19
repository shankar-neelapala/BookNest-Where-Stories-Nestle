import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import BookCard from '../components/books/BookCard';

export default function Wishlist() {
  const { wishlist } = useCart();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">♡</div>
        <h2 className="text-xl font-semibold text-gray-700">Your wishlist is empty</h2>
        <p className="text-gray-400 mt-2">Save books you want to read later</p>
        <Link to="/books" className="btn-primary mt-6 inline-block">Browse Books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-serif font-bold text-gray-900 mb-6">♥ My Wishlist ({wishlist.length})</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {wishlist.map(book => <BookCard key={book._id} book={book} />)}
      </div>
    </div>
  );
}
