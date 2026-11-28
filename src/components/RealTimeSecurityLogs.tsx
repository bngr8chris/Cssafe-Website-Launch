import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  ShieldAlert, 
  Terminal, 
  Play, 
  Pause, 
  RefreshCw, 
  Download, 
  Radio, 
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Check, 
  Search, 
  AlertTriangle, 
  Flame, 
  ShieldCheck, 
  Info,
  ExternalLink,
  Zap,
  Bell,
  FileSpreadsheet
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

export interface SecurityEvent {
  id: string;
  timestamp: string;
  title: string;
  sourceIp: string;
  sourceCountry?: string;
  target: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  category: string;
  action: string;
  protocol: string;
  mitreId?: string;
  details: string;
}

interface RealTimeSecurityLogsProps {
  className?: string;
  refreshTrigger?: number | Date;
  onAlertCountChange?: (criticalCount: number) => void;
}

export function RealTimeSecurityLogs({ 
  className = "", 
  refreshTrigger,
  onAlertCountChange
}: RealTimeSecurityLogsProps) {
  const [logs, setLogs] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(true);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [copiedIp, setCopiedIp] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [newLogIds, setNewLogIds] = useState<Set<string>>(new Set());

  const { addToast } = useToast();
  const seenLogIdsRef = useRef<Set<string>>(new Set());
  const isInitialLoadRef = useRef<boolean>(true);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const previousLogsLength = useRef<number>(0);

  // Initial and refresh fetch
  const fetchSecurityLogs = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/v1/security-logs?limit=50');
      if (res.ok) {
        const data: SecurityEvent[] = await res.json();
        
        // Automated notification system: trigger toast alert when registering an event with 'High' severity
        if (isInitialLoadRef.current) {
          // On first load, seed seen IDs so we don't spam toasts for old history
          data.forEach(item => seenLogIdsRef.current.add(item.id));
          isInitialLoadRef.current = false;
        } else {
          // Identify any new incoming events
          data.forEach(item => {
            if (!seenLogIdsRef.current.has(item.id)) {
              seenLogIdsRef.current.add(item.id);

              // Automated notification check for High severity event
              if (item.severity.toUpperCase() === 'HIGH') {
                addToast({
                  title: item.title,
                  message: item.details || `High-severity attack intercepted on ${item.target} by edge security engine.`,
                  severity: 'HIGH',
                  sourceIp: item.sourceIp,
                  target: item.target,
                  category: item.category,
                  action: item.action,
                  timestamp: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                });
              } else if (item.severity.toUpperCase() === 'CRITICAL') {
                addToast({
                  title: item.title,
                  message: item.details || `Critical-level vulnerability exploit blocked on ${item.target}.`,
                  severity: 'CRITICAL',
                  sourceIp: item.sourceIp,
                  target: item.target,
                  category: item.category,
                  action: item.action,
                  timestamp: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                });
              }
            }
          });
        }

        setLogs(prev => {
          // Identify newly added IDs for flashing row animation
          if (prev.length > 0 && data.length > 0) {
            const prevIds = new Set(prev.map(p => p.id));
            const freshIds = new Set<string>();
            data.forEach(item => {
              if (!prevIds.has(item.id)) {
                freshIds.add(item.id);
              }
            });
            if (freshIds.size > 0) {
              setNewLogIds(freshIds);
              setTimeout(() => {
                setNewLogIds(new Set());
              }, 2500);
            }
          }
          return data;
        });

        const criticalCount = data.filter(e => e.severity === 'CRITICAL' || e.severity === 'HIGH').length;
        if (onAlertCountChange) {
          onAlertCountChange(criticalCount);
        }
      }
    } catch (err) {
      console.error('Failed to fetch security logs:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityLogs();
  }, [refreshTrigger]);

  // Periodic polling when live stream is active
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      fetchSecurityLogs(true);
    }, 4000);

    return () => clearInterval(interval);
  }, [isLive]);

  // Auto-scroll handler when new logs arrive
  useEffect(() => {
    if (autoScroll && scrollContainerRef.current) {
      if (logs.length > previousLogsLength.current) {
        scrollContainerRef.current.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }
    }
    previousLogsLength.current = logs.length;
  }, [logs, autoScroll]);

  // Simulate an inbound attack event
  const handleSimulateAttack = async (forceSeverity?: 'HIGH' | 'CRITICAL') => {
    setIsSimulating(true);
    try {
      const res = await fetch('/api/v1/security-logs/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(forceSeverity ? { severity: forceSeverity } : {})
      });
      if (res.ok) {
        await fetchSecurityLogs(true);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Copy IP helper
  const handleCopyIp = (ip: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    setTimeout(() => setCopiedIp(null), 2000);
  };

  // Helper to escape values for CSV RFC 4180
  const escapeCsvValue = (val: unknown): string => {
    if (val === null || val === undefined) return '""';
    const str = String(val);
    const escaped = str.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  // Export current event log as a CSV file for auditing purposes
  const handleExportCSV = () => {
    // Export the active list (filteredLogs if filtered, or all logs)
    const logsToExport = filteredLogs.length > 0 ? filteredLogs : logs;
    if (logsToExport.length === 0) {
      addToast({
        title: 'Export Warning',
        message: 'No security events are currently available to export.',
        severity: 'MEDIUM',
        duration: 3000
      });
      return;
    }

    const headers = [
      'Event ID',
      'Timestamp (ISO)',
      'Severity',
      'Category',
      'Action Taken',
      'Threat Title',
      'Source IP',
      'Origin Country',
      'Target Endpoint',
      'Protocol',
      'MITRE ATT&CK ID',
      'Forensic Details'
    ];

    const rows = logsToExport.map(log => [
      escapeCsvValue(log.id),
      escapeCsvValue(log.timestamp),
      escapeCsvValue(log.severity),
      escapeCsvValue(log.category),
      escapeCsvValue(log.action),
      escapeCsvValue(log.title),
      escapeCsvValue(log.sourceIp),
      escapeCsvValue(log.sourceCountry || 'N/A'),
      escapeCsvValue(log.target),
      escapeCsvValue(log.protocol),
      escapeCsvValue(log.mitreId || 'N/A'),
      escapeCsvValue(log.details)
    ].join(','));

    // Prepend UTF-8 BOM (\uFEFF) for Excel & audit tool compatibility
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    const timestampStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    downloadAnchor.setAttribute('href', url);
    downloadAnchor.setAttribute('download', `ccsafe-security-audit-logs-${timestampStr}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);

    // Confirmation notification
    addToast({
      title: 'Audit CSV Exported',
      message: `Exported ${logsToExport.length} security event logs to CSV audit ledger.`,
      severity: 'INFO',
      duration: 4500
    });
  };

  // Export logs to JSON
  const handleExportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ccsafe-security-logs-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Counts by severity
  const severityCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: logs.length,
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
      INFO: 0
    };
    logs.forEach(l => {
      const sev = l.severity.toUpperCase();
      if (counts[sev] !== undefined) counts[sev]++;
    });
    return counts;
  }, [logs]);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSeverity = selectedSeverity === 'ALL' || log.severity.toUpperCase() === selectedSeverity;
      if (!matchesSeverity) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        log.id.toLowerCase().includes(q) ||
        log.title.toLowerCase().includes(q) ||
        log.sourceIp.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.category.toLowerCase().includes(q) ||
        (log.mitreId && log.mitreId.toLowerCase().includes(q))
      );
    });
  }, [logs, selectedSeverity, searchQuery]);

  // Severity styling helper
  const getSeverityStyle = (severity: string) => {
    switch (severity.toUpperCase()) {
      case 'CRITICAL':
        return {
          badge: 'bg-red-500/20 text-red-400 border-red-500/40 shadow-red-500/10',
          dot: 'bg-red-500 animate-pulse',
          icon: <Flame className="w-3.5 h-3.5 text-red-400" />
        };
      case 'HIGH':
        return {
          badge: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
          dot: 'bg-orange-500',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
        };
      case 'MEDIUM':
        return {
          badge: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
          dot: 'bg-amber-400',
          icon: <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />
        };
      case 'LOW':
        return {
          badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40',
          dot: 'bg-cyan-400',
          icon: <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
        };
      case 'INFO':
      default:
        return {
          badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
          dot: 'bg-emerald-500',
          icon: <Info className="w-3.5 h-3.5 text-emerald-400" />
        };
    }
  };

  const getActionBadge = (action: string) => {
    switch (action.toUpperCase()) {
      case 'BLOCKED':
        return 'text-red-400 bg-red-950/60 border border-red-800/60';
      case 'QUARANTINED':
        return 'text-purple-400 bg-purple-950/60 border border-purple-800/60';
      case 'MITIGATED':
        return 'text-amber-400 bg-amber-950/60 border border-amber-800/60';
      case 'CHALLENGED':
        return 'text-yellow-400 bg-yellow-950/60 border border-yellow-800/60';
      case 'DROPPED':
        return 'text-blue-400 bg-blue-950/60 border border-blue-800/60';
      case 'FLAGGED':
        return 'text-orange-400 bg-orange-950/60 border border-orange-800/60';
      default:
        return 'text-emerald-400 bg-emerald-950/60 border border-emerald-800/60';
    }
  };

  const formatTimestamp = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      const now = Date.now();
      const diffSec = Math.floor((now - date.getTime()) / 1000);
      
      let relative = '';
      if (diffSec < 5) relative = 'just now';
      else if (diffSec < 60) relative = `${diffSec}s ago`;
      else if (diffSec < 3600) relative = `${Math.floor(diffSec / 60)}m ago`;
      else relative = `${Math.floor(diffSec / 3600)}h ago`;

      return { timeStr, relative, full: date.toLocaleString() };
    } catch {
      return { timeStr: isoString, relative: '', full: isoString };
    }
  };

  return (
    <div className={`glass-card p-6 neon-border relative overflow-hidden flex flex-col ${className}`}>
      {/* Background cyber grid lines subtle accent */}
      <div className="absolute top-0 right-0 w-96 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none -z-0"></div>

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 border-b border-primary/20 gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-navy/80 border border-primary/40 flex items-center justify-center shadow-lg shadow-primary/10">
            <Terminal className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
                Real-time Security Logs
              </h2>
              {/* Live stream badge */}
              <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase border transition-colors ${
                isLive 
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40' 
                  : 'bg-gray-800 text-gray-400 border-gray-700'
              }`}>
                <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-400 animate-ping' : 'bg-gray-500'}`} />
                <span>{isLive ? 'LIVE FEED' : 'PAUSED'}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <p className="text-xs text-gray-400 font-mono">
                Automated SIEM & WAF Telemetry • Ingesting real-time edge security events
              </p>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-orange-500/15 border border-orange-500/40 text-orange-300 font-mono">
                <Bell className="w-3 h-3 text-orange-400" /> Automated Toast Alerts: HIGH Severity
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Pause / Resume Live Stream */}
          <button
            onClick={() => setIsLive(!isLive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-semibold uppercase tracking-wider border transition-all ${
              isLive 
                ? 'bg-navy/70 border-gray-700 text-gray-300 hover:border-gray-500' 
                : 'bg-primary/20 border-primary/50 text-primary hover:bg-primary/30'
            }`}
            title={isLive ? "Pause live streaming" : "Resume live streaming"}
          >
            {isLive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-primary" />}
            <span>{isLive ? 'Pause Stream' : 'Resume'}</span>
          </button>

          {/* Auto-scroll toggle */}
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-semibold uppercase tracking-wider border transition-all ${
              autoScroll 
                ? 'bg-primary/10 border-primary/40 text-primary' 
                : 'bg-navy/70 border-gray-800 text-gray-400'
            }`}
            title="Toggle automatic scrolling to latest event"
          >
            <Radio className={`w-3.5 h-3.5 ${autoScroll ? 'text-primary' : 'text-gray-500'}`} />
            <span>Auto-Scroll: {autoScroll ? 'ON' : 'OFF'}</span>
          </button>

          {/* Inbound Attack Simulation (High Severity Alert Trigger) */}
          <button
            onClick={() => handleSimulateAttack('HIGH')}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/15 border border-orange-500/50 hover:bg-orange-500/25 text-orange-400 rounded text-xs font-mono font-semibold uppercase tracking-wider transition-colors disabled:opacity-50 shadow-sm"
            title="Trigger an automated High severity threat event to test toast notification"
          >
            <Bell className={`w-3.5 h-3.5 ${isSimulating ? 'animate-bounce' : 'text-orange-400'}`} />
            <span>{isSimulating ? 'Triggering...' : 'Trigger High Alert'}</span>
          </button>

          {/* Generic Inbound Attack Simulation */}
          <button
            onClick={() => handleSimulateAttack()}
            disabled={isSimulating}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/40 text-red-400 hover:bg-red-500/20 rounded text-xs font-mono font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
            title="Simulate a random inbound attack attempt"
          >
            <Zap className={`w-3.5 h-3.5 ${isSimulating ? 'animate-bounce' : 'text-red-400'}`} />
            <span>Simulate Threat</span>
          </button>

          {/* Export CSV for Auditing */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/50 hover:bg-emerald-500/25 text-emerald-300 rounded text-xs font-mono font-bold uppercase tracking-wider transition-colors shadow-sm"
            title="Export the current event log as a CSV audit report"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          {/* Export JSON (Secondary) */}
          <button
            onClick={handleExportLogs}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-navy/70 border border-gray-700 hover:border-gray-500 text-gray-300 rounded text-xs font-mono uppercase tracking-wider transition-colors"
            title="Export logs in JSON format"
          >
            <Download className="w-3.5 h-3.5 text-gray-400" />
            <span>JSON</span>
          </button>

          {/* Refresh button */}
          <button
            onClick={() => fetchSecurityLogs()}
            disabled={loading}
            className="p-1.5 bg-navy/70 border border-gray-700 hover:border-primary/50 text-gray-300 hover:text-primary rounded transition-colors disabled:opacity-50"
            title="Refresh events now"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Toolbar: Severity Pills & Search */}
      <div className="py-4 border-b border-gray-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
        {/* Severity Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'] as const).map(sev => {
            const isSelected = selectedSeverity === sev;
            const count = severityCounts[sev] || 0;
            let pillColor = 'border-gray-800 text-gray-400 hover:border-gray-700 bg-navy/40';
            
            if (isSelected) {
              if (sev === 'CRITICAL') pillColor = 'border-red-500/60 bg-red-500/20 text-red-300 font-bold';
              else if (sev === 'HIGH') pillColor = 'border-orange-500/60 bg-orange-500/20 text-orange-300 font-bold';
              else if (sev === 'MEDIUM') pillColor = 'border-amber-400/60 bg-amber-400/20 text-amber-300 font-bold';
              else if (sev === 'LOW') pillColor = 'border-cyan-500/60 bg-cyan-500/20 text-cyan-300 font-bold';
              else if (sev === 'INFO') pillColor = 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300 font-bold';
              else pillColor = 'border-primary/60 bg-primary/20 text-primary font-bold';
            }

            return (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider border transition-all flex items-center gap-1.5 ${pillColor}`}
              >
                <span>{sev}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-black/40' : 'bg-gray-800/80 text-gray-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search IP, Target, Vector, CVE..."
            className="w-full bg-navy/60 border border-gray-800 focus:border-primary/50 text-white placeholder-gray-500 text-xs rounded pl-9 pr-3 py-1.5 outline-none font-mono transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white text-xs font-mono"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Scrolling List Container */}
      <div 
        ref={scrollContainerRef}
        className="mt-3 overflow-y-auto max-h-[460px] pr-1.5 space-y-2.5 select-text relative z-10"
        style={{ scrollBehavior: 'smooth' }}
      >
        {loading && logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500">
            <RefreshCw className="w-7 h-7 text-primary animate-spin mb-3" />
            <p className="font-mono text-sm">INITIALIZING SECURITY STREAM...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-gray-500 border border-dashed border-gray-800 rounded">
            <ShieldCheck className="w-8 h-8 text-primary/60 mb-2" />
            <p className="text-sm font-semibold text-gray-400">No matching security events detected</p>
            <p className="text-xs font-mono text-gray-600 mt-1">Adjust severity filter or search parameters</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const style = getSeverityStyle(log.severity);
            const ts = formatTimestamp(log.timestamp);
            const isExpanded = expandedLogId === log.id;
            const isNewlyArrived = newLogIds.has(log.id);

            return (
              <div
                key={log.id}
                className={`rounded border transition-all duration-300 font-mono text-xs ${
                  isNewlyArrived
                    ? 'border-primary ring-1 ring-primary bg-primary/10 shadow-lg shadow-primary/20'
                    : isExpanded
                    ? 'border-primary/50 bg-navy/80 shadow-md'
                    : 'border-gray-800/80 bg-navy/40 hover:border-gray-700 hover:bg-navy/60'
                }`}
              >
                {/* Event Summary Bar */}
                <div 
                  onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  {/* Left Column: Timestamp, Severity, Title */}
                  <div className="flex items-start sm:items-center gap-3 flex-grow min-w-0">
                    {/* Timestamp with badge */}
                    <div className="flex flex-col items-start min-w-[80px] shrink-0">
                      <span className="text-gray-300 font-mono font-bold tracking-tight">
                        {ts.timeStr}
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {ts.relative || log.id}
                      </span>
                    </div>

                    {/* Severity Badge */}
                    <div className={`px-2 py-0.5 rounded border text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 shrink-0 shadow-sm ${style.badge}`}>
                      {style.icon}
                      <span>{log.severity}</span>
                    </div>

                    {/* Action Tag */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-wide uppercase shrink-0 ${getActionBadge(log.action)}`}>
                      {log.action}
                    </span>

                    {/* Event Title & Summary */}
                    <div className="min-w-0 flex-grow">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold truncate tracking-wide text-xs">
                          {log.title}
                        </span>
                        {log.mitreId && (
                          <span className="text-[10px] text-gray-400 bg-gray-900 border border-gray-800 px-1.5 py-0.2 rounded font-mono hidden md:inline">
                            {log.mitreId}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-gray-400 truncate flex items-center gap-2 mt-0.5">
                        <span className="text-primary font-mono">{log.sourceIp}</span>
                        {log.sourceCountry && (
                          <span className="text-gray-500 font-mono">[{log.sourceCountry}]</span>
                        )}
                        <span className="text-gray-600">→</span>
                        <span className="text-gray-300 truncate font-mono">{log.target}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Category & Expand Toggle */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span className="text-[11px] text-gray-400 px-2 py-0.5 bg-gray-900/80 rounded border border-gray-800 font-mono">
                      {log.category}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedLogId(isExpanded ? null : log.id);
                      }}
                      className="text-gray-400 hover:text-primary transition-colors p-1"
                      aria-label={isExpanded ? "Collapse telemetry" : "Expand telemetry"}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Forensic Drawer */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-gray-800/80 bg-black/40 text-xs font-mono space-y-3 animate-in fade-in duration-200">
                    {/* Telemetry Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Source Address</span>
                        <div className="flex items-center justify-between">
                          <span className="text-primary font-bold">{log.sourceIp}</span>
                          <button
                            onClick={(e) => handleCopyIp(log.sourceIp, e)}
                            className="text-gray-400 hover:text-white transition-colors"
                            title="Copy IP"
                          >
                            {copiedIp === log.sourceIp ? (
                              <Check className="w-3.5 h-3.5 text-secondary" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Origin Geo / Protocol</span>
                        <span className="text-white font-medium">
                          {log.sourceCountry || 'UNKNOWN'} • {log.protocol}
                        </span>
                      </div>

                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">MITRE ATT&CK</span>
                        <span className="text-secondary font-medium">
                          {log.mitreId || 'N/A'}
                        </span>
                      </div>

                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Timestamp (UTC/Local)</span>
                        <span className="text-gray-300 text-[11px] truncate block" title={ts.full}>
                          {ts.full}
                        </span>
                      </div>
                    </div>

                    {/* Target & URL Details */}
                    <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                      <span className="text-[10px] uppercase text-gray-500 block mb-1">Target Endpoint / Vector</span>
                      <code className="text-gray-300 break-all bg-black/60 px-2 py-1 rounded block border border-gray-800/80">
                        {log.target}
                      </code>
                    </div>

                    {/* Forensic Analysis Summary */}
                    <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                      <span className="text-[10px] uppercase text-gray-500 block mb-1">Forensic Analysis Summary</span>
                      <p className="text-gray-300 leading-relaxed text-xs">
                        {log.details}
                      </p>
                    </div>

                    {/* Forensic Quick Actions */}
                    <div className="flex flex-wrap items-center justify-between pt-1 gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-gray-500">Security Rule:</span>
                        <span className="text-[11px] text-primary font-mono bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                          RULE_{log.id}_AUTO_ENFORCE
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleCopyIp(log.sourceIp, e)}
                          className="px-2.5 py-1 bg-navy border border-gray-700 hover:border-primary/50 text-gray-300 text-[11px] rounded transition-colors flex items-center gap-1.5"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedIp === log.sourceIp ? 'IP Copied' : 'Copy IP'}</span>
                        </button>
                        <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded">
                          MITIGATION ACTIVE
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Metrics & Stream Stats */}
      <div className="pt-4 mt-3 border-t border-gray-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-gray-500 gap-2 relative z-10">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Showing <strong className="text-white">{filteredLogs.length}</strong> of <strong className="text-white">{logs.length}</strong> events
          </span>
          <span className="text-gray-600 hidden md:inline">|</span>
          <button
            onClick={handleExportCSV}
            className="text-[11px] text-emerald-400 hover:text-emerald-300 underline underline-offset-4 flex items-center gap-1 font-mono transition-colors"
            title="Download audit ledger as CSV"
          >
            <FileSpreadsheet className="w-3 h-3 text-emerald-400" />
            <span>Download Audit CSV ({filteredLogs.length} events)</span>
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-gray-400">
            Critical Alerts: <strong className="text-red-400">{severityCounts.CRITICAL}</strong>
          </span>
          <span className="text-gray-600">•</span>
          <span className="text-gray-400">
            High: <strong className="text-orange-400">{severityCounts.HIGH}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
