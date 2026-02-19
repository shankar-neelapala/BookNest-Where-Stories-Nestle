import { useState, useEffect } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const GENRES = ['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Science Fiction', 'Biography', 'History', 'Self-Help', 'Fantasy', 'Thriller', 'Children', 'Comics'];

const emptyBook = { title: '', author: '', description: '', price: '', originalPrice: '', genre: [], stock: '', publisher: '', publishedYear: '', pages: '', language: 'English', coverImage: '', isbn: '' };

export default function SellerDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [books, setBooks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [form, setForm] = useState(emptyBook);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchBooks();
  }, []);

  const fetchStats = () => API.get('/seller/stats').then(res => setStats(res.data)).catch(() => {});
  const fetchBooks = () => API.get('/seller/books').then(res => setBooks(res.data)).catch(() => {});

  const openEdit = (book) => {
    setEditBook(book);
    setForm({ ...book, genre: book.genre || [] });
    setShowForm(true);
  };

  const openNew = () => {
    setEditBook(null);
    setForm(emptyBook);
    setShowForm(true);
  };

  const handleGenreToggle = (g) => {
    setForm(f => ({
      ...f,
      genre: f.genre.includes(g) ? f.genre.filter(x => x !== g) : [...f.genre, g]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editBook) {
        await API.put(`/seller/books/${editBook._id}`, form);
        toast.success('Book updated!');
      } else {
        await API.post('/seller/books', form);
        toast.success('Book added!');
      }
      setShowForm(false);
      fetchBooks();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save book');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this book?')) return;
    try {
      await API.delete(`/seller/books/${id}`);
      toast.success('Book deleted');
      fetchBooks();
      fetchStats();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">🏪 Seller Dashboard</h1>
          <p className="text-gray-500 text-sm">Manage your books and track performance</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add Book</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {['overview', 'books'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Books', value: stats.totalBooks, icon: '📚', color: 'bg-blue-50 text-blue-600' },
              { label: 'Total Sold', value: stats.totalSold, icon: '📦', color: 'bg-green-50 text-green-600' },
              { label: 'In Stock', value: stats.totalStock, icon: '🏷️', color: 'bg-yellow-50 text-yellow-600' },
              { label: 'Revenue', value: `₹${stats.revenue}`, icon: '💰', color: 'bg-purple-50 text-purple-600' },
            ].map(stat => (
              <div key={stat.label} className="card">
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${stat.color} text-xl mb-3`}>{stat.icon}</div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'books' && (
        <div>
          {books.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
              <p className="text-4xl mb-3">📚</p>
              <p className="text-gray-500">No books listed yet.</p>
              <button onClick={openNew} className="btn-primary mt-4">Add Your First Book</button>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['Book', 'Genre', 'Price', 'Stock', 'Sold', 'Status', 'Actions'].map(h => (
                        <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {books.map(book => (
                      <tr key={book._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-10 bg-primary-100 rounded flex items-center justify-center flex-shrink-0">
                              {book.coverImage ? <img src={book.coverImage} alt="" className="w-full h-full object-cover rounded"/> : <span className="text-sm">📖</span>}
                            </div>
                            <div>
                              <p className="font-medium text-sm line-clamp-1">{book.title}</p>
                              <p className="text-xs text-gray-400">{book.author}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3"><span className="badge bg-primary-50 text-primary-700 text-xs">{book.genre?.[0]}</span></td>
                        <td className="px-4 py-3 text-sm font-medium">₹{book.price}</td>
                        <td className="px-4 py-3 text-sm">{book.stock}</td>
                        <td className="px-4 py-3 text-sm">{book.sold}</td>
                        <td className="px-4 py-3">
                          <span className={`badge ${book.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {book.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(book)} className="text-primary-600 hover:text-primary-700 text-sm font-medium">Edit</button>
                            <button onClick={() => handleDelete(book._id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Book Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-screen overflow-y-auto my-4">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">{editBook ? 'Edit Book' : 'Add New Book'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Title *</label>
                  <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Author *</label>
                  <input value={form.author} onChange={e => setForm({...form, author: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">ISBN</label>
                  <input value={form.isbn} onChange={e => setForm({...form, isbn: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Price (₹) *</label>
                  <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Original Price (₹)</label>
                  <input type="number" value={form.originalPrice} onChange={e => setForm({...form, originalPrice: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Stock *</label>
                  <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Pages</label>
                  <input type="number" value={form.pages} onChange={e => setForm({...form, pages: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Publisher</label>
                  <input value={form.publisher} onChange={e => setForm({...form, publisher: e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Year</label>
                  <input type="number" value={form.publishedYear} onChange={e => setForm({...form, publishedYear: e.target.value})} className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Cover Image URL</label>
                  <input value={form.coverImage} onChange={e => setForm({...form, coverImage: e.target.value})} className="input-field" placeholder="https://..." />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Genres *</label>
                  <div className="flex flex-wrap gap-2">
                    {GENRES.map(g => (
                      <button type="button" key={g} onClick={() => handleGenreToggle(g)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${form.genre.includes(g) ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 text-gray-600 hover:border-primary-300'}`}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Description *</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input-field" rows={4} required />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="btn-primary flex-1 py-2.5">
                  {loading ? 'Saving...' : editBook ? 'Update Book' : 'Add Book'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary px-6">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
