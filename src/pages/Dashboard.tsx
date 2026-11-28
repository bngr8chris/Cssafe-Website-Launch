import React, { useState, useEffect } from "react";
import { MessageSquarePlus, LifeBuoy, AlertCircle, Clock, CheckCircle, Download, FileText, ClipboardCheck, Activity, RefreshCw, History, Terminal, Maximize2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import jsPDF from "jspdf";
import { RealTimeSecurityLogs } from "../components/RealTimeSecurityLogs";
import { SecurityAuditHistory } from "../components/SecurityAuditHistory";
import { ThreatIntelligenceCard } from "../components/ThreatIntelligenceCard";

export function Dashboard() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [compliance, setCompliance] = useState<any[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [alertCount, setAlertCount] = useState<number>(0);
  const [activeLogTab, setActiveLogTab] = useState<'INCIDENTS' | 'AUDIT_HISTORY'>('INCIDENTS');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);

  const fetchTickets = () => {
    fetch('/api/v1/tickets/demo-user')
      .then(res => res.json())
      .then(data => setTickets(data))
      .catch(err => console.error(err));
  };

  const fetchCompliance = () => {
    fetch('/api/v1/compliance/demo-user')
      .then(res => res.json())
      .then(data => setCompliance(data))
      .catch(err => console.error(err));
  };

  const toggleComplianceTask = async (frameworkId: string, taskId: string, completed: boolean) => {
    try {
      await fetch(`/api/v1/compliance/demo-user/frameworks/${frameworkId}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
      });
      fetchCompliance();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNews = () => {
    setLoadingNews(true);
    fetch('/api/v1/news')
      .then(res => res.json())
      .then(data => setNews(data))
      .catch(err => console.error(err))
      .finally(() => setLoadingNews(false));
  };

  const fetchOrders = () => {
    fetch('/api/v1/orders/demo-user')
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchTickets();
    fetchNews();
    fetchOrders();
    fetchCompliance();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    fetchTickets();
    fetchNews();
    fetchOrders();
    fetchCompliance();
    setLastUpdated(new Date());
    setIsRefreshing(false);
  };

  const openTicketsCount = tickets.filter(t => t.status === 'Open').length;

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await fetch('/api/v1/tickets/demo-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, description, priority })
      });
      setSubject("");
      setDescription("");
      setPriority("Medium");
      setShowTicketForm(false);
      fetchTickets();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'Open') return <Clock className="w-4 h-4 text-primary" />;
    if (status === 'Resolved') return <CheckCircle className="w-4 h-4 text-green-500" />;
    return <AlertCircle className="w-4 h-4 text-secondary" />;
  };

  const getPriorityColor = (level: string) => {
    if (level === 'High') return 'text-red-500 bg-red-500/10 border-red-500/30';
    if (level === 'Medium') return 'text-secondary bg-secondary/10 border-secondary/30';
    return 'text-primary bg-primary/10 border-primary/30';
  };

  const generatePDF = (order: any) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    // Try to get close to #00ff80 (primary)
    doc.setTextColor(0, 255, 128); 
    doc.text("CCSAFE INC.", 20, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("123 Cyber Way\nSilicon Valley, CA 94000\ncustomer.success@ccsafe.io", 20, 30);
    
    // Invoice details
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text("INVOICE", 150, 20);
    
    doc.setFontSize(10);
    doc.text(`Order ID: ${order.id}`, 150, 30);
    doc.text(`Date: ${new Date(order.date).toLocaleDateString()}`, 150, 35);
    doc.text(`Status: ${order.status}`, 150, 40);
    
    // Items
    let yPos = 60;
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPos - 5, 170, 10, 'F');
    doc.setFont(undefined, 'bold');
    doc.text("Description", 25, yPos);
    doc.text("Qty", 120, yPos);
    doc.text("Price", 140, yPos);
    doc.text("Total", 170, yPos);
    
    doc.setFont(undefined, 'normal');
    yPos += 15;
    let subtotal = 0;
    
    order.items.forEach((item: any) => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      doc.text(item.name, 25, yPos);
      doc.text(item.quantity.toString(), 120, yPos);
      doc.text(`$${item.price.toFixed(2)}`, 140, yPos);
      doc.text(`$${itemTotal.toFixed(2)}`, 170, yPos);
      yPos += 10;
    });
    
    // Totals
    yPos += 10;
    const tax = subtotal * 0.08;
    const total = subtotal + tax;
    
    doc.line(120, yPos - 5, 190, yPos - 5);
    doc.text("Subtotal:", 140, yPos);
    doc.text(`$${subtotal.toFixed(2)}`, 170, yPos);
    yPos += 10;
    doc.text("Tax (8%):", 140, yPos);
    doc.text(`$${tax.toFixed(2)}`, 170, yPos);
    yPos += 10;
    doc.setFont(undefined, 'bold');
    doc.text("Total:", 140, yPos);
    doc.text(`$${total.toFixed(2)}`, 170, yPos);
    
    // Footer
    doc.setTextColor(150);
    doc.setFont(undefined, 'normal');
    doc.text("Thank you for choosing CCSAFE. For support, visit your dashboard.", 20, 280);
    
    doc.save(`${order.id}.pdf`);
  };

  const overviewData = [
    { name: 'Mon', 'Blocked Threats': 420, 'Detected Malware': 15, 'Uptime (%)': 99.9 },
    { name: 'Tue', 'Blocked Threats': 380, 'Detected Malware': 12, 'Uptime (%)': 100 },
    { name: 'Wed', 'Blocked Threats': 510, 'Detected Malware': 28, 'Uptime (%)': 99.8 },
    { name: 'Thu', 'Blocked Threats': 460, 'Detected Malware': 9, 'Uptime (%)': 99.9 },
    { name: 'Fri', 'Blocked Threats': 590, 'Detected Malware': 35, 'Uptime (%)': 99.5 },
    { name: 'Sat', 'Blocked Threats': 300, 'Detected Malware': 5, 'Uptime (%)': 100 },
    { name: 'Sun', 'Blocked Threats': 280, 'Detected Malware': 2, 'Uptime (%)': 100 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold text-white text-gradient">COMMAND_CENTER</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500 font-mono flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Last Updated: {lastUpdated.toLocaleTimeString()}
          </span>
          <button
            onClick={() => setIsAuditModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-navy/60 border border-primary/30 text-primary hover:text-white hover:bg-primary/20 rounded text-xs font-mono font-bold uppercase tracking-wider transition-colors"
            title="Open Security Audit History Modal"
          >
            <History className="w-3.5 h-3.5" />
            <span>Audit History</span>
          </button>
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-navy/50 border border-primary/20 text-primary rounded text-sm font-bold uppercase tracking-wider hover:bg-primary/10 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-card p-6 neon-border">
          <h3 className="text-gray-400 text-sm font-medium mb-2 uppercase">System Status</h3>
          <p className="text-2xl font-bold text-secondary">SECURE</p>
        </div>
        <div className="glass-card p-6 neon-border">
          <h3 className="text-gray-400 text-sm font-medium mb-2 uppercase">Active Services</h3>
          <p className="text-2xl font-bold text-white">4</p>
        </div>
        <div className="glass-card p-6 neon-border">
          <h3 className="text-gray-400 text-sm font-medium mb-2 uppercase">Open Tickets</h3>
          <p className="text-2xl font-bold text-primary">{openTicketsCount}</p>
        </div>
        <div className="glass-card p-6 neon-border">
          <h3 className="text-gray-400 text-sm font-medium mb-2 uppercase">Active Alerts</h3>
          <p className="text-2xl font-bold text-red-500">{alertCount > 0 ? alertCount : '0'}</p>
        </div>
      </div>

      <div className="glass-card p-6 min-h-[400px] mb-8">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-primary/20 pb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" /> Threat Vulnerability Overview
        </h2>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={overviewData}
              margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(0, 10, 20, 0.9)', border: '1px solid #1f2937', borderRadius: '4px' }}
                itemStyle={{ fontSize: 12, fontWeight: 'bold' }}
                labelStyle={{ color: '#9ca3af', marginBottom: '8px' }}
                cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="Blocked Threats" fill="#00ff80" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Detected Malware" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Uptime (%)" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Logs & Audit Tabs Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-gray-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveLogTab('INCIDENTS')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded text-xs font-mono font-bold uppercase tracking-wider transition-all border ${
              activeLogTab === 'INCIDENTS'
                ? 'bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(0,174,239,0.3)]'
                : 'bg-navy/40 border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Real-time Incident Logs</span>
          </button>

          <button
            onClick={() => setActiveLogTab('AUDIT_HISTORY')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded text-xs font-mono font-bold uppercase tracking-wider transition-all border ${
              activeLogTab === 'AUDIT_HISTORY'
                ? 'bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(0,174,239,0.3)]'
                : 'bg-navy/40 border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Security Audit History</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/50 text-secondary border border-secondary/30">
              USER ACTIONS
            </span>
          </button>
        </div>

        <button
          onClick={() => setIsAuditModalOpen(true)}
          className="hidden sm:flex items-center gap-1.5 text-xs text-gray-400 hover:text-primary font-mono transition-colors"
          title="Open Audit History in full-screen modal"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Expand Audit Modal</span>
        </button>
      </div>

      {/* Conditionally Rendered Incident vs Audit Tab */}
      {activeLogTab === 'INCIDENTS' ? (
        <RealTimeSecurityLogs 
          refreshTrigger={lastUpdated} 
          onAlertCountChange={setAlertCount}
          className="mb-8"
        />
      ) : (
        <SecurityAuditHistory 
          refreshTrigger={lastUpdated}
          className="mb-8"
        />
      )}

      {/* Threat Intelligence Card: Top 5 Globally Emerging Vectors */}
      <ThreatIntelligenceCard 
        refreshTrigger={lastUpdated}
        className="mb-8"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="glass-card p-6 min-h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-6 border-b border-primary/20 pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-primary" /> Support Tickets
            </h2>
            <button 
              onClick={() => setShowTicketForm(!showTicketForm)}
              className="text-xs font-bold uppercase tracking-wider text-primary hover:text-white px-3 py-1 border border-primary/50 hover:bg-primary hover:text-background transition-colors"
            >
              <span className="flex items-center gap-1"><MessageSquarePlus className="w-4 h-4"/> {showTicketForm ? 'Cancel' : 'New Ticket'}</span>
            </button>
          </div>

          {showTicketForm ? (
            <form onSubmit={handleSubmitTicket} className="space-y-4 flex-grow animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Subject</label>
                <input 
                  type="text" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm" 
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Priority</label>
                  <select 
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Description</label>
                <textarea 
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-navy/50 border border-gray-800 rounded-sm p-3 text-white focus:outline-none focus:border-primary text-sm resize-none" 
                  required
                />
              </div>
              <button disabled={isSubmitting} type="submit" className="w-full py-3 bg-primary text-background font-bold tracking-widest uppercase rounded-sm hover:bg-white transition-colors disabled:opacity-50">
                {isSubmitting ? 'Transmitting...' : 'Submit Ticket'}
              </button>
            </form>
          ) : (
            <div className="space-y-4 overflow-y-auto pr-2 flex-grow">
              {tickets.length === 0 ? (
                <p className="text-gray-500 text-sm italic">No support tickets found.</p>
              ) : (
                tickets.map(ticket => (
                  <div key={ticket.id} className="p-4 bg-navy/30 border border-gray-800 rounded-sm hover:border-gray-600 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-gray-300 font-bold text-sm tracking-wide">{ticket.subject}</span>
                       <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                       </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-3 line-clamp-2 leading-relaxed">{ticket.description}</p>
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-gray-500">{ticket.id} • {new Date(ticket.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1 text-gray-300">
                        {getStatusIcon(ticket.status)} {ticket.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="glass-card p-6 min-h-[400px] flex flex-col">
          <h2 className="text-xl font-bold text-white mb-6 border-b border-primary/20 pb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" /> Cyber Threat News
          </h2>
          <div className="flex-grow overflow-y-auto pr-2 space-y-4">
            {loadingNews ? (
              <div className="flex justify-center items-center h-full">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : news.length > 0 ? (
              news.map((item, idx) => (
                <a key={idx} href={item.url} target="_blank" rel="noopener noreferrer" className="block p-4 bg-navy/30 border border-gray-800 rounded-sm hover:border-primary/50 transition-colors group">
                  <h3 className="text-sm font-bold text-white mb-2 group-hover:text-primary transition-colors">{item.title}</h3>
                  <p className="text-xs text-gray-400 line-clamp-3">{item.summary}</p>
                </a>
              ))
            ) : (
              <p className="text-gray-500 text-sm italic">Failed to load news.</p>
            )}
          </div>
        </div>
      </div>

      <div className="glass-card p-6 min-h-[400px] mb-8">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-primary/20 pb-4 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-primary" /> Compliance Readiness
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {compliance.length === 0 ? (
            <p className="text-gray-500 text-sm italic">Compliance data loading...</p>
          ) : (
            compliance.map(framework => {
              const totalTasks = framework.tasks.length;
              const completedTasks = framework.tasks.filter((t: any) => t.completed).length;
              const progressPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
              
              return (
                <div key={framework.id} className="bg-navy/30 border border-gray-800 p-6 rounded-sm hover:border-gray-600 transition-colors">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white tracking-wide">{framework.name}</h3>
                    <span className="text-secondary font-mono font-bold text-lg">{progressPercentage}%</span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-800 rounded-full h-2.5 mb-6 overflow-hidden border border-gray-700">
                    <div 
                      className="bg-secondary h-2.5 rounded-full transition-all duration-500 ease-in-out relative" 
                      style={{ width: `${progressPercentage}%` }}
                    >
                      <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div className="space-y-3">
                    {framework.tasks.map((task: any) => (
                      <label key={task.id} className="flex items-start gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center w-5 h-5 mt-0.5 rounded border border-gray-600 bg-navy/50 group-hover:border-primary transition-colors flex-shrink-0">
                          <input 
                            type="checkbox" 
                            className="opacity-0 absolute inset-0 cursor-pointer"
                            checked={task.completed}
                            onChange={(e) => toggleComplianceTask(framework.id, task.id, e.target.checked)}
                          />
                          {task.completed && <CheckCircle className="w-3.5 h-3.5 text-primary" />}
                        </div>
                        <span className={`text-sm select-none transition-colors ${task.completed ? 'text-gray-500 line-through' : 'text-gray-300 group-hover:text-white'}`}>
                          {task.desc}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="glass-card p-6 min-h-[400px]">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-primary/20 pb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" /> Billing History
        </h2>
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-gray-500 text-sm italic">No billing history found.</p>
          ) : (
            orders.map(order => {
              const subtotal = order.items.reduce((acc: number, curr: any) => acc + (curr.price * curr.quantity), 0);
              const total = subtotal * 1.08;
              return (
                <div key={order.id} className="p-4 bg-navy/30 border border-gray-800 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gray-600 transition-colors">
                  <div>
                    <h3 className="text-white font-bold text-sm tracking-wide mb-1">{order.id}</h3>
                    <p className="text-xs text-gray-500 font-mono mb-2">{new Date(order.date).toLocaleString()} • {order.items.length} items</p>
                    <div className="flex gap-2">
                      <span className="px-2 py-0.5 bg-secondary/10 text-secondary border border-secondary/30 text-[10px] uppercase font-bold rounded">
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-gray-400 mb-1">Total</p>
                      <p className="text-lg font-bold text-white">${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                    </div>
                    <button 
                      onClick={() => generatePDF(order)}
                      className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/30 hover:bg-primary hover:text-background transition-colors rounded text-xs font-bold uppercase tracking-wider"
                    >
                      <Download className="w-4 h-4" /> Download PDF
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Security Audit History Popout Modal */}
      {isAuditModalOpen && (
        <SecurityAuditHistory 
          isModal 
          onClose={() => setIsAuditModalOpen(false)} 
          refreshTrigger={lastUpdated}
        />
      )}
    </div>
  );
}
