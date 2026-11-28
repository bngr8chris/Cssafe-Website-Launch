import { ShieldCheck, CreditCard } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export function Checkout() {
  const [cart, setCart] = useState<any[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("credit"); // credit or paypal
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/v1/cart/demo-user')
      .then(res => res.json())
      .then(data => setCart(data))
      .catch(err => console.error(err));
  }, []);

  const handleCheckout = async () => {
    try {
      const res = await fetch('/api/v1/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'demo-user', items: cart })
      });
      if (res.ok) {
        // Clear cart after success
        await fetch('/api/v1/cart/demo-user', { method: 'DELETE' });
        alert("Payment Confirmed. Order Processed.");
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const calculateSubtotal = () => {
    return cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 z-10 relative text-center">
         <h1 className="text-3xl font-bold uppercase text-white tracking-wider mb-6">Checkout Unavailable</h1>
         <p className="text-gray-400 mb-6">No items in your active storage unit to process.</p>
         <Link to="/services" className="px-6 py-3 bg-primary text-background font-bold tracking-widest uppercase rounded-sm hover:bg-white transition-colors">
            Return to Catalog
         </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 z-10 relative">
      <div className="flex items-center gap-4 mb-10 border-b border-primary/20 pb-4">
        <ShieldCheck className="text-primary w-8 h-8" />
        <h1 className="text-3xl font-bold uppercase text-white tracking-wider">Secure Encrypted Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <form className="space-y-8 glass-card p-8 border border-gray-800">
          <div>
             <h2 className="text-xl font-bold text-white mb-4 uppercase">Billing Credentials</h2>
             <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="First Name" className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm" />
                <input type="text" placeholder="Last Name" className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm" />
             </div>
             <input type="email" placeholder="Email Address" className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm mt-4" />
             <input type="text" placeholder="Company (Optional)" className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm mt-4" />
          </div>

          <div>
             <h2 className="text-xl font-bold text-white mb-4 uppercase">Payment Parameters</h2>
             
             <div className="flex gap-4 mb-6">
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('credit')}
                  className={`flex-1 py-2 text-sm font-bold uppercase tracking-wider rounded border ${paymentMethod === 'credit' ? 'bg-primary/20 border-primary text-primary' : 'bg-transparent border-gray-800 text-gray-500 hover:border-gray-600'}`}
                >
                  Credit Card
                </button>
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('paypal')}
                  className={`flex-1 py-2 text-sm font-bold uppercase tracking-wider rounded border ${paymentMethod === 'paypal' ? 'bg-secondary/20 border-secondary text-secondary' : 'bg-transparent border-gray-800 text-gray-500 hover:border-gray-600'}`}
                >
                  PayPal
                </button>
             </div>

             {paymentMethod === 'credit' ? (
                <div>
                   {/* INSERT STRIPE API KEY HERE */}
                   <div className="relative mb-4">
                      <CreditCard className="absolute top-3 left-3 text-gray-500 w-5 h-5" />
                      <input type="text" placeholder="Card Number (Mock Stripe Element)" className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 pl-10 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <input type="text" placeholder="MM/YY" className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm" />
                      <input type="text" placeholder="CVC" className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                </div>
             ) : (
                <div className="p-6 bg-navy/50 border border-gray-800 text-center rounded-sm">
                  {/* INSERT PAYPAL API KEY HERE */}
                  <h3 className="text-white font-bold mb-2">PayPal Express Checkout</h3>
                  <p className="text-gray-400 text-sm">You will be securely redirected to PayPal to complete your purchase, then returned to the CCSAFE terminal.</p>
                </div>
             )}
          </div>
          
          <div className="flex items-start gap-2">
            <input type="checkbox" className="mt-1 bg-navy border-gray-800 rounded-sm text-primary" defaultChecked />
            <p className="text-xs text-gray-400 leading-relaxed">
              By authorizing this transaction, I acknowledge adherence to the CCSAFE <Link to="/terms-of-service" className="text-primary hover:text-white">Terms of Service</Link> and <Link to="/privacy-policy" className="text-primary hover:text-white">Privacy Policy</Link>. All traffic is encrypted end-to-end.
            </p>
          </div>

          <button onClick={handleCheckout} type="button" className={`w-full py-4 text-background font-bold uppercase tracking-wider rounded-sm transition-colors flex justify-center items-center gap-2 mt-8 ${paymentMethod === 'paypal' ? 'bg-secondary hover:bg-white' : 'bg-primary hover:bg-white'}`}>
            <LockIcon /> Authorize Payment of ${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </button>
        </form>

        <div className="glass-card p-8 border border-primary/20 h-fit bg-primary/5 relative overflow-hidden">
          {/* Cyber accents */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full"></div>
          
          <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">Transaction Ledger</h2>
          <div className="space-y-4 text-sm text-gray-400 font-mono">
            {cart.map((item, idx) => (
              <div key={idx} className="flex justify-between border-b border-gray-800 pb-4">
                <span>{item.name} <span className="text-gray-600">x{item.quantity}</span></span>
                <span className="text-white">${(item.price * item.quantity).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-white pt-2">
              <span>Subtotal</span>
              <span>${subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
            <div className="flex justify-between font-bold text-white">
              <span>Tax (8%)</span>
              <span>${tax.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-secondary pt-4 border-t border-gray-800 mt-4">
              <span>TOTAL</span>
              <span>${total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LockIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
