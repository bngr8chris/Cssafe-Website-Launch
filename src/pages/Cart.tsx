import { Link } from "react-router-dom";
import { Trash2, ShoppingCart } from "lucide-react";
import { useState, useEffect } from "react";

export function Cart() {
  const [cart, setCart] = useState<any[]>([]);
  const [discountCode, setDiscountCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);

  const fetchCart = () => {
    fetch('/api/v1/cart/demo-user')
      .then(res => res.json())
      .then(data => setCart(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      await fetch(`/api/v1/cart/demo-user/items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity })
      });
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      await fetch(`/api/v1/cart/demo-user/items/${itemId}`, {
        method: 'DELETE'
      });
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const applyDiscount = () => {
    if (discountCode.toUpperCase() === "CYBER10") {
      setDiscountApplied(true);
    } else {
      alert("Invalid discount code");
    }
  };

  const calculateSubtotal = () => {
    return cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  };

  const subtotal = calculateSubtotal();
  const discountAmount = discountApplied ? subtotal * 0.1 : 0;
  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * 0.08;
  const total = taxableAmount + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 z-10 relative">
      <div className="flex items-center gap-4 mb-10 border-b border-primary/20 pb-4">
        <ShoppingCart className="text-primary w-8 h-8" />
        <h1 className="text-3xl font-bold uppercase text-white tracking-wider">Active Cart Storage</h1>
      </div>

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 neon-border">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                  <p className="text-gray-400 text-sm mb-1">{item.category}</p>
                  <p className="text-primary font-mono">${item.price.toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-navy border border-gray-800 rounded">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-3 py-1 text-gray-400 hover:text-white">-</button>
                    <span className="px-3 py-1 text-white text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-3 py-1 text-gray-400 hover:text-white">+</button>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card p-6 h-fit border border-gray-800">
             <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">Order Summary</h3>
             <div className="space-y-4 mb-6 text-sm text-gray-400 font-mono border-b border-gray-800 pb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-white">${subtotal.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
                {discountApplied && (
                  <div className="flex justify-between text-secondary">
                    <span>Discount (10%)</span>
                    <span>-${discountAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax (Estimated 8%)</span>
                  <span className="text-white">${tax.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between mt-4 text-lg font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-secondary">${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
             </div>
             
             <div className="space-y-4">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                    placeholder="Discount Code" 
                    className="flex-1 bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm uppercase" 
                  />
                  <button onClick={applyDiscount} className="px-4 bg-navy border border-primary text-primary text-sm font-bold uppercase rounded-sm hover:bg-primary/20 transition-colors">
                    Apply
                  </button>
                </div>
                <Link to="/checkout" className="block text-center w-full py-3 bg-secondary text-background font-bold uppercase tracking-wider rounded-sm hover:bg-white transition-colors">
                  Proceed to Checkout
                </Link>
                <Link to="/services" className="block text-center w-full py-3 bg-transparent border border-gray-800 text-gray-400 text-xs font-bold uppercase tracking-wider rounded-sm hover:border-primary hover:text-primary transition-colors">
                  Continue Shopping
                </Link>
             </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-gray-400 mb-6">Your network storage unit is empty.</p>
          <Link to="/services" className="px-6 py-3 bg-primary text-background font-bold tracking-widest uppercase rounded-sm hover:bg-white transition-colors">
            Browse Services
          </Link>
        </div>
      )}
    </div>
  );
}
