import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  processing: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700'
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    API.get('/orders/my')
      .then(res => { setOrders(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleCancel = async (orderId) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    try {
      const res = await API.put(`/orders/${orderId}/cancel`);
      setOrders(orders.map(o => o._id === orderId ? res.data.order : o));
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  if (loading) return <div className="text-center py-16"><div className="animate-spin text-4xl">⏳</div></div>;

  if (orders.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h2 className="text-xl font-semibold text-gray-700">No orders yet</h2>
        <p className="text-gray-400 mt-2">Start shopping to place your first order!</p>
        <Link to="/books" className="btn-primary mt-6 inline-block">Browse Books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-serif font-bold text-gray-900 mb-6">📋 My Orders</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order._id} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="p-4 flex flex-wrap items-center gap-4 cursor-pointer" onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
              <div>
                <p className="text-xs text-gray-500">Order ID</p>
                <p className="font-mono font-medium text-sm text-gray-900">{order.orderId}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Date</p>
                <p className="text-sm">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Total</p>
                <p className="text-sm font-semibold text-primary-700">₹{order.totalAmount}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Items</p>
                <p className="text-sm">{order.items.length} book{order.items.length !== 1 ? 's' : ''}</p>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <span className={`badge ${STATUS_COLORS[order.orderStatus]} capitalize`}>{order.orderStatus}</span>
                <span className="text-gray-400 text-sm">{expanded === order._id ? '▲' : '▼'}</span>
              </div>
            </div>

            {expanded === order._id && (
              <div className="border-t border-gray-100 p-4">
                <div className="space-y-3 mb-4">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-14 bg-primary-100 rounded flex items-center justify-center flex-shrink-0">
                        {item.coverImage ? <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover rounded"/> : <span>📖</span>}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-xs text-gray-500">{item.author}</p>
                      </div>
                      <div className="text-right text-sm">
                        <p>×{item.quantity}</p>
                        <p className="font-medium text-primary-700">₹{item.price * item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {order.shippingAddress && (
                  <div className="bg-gray-50 rounded-lg p-3 text-sm mb-3">
                    <p className="font-medium mb-1">Shipping to:</p>
                    <p className="text-gray-600">{order.shippingAddress.name}, {order.shippingAddress.street}, {order.shippingAddress.city} - {order.shippingAddress.zipCode}</p>
                  </div>
                )}

                {/* Status timeline */}
                <div className="mb-4">
                  <p className="text-xs font-medium text-gray-500 mb-2">STATUS HISTORY</p>
                  <div className="space-y-1">
                    {order.statusHistory?.map((h, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0"/>
                        <span className="capitalize font-medium text-gray-700">{h.status}</span>
                        <span>— {h.note}</span>
                        <span className="ml-auto">{new Date(h.date).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {!['shipped', 'delivered', 'cancelled'].includes(order.orderStatus) && (
                  <button onClick={() => handleCancel(order._id)} className="btn-danger text-sm py-1.5">
                    Cancel Order
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
