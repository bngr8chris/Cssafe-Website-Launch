export function Login() {
  return (
    <div className="flex justify-center items-center py-20 px-4">
      <div className="glass-card w-full max-w-md p-8 rounded-sm neon-border">
        <h2 className="text-3xl font-bold mb-6 text-center text-white">SYSTEM<span className="text-primary">_LOGIN</span></h2>
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
            <input 
              type="email" 
              className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              placeholder="admin@ccsafe.io"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
            <input 
              type="password" 
              className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              placeholder="••••••••"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input type="checkbox" className="h-4 w-4 bg-navy border-primary/30 rounded-sm text-primary focus:ring-primary" />
              <label className="ml-2 block text-sm text-gray-400">Remember Me</label>
            </div>
            <a href="#" className="text-sm text-primary hover:text-secondary transition-colors">Forgot Password?</a>
          </div>
          <button type="button" className="w-full py-3 bg-primary text-background font-bold uppercase tracking-wider rounded-sm hover:bg-secondary transition-colors">
            Authenticate
          </button>
        </form>
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            No active session? <a href="/register" className="text-primary hover:text-secondary">Register Node</a>
          </p>
        </div>
      </div>
    </div>
  );
}
