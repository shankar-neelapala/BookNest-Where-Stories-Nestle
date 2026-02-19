import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import BookCard from '../components/books/BookCard';

const GENRES = ['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Science Fiction', 'Biography', 'History', 'Self-Help', 'Fantasy', 'Thriller', 'Children', 'Comics'];

export default function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const genre = searchParams.get('genre') || '';
  const sort = searchParams.get('sort') || 'newest';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    setPage(1);
  }, [search, genre, sort, minPrice, maxPrice]);

  useEffect(() => {
    fetchBooks();
  }, [search, genre, sort, minPrice, maxPrice, page]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, sort });
      if (search) params.append('search', search);
      if (genre) params.append('genre', genre);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);

      const res = await API.get(`/books?${params}`);
      setBooks(res.data.books);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    setSearchParams(p);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">
            {search ? `Results for "${search}"` : genre ? `${genre} Books` : 'All Books'}
          </h1>
          <p className="text-gray-500 text-sm">{total} books found</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={sort} onChange={e => updateFilter('sort', e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="rating">Top Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden btn-secondary px-3 py-2 text-sm">Filters</button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'block' : 'hidden'} md:block w-full md:w-56 flex-shrink-0`}>
          <div className="card space-y-6 sticky top-20">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Genre</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="genre" checked={!genre} onChange={() => updateFilter('genre', '')} className="accent-primary-600"/>
                  <span className="text-sm">All Genres</span>
                </label>
                {GENRES.map(g => (
                  <label key={g} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="genre" checked={genre === g} onChange={() => updateFilter('genre', g)} className="accent-primary-600"/>
                    <span className="text-sm">{g}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Price Range</h3>
              <div className="space-y-2">
                <input type="number" value={minPrice} onChange={e => updateFilter('minPrice', e.target.value)}
                  placeholder="Min price" className="input-field text-sm py-1.5"/>
                <input type="number" value={maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)}
                  placeholder="Max price" className="input-field text-sm py-1.5"/>
              </div>
            </div>
            {(genre || search || minPrice || maxPrice) && (
              <button onClick={() => setSearchParams({})} className="text-primary-600 text-sm font-medium hover:text-primary-700">
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* Books Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-72 animate-pulse border border-gray-100"/>
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
              <p className="text-5xl mb-3">📚</p>
              <p className="text-gray-500 font-medium">No books found</p>
              <p className="text-gray-400 text-sm mt-1">Try different search terms or filters</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {books.map(book => <BookCard key={book._id} book={book} />)}
              </div>
              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} className="btn-secondary px-4 py-2 text-sm">← Prev</button>
                  <span className="flex items-center px-4 text-sm text-gray-600">Page {page} of {pages}</span>
                  <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages} className="btn-secondary px-4 py-2 text-sm">Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
