import { Users, Layout, ShieldAlert, Activity, Settings, Database, Server } from "lucide-react";
import React, { useState, useEffect } from "react";

export function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalOrders: 0, revenue: 0 });
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/v1/admin/analytics')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Admin fetch failed", err));

    const fetchLogs = () => {
      fetch('/api/v1/admin/audit-logs')
        .then(res => res.json())
        .then(data => setAuditLogs(data))
        .catch(err => console.error("Logs fetch failed", err));
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 z-10 relative">
      <div className="flex items-center justify-between mb-10 border-b border-red-500/30 pb-4">
        <div className="flex items-center gap-4">
          <Server className="text-red-500 w-8 h-8" />
          <h1 className="text-3xl font-bold uppercase text-white tracking-wider">ROOT <span className="text-red-500">ACCESS</span></h1>
        </div>
        <div className="px-4 py-1 bg-red-500/20 text-red-500 border border-red-500/50 text-xs font-bold tracking-widest uppercase rounded">
           Super Admin Active
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <AdminStatCard title="Total Uplinks (Users)" value={stats.totalUsers.toString()} icon={<Users />} />
        <AdminStatCard title="Active Contracts (Orders)" value={stats.totalOrders.toString()} icon={<Layout />} />
        <AdminStatCard title="Global Revenue" value={`$${stats.revenue.toLocaleString()}`} icon={<Database />} />
        <AdminStatCard title="Critical Alerts" value="0" icon={<ShieldAlert className="text-red-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-6 border border-gray-800">
           <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2"><Activity className="w-5 h-5"/> System Logs & Audit Trails</h2>
           <div className="overflow-x-auto">
             <table className="w-full text-left text-sm text-gray-400">
               <thead className="text-xs text-gray-500 uppercase bg-navy">
                 <tr>
                   <th className="px-4 py-3 rounded-tl-sm">Timestamp</th>
                   <th className="px-4 py-3">Event ID</th>
                   <th className="px-4 py-3">Actor</th>
                   <th className="px-4 py-3">Action</th>
                   <th className="px-4 py-3 rounded-tr-sm">Target</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-800">
                 {auditLogs.map((log: any) => (
                   <tr key={log.id} className="hover:bg-navy/30 transition-colors">
                     <td className={`px-4 py-3 border-l-2 ${log.severity === 'high' ? 'border-red-500' : 'border-primary'}`}>
                       {new Date(log.timestamp).toLocaleString(undefined, {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                       })}
                     </td>
                     <td className="px-4 py-3 font-mono">{log.id}</td>
                     <td className="px-4 py-3">{log.actor}</td>
                     <td className="px-4 py-3">{log.action}</td>
                     <td className="px-4 py-3">{log.target}</td>
                   </tr>
                 ))}
                 {auditLogs.length === 0 && (
                   <tr>
                     <td colSpan={5} className="px-4 py-6 text-center text-sm text-gray-500 italic">
                       No system events found
                     </td>
                   </tr>
                 )}
               </tbody>
             </table>
           </div>
        </div>

        <div className="space-y-6">
           <div className="glass-card p-6 border border-gray-800">
              <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2"><Settings className="w-5 h-5"/> Admin Functions</h2>
              <div className="space-y-3">
                 <button className="w-full p-3 bg-navy border border-gray-700 text-left text-sm text-gray-300 hover:border-primary hover:text-white transition-colors flex justify-between items-center">
                   <span>Manage User Nodes</span>
                   <span className="text-xs bg-gray-800 px-2 py-1 rounded text-gray-500">READ/WRITE</span>
                 </button>
                 <button className="w-full p-3 bg-navy border border-gray-700 text-left text-sm text-gray-300 hover:border-primary hover:text-white transition-colors flex justify-between items-center">
                   <span>Modify Service Catalog</span>
                   <span className="text-xs bg-gray-800 px-2 py-1 rounded text-gray-500">READ/WRITE</span>
                 </button>
                 <button className="w-full p-3 bg-navy border border-gray-700 text-left text-sm text-gray-300 hover:border-primary hover:text-white transition-colors flex justify-between items-center">
                   <span>View Support Tickets</span>
                   <span className="text-xs bg-gray-800 px-2 py-1 rounded text-primary">1 ACTIVE</span>
                 </button>
                 <button className="w-full p-3 bg-red-900/20 border border-red-900/50 text-left text-sm text-red-400 flex justify-between items-center">
                   <span>Execute Global Lockdown</span>
                   <span className="text-xs bg-red-900/50 px-2 py-1 rounded text-red-200">DANGER</span>
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function AdminStatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="glass-card p-6 border border-gray-800 flex items-center gap-4">
       <div className="p-3 bg-navy rounded-sm text-gray-400">
         {icon}
       </div>
       <div>
         <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{title}</p>
         <p className="text-2xl font-bold text-white">{value}</p>
       </div>
    </div>
  );
}
