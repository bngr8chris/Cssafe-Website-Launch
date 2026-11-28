import { Shield, Layout as LayoutIcon, Monitor, Activity, Lock, CheckCircle2, ShoppingCart, Server as ServerIcon } from "lucide-react";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export function Services() {
  const [services, setServices] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/v1/services')
      .then(res => res.json())
      .then(data => setServices(data))
      .catch(err => console.error("Failed to fetch services", err));
  }, []);

  const addToCart = async (serviceId: string) => {
    try {
      await fetch('/api/v1/cart/demo-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId, quantity: 1 })
      });
      navigate('/cart');
    } catch (err) {
      console.error("Failed to add to cart", err);
    }
  };

  const getIcon = (name: string) => {
    if (name.includes("Starter")) return <LayoutIcon />;
    if (name.includes("Business")) return <Monitor />;
    if (name.includes("Professional")) return <ShoppingCart />;
    if (name.includes("Enterprise")) return <ServerIcon />;
    return <LayoutIcon />;
  };

  const websiteServices = services.filter(s => s.category === 'Website Creation');
  const cyberServices = services.filter(s => s.category === 'Cybersecurity');
  const monitoringServices = services.filter(s => s.category === 'Monitoring');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 z-10 relative">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-widest text-white mb-4">Service <span className="text-primary">Catalog</span></h1>
        <p className="text-gray-400 max-w-2xl mx-auto">Deploy enterprise-grade infrastructure and defensive protocols.</p>
      </div>

      {/* Website Creation */}
      <section className="mb-24">
        <div className="flex items-center gap-4 mb-8 border-b border-primary/20 pb-4">
          <LayoutIcon className="text-primary w-8 h-8" />
          <h2 className="text-2xl font-bold uppercase text-white tracking-wider">Website Architecture</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {websiteServices.map((srv, i) => (
            <div key={i} className="glass-card p-6 flex flex-col neon-border group">
              <div className="text-primary mb-4 group-hover:scale-110 transition-transform">{getIcon(srv.name)}</div>
              <h3 className="text-lg font-bold text-white mb-2">{srv.name}</h3>
              <p className="text-gray-400 text-sm mb-6 flex-grow">{srv.description}</p>
              <div className="border-t border-primary/20 pt-4 mt-auto">
                <span className="text-2xl font-bold text-secondary mb-4 block">${srv.price}</span>
                <button 
                  onClick={() => addToCart(srv.id)}
                  className="w-full py-2 bg-navy border border-primary text-primary text-sm font-bold uppercase tracking-wider hover:bg-primary hover:text-background transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cybersecurity */}
      <section className="mb-24">
         <div className="flex items-center gap-4 mb-8 border-b border-secondary/20 pb-4">
          <Shield className="text-secondary w-8 h-8" />
          <h2 className="text-2xl font-bold uppercase text-white tracking-wider">Active Defense Protocols</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cyberServices.map((srv, i) => (
            <div key={i} className="glass-card p-6 flex items-start gap-4 neon-border-green">
              <Shield className="text-secondary shrink-0 mt-1" />
              <div className="flex-grow">
                <h3 className="text-lg font-bold text-white mb-2">{srv.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{srv.description}</p>
                <p className="text-lg font-bold text-secondary">${srv.price}</p>
              </div>
              <button 
                onClick={() => addToCart(srv.id)}
                className="ml-auto px-4 py-2 bg-secondary/10 text-secondary text-xs uppercase tracking-widest border border-secondary/30 hover:bg-secondary hover:text-background transition-colors self-center"
              >
                Deploy
              </button>
            </div>
          ))}
          {monitoringServices.map((srv, i) => (
            <div key={`mon-${i}`} className="glass-card p-6 flex items-start gap-4 neon-border">
              <Activity className="text-primary shrink-0 mt-1" />
              <div className="flex-grow">
                <h3 className="text-lg font-bold text-white mb-2">{srv.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{srv.description}</p>
                <p className="text-lg font-bold text-primary">${srv.price} / mo</p>
              </div>
              <button 
                onClick={() => addToCart(srv.id)}
                className="ml-auto px-4 py-2 bg-primary/10 text-primary text-xs uppercase tracking-widest border border-primary/30 hover:bg-primary hover:text-background transition-colors self-center"
              >
                Deploy
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Compliance & Management Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <ServiceList title="Website Management" icon={<Activity className="text-blue-400"/>} items={["System Updates", "Automated Backups", "Maintenance Plans", "Performance Monitoring"]} />
        <ServiceList title="SSL & Encryption" icon={<Lock className="text-primary"/>} items={["SSL Installation", "Certificate Renewals", "Security Hardening", "Traffic Encryption"]} />
        <ServiceList title="Compliance Monitoring" icon={<CheckCircle2 className="text-secondary"/>} items={["HIPAA Standards", "PCI-DSS Compliance", "SOC2 Readiness", "ISO 27001 / NIST"]} />
      </div>
    </div>
  );
}

function ServiceList({ title, items, icon }: { title: string, items: string[], icon: React.ReactNode }) {
  return (
    <div className="glass-card p-6 border border-gray-800">
       <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-800">
         {icon}
         <h3 className="text-lg font-bold text-white uppercase tracking-wider">{title}</h3>
       </div>
       <ul className="space-y-3">
         {items.map((item, i) => (
           <li key={i} className="flex items-center gap-2 text-sm text-gray-400">
             <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
             {item}
           </li>
         ))}
       </ul>
    </div>
  )
}
