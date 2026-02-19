import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'seller') return '/seller';
    return '/profile';
  };

  return (
    <nav className="bg-nest-brown text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="text-xl font-serif font-bold text-primary-300">BookNest</span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search books, authors..."
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-white/70 hover:text-white">
                🔍
              </button>
            </div>
          </form>

          {/* Right section */}
          <div className="flex items-center gap-4">
            <Link to="/books" className="hidden md:block text-sm text-white/80 hover:text-white transition-colors">Browse</Link>
            
            {user?.role === 'user' && (
              <>
                <Link to="/wishlist" className="relative text-white/80 hover:text-white">
                  <span className="text-xl">♡</span>
                </Link>
                <Link to="/cart" className="relative text-white/80 hover:text-white">
                  <span className="text-xl">🛒</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {user ? (
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5 text-sm hover:bg-white/20 transition-colors">
                  <span className="hidden sm:block">{user.name.split(' ')[0]}</span>
                  <span className="text-xs bg-primary-600 px-1.5 py-0.5 rounded-full capitalize">{user.role}</span>
                  <span>▼</span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                    <Link to={getDashboardLink()} className="block px-4 py-2 text-sm hover:bg-gray-50" onClick={() => setMenuOpen(false)}>
                      {user.role === 'admin' ? '⚙️ Admin Panel' : user.role === 'seller' ? '📦 Seller Dashboard' : '👤 Profile'}
                    </Link>
                    {user.role === 'user' && (
                      <Link to="/orders" className="block px-4 py-2 text-sm hover:bg-gray-50" onClick={() => setMenuOpen(false)}>
                        📋 My Orders
                      </Link>
                    )}
                    <hr className="my-1" />
                    <button onClick={() => { logout(); setMenuOpen(false); navigate('/'); }}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm text-white/80 hover:text-white transition-colors">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5 px-3">Register</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
