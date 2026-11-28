export function Register() {
  return (
    <div className="flex justify-center items-center py-20 px-4">
      <div className="glass-card w-full max-w-xl p-8 rounded-sm neon-border">
        <h2 className="text-3xl font-bold mb-6 text-center text-white">INITIALIZE<span className="text-primary">_UPLINK</span></h2>
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">First Name</label>
              <input type="text" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Last Name</label>
              <input type="text" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Company Name</label>
              <input type="text" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Phone Number</label>
              <input type="tel" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
            <input type="email" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
              <input type="password" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Confirm Password</label>
              <input type="password" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
            </div>
          </div>
          
          <div className="w-full bg-navy/50 h-2 rounded-full overflow-hidden">
            <div className="bg-primary/50 h-full w-1/3"></div>
            {/* Password strength meter mock */}
          </div>

          <div className="flex items-center">
            <input type="checkbox" className="h-4 w-4 bg-navy border-primary/30 rounded-sm text-primary" />
            <label className="ml-2 block text-sm text-gray-400">Accept Terms of Service and Privacy Policy</label>
          </div>
          
          <button type="button" className="w-full py-3 bg-primary text-background font-bold uppercase tracking-wider rounded-sm hover:bg-secondary transition-colors">
            Create Account
          </button>
        </form>
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            Already have clearance? <a href="/login" className="text-primary hover:text-secondary">Login Instead</a>
          </p>
        </div>
      </div>
    </div>
  );
}
