import { MapPin, Mail, Phone, Clock } from "lucide-react";

export function Contact() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-20 z-10 relative">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-widest text-white mb-4">Secure <span className="text-primary">Comm Channel</span></h1>
        <p className="text-gray-400 max-w-2xl mx-auto">Initiate encrypted contact with our operations center.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8">
        {/* Contact Form */}
        <div className="glass-card p-8 neon-border">
          <form className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                <input type="text" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Company</label>
                <input type="text" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                <input type="email" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Phone</label>
                <input type="tel" className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Service Needed</label>
              <select className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary appearance-none">
                <option>Select a service protocol</option>
                <option>Website Architecture</option>
                <option>Vulnerability Assessment</option>
                <option>24/7 Security Monitoring</option>
                <option>Compliance Audit (SOC2/HIPAA)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Encrypted Message</label>
              <textarea rows={4} className="w-full bg-navy/50 border border-primary/30 rounded-sm p-3 text-white focus:outline-none focus:border-primary resize-none"></textarea>
            </div>
            
            <div className="flex gap-4 pt-4">
              <button type="submit" className="flex-1 py-3 bg-primary text-background font-bold tracking-widest uppercase rounded-sm hover:bg-secondary transition-colors">
                Submit Inquiry
              </button>
              <button type="button" className="flex-1 py-3 border border-secondary text-secondary font-bold tracking-widest uppercase rounded-sm hover:bg-secondary/10 transition-colors">
                Schedule Consultation
              </button>
            </div>
          </form>
        </div>

        {/* Global Hubs */}
        <div className="space-y-8">
           <div className="glass-card p-6 border-l-2 border-primary">
             <h3 className="text-lg font-bold text-white mb-4 uppercase flex items-center gap-2"><MapPin className="text-primary"/> Primary Command Center</h3>
             <ul className="space-y-3 text-sm text-gray-400">
               <li className="flex items-center gap-3"><MapPin className="w-4 h-4"/> [REDACTED] Cyber Drive, Suite 100, Silicon Valley, CA</li>
               <li className="flex items-center gap-3"><Phone className="w-4 h-4"/> +1 (800) 555-SAFE</li>
               <li className="flex items-center gap-3"><Mail className="w-4 h-4"/> operations@ccsafe.io</li>
             </ul>
           </div>
           
           <div className="glass-card p-6 border-l-2 border-secondary">
             <h3 className="text-lg font-bold text-white mb-4 uppercase flex items-center gap-2"><Clock className="text-secondary"/> Operations Status</h3>
             <ul className="space-y-3 text-sm text-gray-400">
               <li className="flex justify-between border-b border-gray-800 pb-2"><span>Network Defense:</span> <span className="text-secondary font-bold">24/7/365 ONLINE</span></li>
               <li className="flex justify-between border-b border-gray-800 pb-2"><span>Standard Support:</span> <span>Mon-Fri 09:00 - 18:00 EST</span></li>
               <li className="flex justify-between pt-2"><span>Emergency Incident Response:</span> <span className="text-red-500 font-bold">IMMEDIATE</span></li>
             </ul>
           </div>

           {/* Placeholder Map Concept */}
           <div className="glass-card h-48 relative overflow-hidden flex items-center justify-center border border-gray-800">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,174,239,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,174,239,0.1)_1px,transparent_1px)] bg-[size:10px_10px] opacity-20"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
              <p className="text-xs text-primary font-mono tracking-widest relative z-10 border border-primary/30 px-3 py-1 bg-background/50">GEO_LOCATION_LOCKED</p>
           </div>
        </div>
      </div>
    </div>
  );
}
