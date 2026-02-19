import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function Cart() {
  const { cart, updateCart, removeFromCart, clearCart, cartTotal } = useCart();
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [shipping, setShipping] = useState({ name: '', street: '', city: '', state: '', zipCode: '', country: 'India', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const navigate = useNavigate();

  const handlePlaceOrder = async () => {
    if (!shipping.name || !shipping.street || !shipping.city || !shipping.zipCode) {
      return toast.error('Please fill in all required shipping details');
    }
    setPlacing(true);
    try {
      const items = cart.map(item => ({ book: item.book._id, quantity: item.quantity }));
      const res = await API.post('/orders', { items, shippingAddress: shipping, paymentMethod });
      setOrderId(res.data.order.orderId);
      await clearCart();
      setCheckoutStep(3);
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (checkoutStep === 3) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">Order Confirmed!</h1>
          <p className="text-gray-500 mt-2">Your order has been placed successfully.</p>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mt-6">
            <p className="text-sm text-gray-600">Order ID</p>
            <p className="font-bold text-green-700 text-lg">{orderId}</p>
          </div>
          <div className="flex gap-3 mt-6">
            <Link to="/orders" className="btn-primary flex-1">View Orders</Link>
            <Link to="/books" className="btn-secondary flex-1">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-semibold text-gray-700">Your cart is empty</h2>
        <p className="text-gray-400 mt-2">Add some books to get started</p>
        <Link to="/books" className="btn-primary mt-6 inline-block">Browse Books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-serif font-bold text-gray-900 mb-6">
        {checkoutStep === 1 ? '🛒 Your Cart' : '📦 Checkout'}
      </h1>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-8">
        {['Cart', 'Shipping', 'Confirm'].map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${checkoutStep > i+1 ? 'bg-green-500 text-white' : checkoutStep === i+1 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {checkoutStep > i+1 ? '✓' : i+1}
            </div>
            <span className={`text-sm ${checkoutStep === i+1 ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>{step}</span>
            {i < 2 && <span className="text-gray-300">—</span>}
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="md:col-span-2">
          {checkoutStep === 1 && (
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.book._id} className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4 items-center">
                  <div className="w-16 h-20 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {item.book.coverImage ? <img src={item.book.coverImage} alt={item.book.title} className="w-full h-full object-cover"/> : <span className="text-2xl">📖</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{item.book.title}</h3>
                    <p className="text-sm text-gray-500">{item.book.author}</p>
                    <p className="text-primary-700 font-semibold">₹{item.book.price}</p>
                  </div>
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <button onClick={() => updateCart(item.book._id, item.quantity - 1)} className="px-2 py-1 hover:bg-gray-100 rounded-l-lg text-sm">−</button>
                    <span className="px-3 text-sm">{item.quantity}</span>
                    <button onClick={() => updateCart(item.book._id, item.quantity + 1)} className="px-2 py-1 hover:bg-gray-100 rounded-r-lg text-sm">+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.book._id)} className="text-red-400 hover:text-red-600 transition-colors">🗑</button>
                </div>
              ))}
            </div>
          )}

          {checkoutStep === 2 && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-semibold mb-4">Shipping Address</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name *</label>
                  <input value={shipping.name} onChange={e => setShipping({...shipping, name: e.target.value})} className="input-field" placeholder="John Doe"/>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Street Address *</label>
                  <input value={shipping.street} onChange={e => setShipping({...shipping, street: e.target.value})} className="input-field" placeholder="123 Main St"/>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">City *</label>
                  <input value={shipping.city} onChange={e => setShipping({...shipping, city: e.target.value})} className="input-field" placeholder="Mumbai"/>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">State</label>
                  <input value={shipping.state} onChange={e => setShipping({...shipping, state: e.target.value})} className="input-field" placeholder="Maharashtra"/>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">PIN Code *</label>
                  <input value={shipping.zipCode} onChange={e => setShipping({...shipping, zipCode: e.target.value})} className="input-field" placeholder="400001"/>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Phone</label>
                  <input value={shipping.phone} onChange={e => setShipping({...shipping, phone: e.target.value})} className="input-field" placeholder="+91 98765 43210"/>
                </div>
              </div>
              <div className="mt-6">
                <h3 className="font-semibold mb-3">Payment Method</h3>
                <div className="space-y-2">
                  {[{id:'cod',label:'💵 Cash on Delivery'},{id:'upi',label:'📱 UPI Payment'},{id:'card',label:'💳 Credit/Debit Card'}].map(pm => (
                    <label key={pm.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === pm.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200'}`}>
                      <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} className="accent-primary-600"/>
                      <span className="text-sm font-medium">{pm.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white rounded-xl border border-gray-100 p-5 sticky top-20">
            <h3 className="font-semibold mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              {cart.map(item => (
                <div key={item.book._id} className="flex justify-between text-gray-600">
                  <span className="truncate flex-1 mr-2">{item.book.title} × {item.quantity}</span>
                  <span>₹{item.book.price * item.quantity}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-semibold text-gray-900">
                <span>Total</span>
                <span>₹{cartTotal}</span>
              </div>
              <div className="flex justify-between text-green-600 text-xs">
                <span>Shipping</span>
                <span>FREE</span>
              </div>
            </div>

            {checkoutStep === 1 && (
              <button onClick={() => setCheckoutStep(2)} className="btn-primary w-full mt-4 py-3">
                Proceed to Checkout →
              </button>
            )}
            {checkoutStep === 2 && (
              <div className="space-y-2 mt-4">
                <button onClick={handlePlaceOrder} disabled={placing} className="btn-primary w-full py-3">
                  {placing ? 'Placing Order...' : '✓ Place Order'}
                </button>
                <button onClick={() => setCheckoutStep(1)} className="btn-secondary w-full py-2 text-sm">
                  ← Back to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
