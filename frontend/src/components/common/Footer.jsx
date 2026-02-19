import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-nest-brown text-white/80 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">📚</span>
              <span className="text-xl font-serif font-bold text-primary-300">BookNest</span>
            </div>
            <p className="text-sm text-white/60">Where stories nestle. Discover, purchase, and cherish your next great read.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Quick Links</h4>
            <div className="space-y-2 text-sm">
              <div><Link to="/books" className="hover:text-primary-300 transition-colors">Browse Books</Link></div>
              <div><Link to="/register" className="hover:text-primary-300 transition-colors">Join as Seller</Link></div>
              <div><Link to="/login" className="hover:text-primary-300 transition-colors">Login</Link></div>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Categories</h4>
            <div className="flex flex-wrap gap-2 text-sm">
              {['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Sci-Fi', 'History'].map(g => (
                <Link key={g} to={`/books?genre=${g}`} className="bg-white/10 hover:bg-primary-600 px-2 py-1 rounded-full text-xs transition-colors">{g}</Link>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-sm text-white/50">
          © 2024 BookNest. All rights reserved. Built with the MERN Stack.
        </div>
      </div>
    </footer>
  );
}
