import { useState, useEffect } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [books, setBooks] = useState([]);
  const [userPage, setUserPage] = useState(1);
  const [userRole, setUserRole] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('');

  useEffect(() => {
    API.get('/admin/stats').then(res => setStats(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === 'users') fetchUsers();
  }, [tab, userPage, userRole, userSearch]);

  useEffect(() => {
    if (tab === 'orders') fetchOrders();
  }, [tab, orderStatus]);

  useEffect(() => {
    if (tab === 'books') fetchBooks();
  }, [tab]);

  const fetchUsers = () => {
    const params = new URLSearchParams({ page: userPage, limit: 10 });
    if (userRole) params.append('role', userRole);
    if (userSearch) params.append('search', userSearch);
    API.get(`/admin/users?${params}`).then(res => setUsers(res.data.users)).catch(() => {});
  };

  const fetchOrders = () => {
    const params = new URLSearchParams({ page: 1, limit: 20 });
    if (orderStatus) params.append('status', orderStatus);
    API.get(`/admin/orders?${params}`).then(res => setOrders(res.data.orders)).catch(() => {});
  };

  const fetchBooks = () => {
    API.get('/admin/books').then(res => setBooks(res.data)).catch(() => {});
  };

  const toggleUser = async (id) => {
    try {
      const res = await API.put(`/admin/users/${id}/toggle`);
      setUsers(users.map(u => u._id === id ? res.data.user : u));
      toast.success(res.data.message);
    } catch (err) { toast.error('Failed'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers(users.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch (err) { toast.error('Failed'); }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await API.put(`/admin/orders/${id}/status`, { status });
      fetchOrders();
      toast.success('Order status updated');
    } catch (err) { toast.error('Failed'); }
  };

  const toggleBook = async (id) => {
    try {
      const res = await API.put(`/admin/books/${id}/toggle`);
      setBooks(books.map(b => b._id === id ? res.data.book : b));
      toast.success(res.data.message);
    } catch (err) { toast.error('Failed'); }
  };

  const toggleFeatured = async (id) => {
    try {
      const res = await API.put(`/admin/books/${id}/featured`);
      setBooks(books.map(b => b._id === id ? res.data.book : b));
      toast.success(res.data.message);
    } catch (err) { toast.error('Failed'); }
  };

  const TABS = ['overview', 'users', 'orders', 'books'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-serif font-bold text-gray-900 mb-6">⚙️ Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && stats && (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            {[
              { label: 'Users', value: stats.totalUsers, icon: '👥', color: 'bg-blue-50 text-blue-600' },
              { label: 'Sellers', value: stats.totalSellers, icon: '🏪', color: 'bg-purple-50 text-purple-600' },
              { label: 'Books', value: stats.totalBooks, icon: '📚', color: 'bg-yellow-50 text-yellow-600' },
              { label: 'Orders', value: stats.totalOrders, icon: '📋', color: 'bg-green-50 text-green-600' },
              { label: 'Revenue', value: `₹${stats.revenue}`, icon: '💰', color: 'bg-red-50 text-red-600' },
            ].map(s => (
              <div key={s.label} className="card">
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${s.color} text-xl mb-3`}>{s.icon}</div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 className="font-semibold mb-4">Recent Orders</h2>
            <div className="space-y-3">
              {stats.recentOrders?.map(order => (
                <div key={order._id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg text-sm">
                  <span className="font-mono text-xs text-gray-500">{order.orderId}</span>
                  <span className="font-medium">{order.user?.name}</span>
                  <span className="text-primary-700 font-semibold ml-auto">₹{order.totalAmount}</span>
                  <span className={`badge capitalize ${order.orderStatus === 'delivered' ? 'bg-green-100 text-green-700' : order.orderStatus === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{order.orderStatus}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div>
          <div className="flex flex-wrap gap-3 mb-4">
            <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search users..." className="input-field w-48"/>
            <select value={userRole} onChange={e => setUserRole(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">All Roles</option>
              <option value="user">Users</option>
              <option value="seller">Sellers</option>
            </select>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>{['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map(user => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-sm">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{user.email}</td>
                      <td className="px-4 py-3"><span className={`badge capitalize ${user.role === 'admin' ? 'bg-red-100 text-red-700' : user.role === 'seller' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{user.role}</span></td>
                      <td className="px-4 py-3"><span className={`badge ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td className="px-4 py-3 text-sm text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {user.role !== 'admin' && (
                            <>
                              <button onClick={() => toggleUser(user._id)} className={`text-xs font-medium px-2 py-1 rounded ${user.isActive ? 'text-orange-600 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}`}>
                                {user.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                              <button onClick={() => deleteUser(user._id)} className="text-xs font-medium text-red-500 hover:bg-red-50 px-2 py-1 rounded">Delete</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && <p className="text-center py-8 text-gray-400">No users found</p>}
            </div>
          </div>
        </div>
      )}

      {/* Orders */}
      {tab === 'orders' && (
        <div>
          <div className="flex gap-3 mb-4">
            <select value={orderStatus} onChange={e => setOrderStatus(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>{['Order ID', 'Customer', 'Total', 'Items', 'Status', 'Date', 'Update Status'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map(order => (
                    <tr key={order._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs">{order.orderId}</td>
                      <td className="px-4 py-3 text-sm font-medium">{order.user?.name}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-primary-700">₹{order.totalAmount}</td>
                      <td className="px-4 py-3 text-sm">{order.items.length}</td>
                      <td className="px-4 py-3"><span className={`badge capitalize ${order.orderStatus === 'delivered' ? 'bg-green-100 text-green-700' : order.orderStatus === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{order.orderStatus}</span></td>
                      <td className="px-4 py-3 text-sm text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <select value={order.orderStatus} onChange={e => updateOrderStatus(order._id, e.target.value)}
                          className="border border-gray-200 rounded text-xs px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500">
                          {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <p className="text-center py-8 text-gray-400">No orders found</p>}
            </div>
          </div>
        </div>
      )}

      {/* Books */}
      {tab === 'books' && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['Book', 'Seller', 'Price', 'Stock', 'Status', 'Featured', 'Actions'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {books.map(book => (
                  <tr key={book._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-sm">{book.title}</p>
                        <p className="text-xs text-gray-400">{book.author}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">{book.seller?.name}</td>
                    <td className="px-4 py-3 text-sm font-medium">₹{book.price}</td>
                    <td className="px-4 py-3 text-sm">{book.stock}</td>
                    <td className="px-4 py-3"><span className={`badge ${book.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{book.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-4 py-3"><span className={`badge ${book.isFeatured ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>{book.isFeatured ? '⭐ Yes' : 'No'}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => toggleBook(book._id)} className={`text-xs font-medium px-2 py-1 rounded ${book.isActive ? 'text-orange-600 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}`}>
                          {book.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button onClick={() => toggleFeatured(book._id)} className="text-xs font-medium text-yellow-600 hover:bg-yellow-50 px-2 py-1 rounded">
                          {book.isFeatured ? 'Unfeature' : 'Feature'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {books.length === 0 && <p className="text-center py-8 text-gray-400">No books found</p>}
          </div>
        </div>
      )}
    </div>
  );
}
