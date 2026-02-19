import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import BookCard from '../components/books/BookCard';

const GENRES = ['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Science Fiction', 'Biography', 'History', 'Self-Help', 'Fantasy', 'Thriller'];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      API.get('/books/featured').catch(() => ({ data: [] })),
      API.get('/books?limit=8&sort=newest').catch(() => ({ data: { books: [] } }))
    ]).then(([feat, newArr]) => {
      setFeatured(feat.data);
      setNewArrivals(newArr.data.books || []);
      setLoading(false);
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/books?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-nest-brown via-primary-800 to-primary-900 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-primary-300 text-sm font-medium uppercase tracking-widest mb-3">Welcome to</p>
          <h1 className="text-5xl md:text-6xl font-serif font-bold mb-4">📚 BookNest</h1>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Where Stories Nestle — Your digital literary haven for discovering, purchasing, and treasuring great books.
          </p>
          <form onSubmit={handleSearch} className="flex max-w-lg mx-auto gap-2">
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search for books, authors, genres..."
              className="flex-1 px-4 py-3 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-300"/>
            <button type="submit" className="bg-primary-500 hover:bg-primary-400 px-6 py-3 rounded-xl font-medium transition-colors">
              Search
            </button>
          </form>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {GENRES.slice(0, 6).map(g => (
              <Link key={g} to={`/books?genre=${g}`}
                className="bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-1.5 rounded-full text-sm transition-colors">
                {g}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="bg-primary-600 text-white py-4">
        <div className="max-w-7xl mx-auto px-4 flex justify-center gap-12 text-sm">
          <div className="text-center"><div className="text-2xl font-bold">10K+</div><div className="text-white/70">Books</div></div>
          <div className="text-center"><div className="text-2xl font-bold">5K+</div><div className="text-white/70">Readers</div></div>
          <div className="text-center"><div className="text-2xl font-bold">500+</div><div className="text-white/70">Sellers</div></div>
          <div className="text-center"><div className="text-2xl font-bold">50+</div><div className="text-white/70">Genres</div></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Featured */}
        {featured.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-serif font-bold text-gray-900">⭐ Featured Books</h2>
                <p className="text-gray-500 text-sm mt-1">Handpicked selections you'll love</p>
              </div>
              <Link to="/books" className="text-primary-600 hover:text-primary-700 font-medium text-sm">View All →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.slice(0, 4).map(book => <BookCard key={book._id} book={book} />)}
            </div>
          </section>
        )}

        {/* New Arrivals */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-serif font-bold text-gray-900">🆕 New Arrivals</h2>
              <p className="text-gray-500 text-sm mt-1">Fresh off the shelves</p>
            </div>
            <Link to="/books?sort=newest" className="text-primary-600 hover:text-primary-700 font-medium text-sm">View All →</Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-72 animate-pulse border border-gray-100" />
              ))}
            </div>
          ) : newArrivals.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {newArrivals.map(book => <BookCard key={book._id} book={book} />)}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
              <p className="text-4xl mb-3">📚</p>
              <p className="text-gray-500">No books listed yet. Be the first seller!</p>
              <Link to="/register" className="btn-primary mt-4 inline-block">Become a Seller</Link>
            </div>
          )}
        </section>

        {/* Browse by Genre */}
        <section>
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">📂 Browse by Genre</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {GENRES.map((genre, i) => {
              const icons = ['📖', '💡', '🔍', '💕', '🚀', '👤', '🏛️', '🌟', '🧙', '😱'];
              return (
                <Link key={genre} to={`/books?genre=${genre}`}
                  className="bg-white hover:bg-primary-50 border border-gray-100 hover:border-primary-200 rounded-xl p-4 text-center transition-all group">
                  <div className="text-3xl mb-2">{icons[i] || '📚'}</div>
                  <div className="text-sm font-medium text-gray-700 group-hover:text-primary-700">{genre}</div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
