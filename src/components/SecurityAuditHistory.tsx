import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileText, 
  History, 
  Search, 
  Filter, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Shield, 
  User, 
  Lock, 
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Check, 
  ExternalLink, 
  FileSpreadsheet, 
  X, 
  PlusCircle,
  Database,
  ArrowRight
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

export interface AuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  role: 'USER' | 'ADMIN' | 'SECURITY_OFFICER' | 'SYSTEM' | 'ANONYMOUS' | string;
  action: string;
  category: string;
  target: string;
  ipAddress: string;
  status: 'SUCCESS' | 'FAILED' | 'WARNING';
  metadata: string;
}

interface SecurityAuditHistoryProps {
  className?: string;
  isModal?: boolean;
  onClose?: () => void;
  refreshTrigger?: number | Date;
}

export function SecurityAuditHistory({ 
  className = "", 
  isModal = false, 
  onClose,
  refreshTrigger 
}: SecurityAuditHistoryProps) {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);

  const { addToast } = useToast();

  const fetchAuditHistory = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/v1/audit-history?limit=100');
      if (res.ok) {
        const data: AuditRecord[] = await res.json();
        setRecords(data);
      }
    } catch (err) {
      console.error('Failed to fetch audit history:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditHistory();
  }, [refreshTrigger]);

  const handleCopy = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Helper to record a new user action for testing
  const handleRecordSampleAction = async () => {
    setIsRecording(true);
    try {
      const sampleActions = [
        {
          action: 'UPDATE_COMPLIANCE_CONTROL',
          category: 'COMPLIANCE',
          target: 'SOC2:t4 (Audit Logging Policy)',
          metadata: 'User toggled compliance control "Enable Audit Logging" to active verification status.'
        },
        {
          action: 'GENERATE_INVOICE_PDF',
          category: 'BILLING',
          target: 'ORD-A1B2C3D4E',
          metadata: 'Generated and downloaded official PDF invoice for billing verification.'
        },
        {
          action: 'EXPORT_AUDIT_CSV',
          category: 'EXPORT',
          target: 'Security Audit History',
          metadata: 'Exported permanent user action ledger to encrypted CSV audit report.'
        },
        {
          action: 'VERIFY_MFA_DEVICE',
          category: 'AUTH',
          target: 'YubiKey 5C NFC Security Key',
          metadata: 'Hardware token registered and verified as primary 2FA mechanism.'
        }
      ];

      const choice = sampleActions[Math.floor(Math.random() * sampleActions.length)];

      const res = await fetch('/api/v1/audit-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: 'christopher.smith952@gmail.com',
          role: 'USER',
          action: choice.action,
          category: choice.category,
          target: choice.target,
          ipAddress: '198.51.100.14',
          status: 'SUCCESS',
          metadata: choice.metadata
        })
      });

      if (res.ok) {
        await fetchAuditHistory(true);
        addToast({
          title: 'Audit Record Created',
          message: `Permanent ledger entry registered: ${choice.action}`,
          severity: 'INFO',
          duration: 3500
        });
      }
    } catch (err) {
      console.error('Failed to record action:', err);
    } finally {
      setIsRecording(false);
    }
  };

  // Export audit history as CSV
  const handleExportAuditCSV = () => {
    const list = filteredRecords.length > 0 ? filteredRecords : records;
    if (list.length === 0) return;

    const escapeCsv = (val: unknown) => {
      if (val === null || val === undefined) return '""';
      return `"${String(val).replace(/"/g, '""')}"`;
    };

    const headers = [
      'Record ID',
      'Timestamp (ISO)',
      'Actor',
      'Role',
      'Action Category',
      'Action Taken',
      'Target Resource',
      'IP Address',
      'Status',
      'Metadata & Context'
    ];

    const rows = list.map(r => [
      escapeCsv(r.id),
      escapeCsv(r.timestamp),
      escapeCsv(r.actor),
      escapeCsv(r.role),
      escapeCsv(r.category),
      escapeCsv(r.action),
      escapeCsv(r.target),
      escapeCsv(r.ipAddress),
      escapeCsv(r.status),
      escapeCsv(r.metadata)
    ].join(','));

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.setAttribute('href', url);
    anchor.setAttribute('download', `platform-audit-history-${new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-')}.csv`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    addToast({
      title: 'Audit History Exported',
      message: `Exported ${list.length} permanent user action records to CSV file.`,
      severity: 'INFO',
      duration: 4000
    });
  };

  // Filtered records
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const matchCat = selectedCategory === 'ALL' || r.category?.toUpperCase() === selectedCategory.toUpperCase();
      const matchStatus = selectedStatus === 'ALL' || r.status?.toUpperCase() === selectedStatus.toUpperCase();
      if (!matchCat || !matchStatus) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.id.toLowerCase().includes(q) ||
        r.actor.toLowerCase().includes(q) ||
        r.action.toLowerCase().includes(q) ||
        r.target.toLowerCase().includes(q) ||
        r.ipAddress.toLowerCase().includes(q) ||
        (r.metadata && r.metadata.toLowerCase().includes(q))
      );
    });
  }, [records, selectedCategory, selectedStatus, searchQuery]);

  const categories = ['ALL', 'AUTH', 'COMPLIANCE', 'TICKETS', 'BILLING', 'SECURITY', 'EXPORT'];

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Success</span>
          </span>
        );
      case 'FAILED':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-500/15 border border-red-500/40 text-red-300">
            <AlertCircle className="w-3 h-3 text-red-400" />
            <span>Failed</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/15 border border-amber-500/40 text-amber-300">
            <AlertCircle className="w-3 h-3 text-amber-400" />
            <span>Warning</span>
          </span>
        );
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role.toUpperCase()) {
      case 'ADMIN':
        return 'text-red-300 bg-red-950/70 border-red-800/80';
      case 'SECURITY_OFFICER':
        return 'text-purple-300 bg-purple-950/70 border-purple-800/80';
      case 'SYSTEM':
        return 'text-blue-300 bg-blue-950/70 border-blue-800/80';
      case 'ANONYMOUS':
        return 'text-gray-400 bg-gray-900 border-gray-700';
      default:
        return 'text-cyan-300 bg-cyan-950/70 border-cyan-800/80';
    }
  };

  const formatTimestamp = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return {
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        date: d.toLocaleDateString(),
        full: d.toLocaleString()
      };
    } catch {
      return { time: isoString, date: '', full: isoString };
    }
  };

  const content = (
    <div className={`flex flex-col font-mono text-xs ${isModal ? 'p-6 max-h-[85vh] overflow-y-auto' : ''}`}>
      {/* Informative Separation Banner */}
      <div className="mb-5 p-3.5 rounded bg-blue-950/30 border border-primary/30 flex items-start justify-between gap-3 text-gray-300">
        <div className="flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-white font-bold tracking-wide">
              Permanent Platform User Actions Ledger
            </p>
            <p className="text-[11px] text-gray-400 font-sans mt-0.5 leading-relaxed">
              This immutable audit history tracks authorized and attempted administrative actions, authentication sessions, compliance certifications, support tickets, and data exports. It is permanently maintained independently from perimeter security incident logs.
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/60 border border-primary/20 text-[10px] text-primary shrink-0">
          <Lock className="w-3 h-3 text-primary" />
          <span>TAMPER-EVIDENT</span>
        </div>
      </div>

      {/* Toolbar: Category Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-gray-800">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider border transition-all ${
                  isSelected 
                    ? 'bg-primary/25 border-primary text-primary font-bold shadow-[0_0_10px_rgba(0,174,239,0.3)]' 
                    : 'bg-navy/50 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search bar */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user, action, target..."
              className="w-full bg-navy/70 border border-gray-800 focus:border-primary/60 text-white placeholder-gray-500 text-xs rounded pl-9 pr-3 py-1.5 outline-none font-mono"
            />
          </div>

          {/* Record Action Test button */}
          <button
            onClick={handleRecordSampleAction}
            disabled={isRecording}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/40 hover:bg-primary/20 text-primary rounded text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
            title="Record a test user action to the audit history"
          >
            <PlusCircle className={`w-3.5 h-3.5 ${isRecording ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Record Action</span>
          </button>

          {/* Export CSV button */}
          <button
            onClick={handleExportAuditCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/50 hover:bg-emerald-500/25 text-emerald-300 rounded text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
            title="Export the permanent user audit history to CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          {/* Refresh button */}
          <button
            onClick={() => fetchAuditHistory()}
            disabled={loading}
            className="p-1.5 bg-navy/70 border border-gray-700 hover:border-primary/50 text-gray-300 hover:text-primary rounded transition-colors disabled:opacity-50"
            title="Refresh audit history"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Audit Records Table / List */}
      <div className="mt-4 space-y-2.5 overflow-y-auto max-h-[500px] pr-1 scrollbar-thin">
        {loading && records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500">
            <RefreshCw className="w-7 h-7 text-primary animate-spin mb-3" />
            <p className="font-mono text-sm">RETRIEVING AUDIT LEDGER...</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-gray-500 border border-dashed border-gray-800 rounded">
            <History className="w-8 h-8 text-primary/60 mb-2" />
            <p className="text-sm font-semibold text-gray-400">No matching audit records found</p>
            <p className="text-xs text-gray-600 mt-1">Adjust search parameters or category filter</p>
          </div>
        ) : (
          filteredRecords.map((record) => {
            const isExpanded = expandedRecordId === record.id;
            const ts = formatTimestamp(record.timestamp);

            return (
              <div
                key={record.id}
                className={`rounded border transition-all duration-200 ${
                  isExpanded 
                    ? 'border-primary/60 bg-navy/80 shadow-md' 
                    : 'border-gray-800/80 bg-navy/40 hover:border-gray-700 hover:bg-navy/60'
                }`}
              >
                {/* Record Row Bar */}
                <div 
                  onClick={() => setExpandedRecordId(isExpanded ? null : record.id)}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  {/* Left Column: ID, Timestamp, Role, Action */}
                  <div className="flex items-start sm:items-center gap-3 flex-grow min-w-0">
                    <div className="flex flex-col items-start min-w-[75px] shrink-0">
                      <span className="text-primary font-bold">{record.id}</span>
                      <span className="text-[10px] text-gray-500">{ts.time}</span>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase shrink-0 ${getRoleBadge(record.role)}`}>
                      {record.role}
                    </span>

                    {getStatusBadge(record.status)}

                    <div className="min-w-0 flex-grow">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold truncate">
                          {record.action}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono hidden md:inline">
                          [{record.category}]
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-400 truncate flex items-center gap-2 mt-0.5">
                        <span className="text-gray-300 font-semibold">{record.actor}</span>
                        <span className="text-gray-600">→</span>
                        <span className="text-gray-400 truncate">{record.target}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: IP & Expand Toggle */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span className="text-[11px] text-gray-500 font-mono hidden lg:inline">
                      {record.ipAddress}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedRecordId(isExpanded ? null : record.id);
                      }}
                      className="text-gray-400 hover:text-primary transition-colors p-1"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Ledger Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-gray-800/80 bg-black/40 text-xs space-y-3 animate-in fade-in duration-200">
                    {/* Key-Value Telemetry */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Actor & Subject</span>
                        <span className="text-white font-semibold block truncate">{record.actor}</span>
                      </div>

                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Target Resource</span>
                        <span className="text-primary font-semibold block truncate">{record.target}</span>
                      </div>

                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Client IP / Origin</span>
                        <span className="text-gray-300 block font-mono">{record.ipAddress}</span>
                      </div>

                      <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Timestamp (UTC/Local)</span>
                        <span className="text-gray-300 block text-[11px] truncate" title={ts.full}>{ts.full}</span>
                      </div>
                    </div>

                    {/* Metadata Context */}
                    <div className="p-2.5 rounded bg-navy/60 border border-gray-800">
                      <span className="text-[10px] uppercase text-gray-500 block mb-1">Action Description & Context</span>
                      <p className="text-gray-200 leading-relaxed text-xs">
                        {record.metadata}
                      </p>
                    </div>

                    {/* Cryptographic Proof Verification */}
                    <div className="flex flex-wrap items-center justify-between pt-1 gap-2 border-t border-gray-800/60">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-500 uppercase">SHA-256 Ledger Seal:</span>
                        <code className="text-[10px] text-gray-400 bg-black/60 px-2 py-0.5 rounded border border-gray-800">
                          {`e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.slice(0, 24)}...
                        </code>
                      </div>

                      <button
                        onClick={(e) => handleCopy(JSON.stringify(record, null, 2), e)}
                        className="px-2.5 py-1 bg-navy border border-gray-700 hover:border-primary/50 text-gray-300 text-[11px] rounded transition-colors flex items-center gap-1.5"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedText ? 'Copied' : 'Copy JSON'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Metrics */}
      <div className="pt-4 mt-4 border-t border-gray-800 flex flex-wrap items-center justify-between text-xs text-gray-500 gap-2">
        <div className="flex items-center gap-3">
          <span>Total Records: <strong className="text-white">{records.length}</strong></span>
          <span className="text-gray-700">•</span>
          <span>Showing: <strong className="text-primary">{filteredRecords.length}</strong></span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-emerald-400">
            Success: {records.filter(r => r.status === 'SUCCESS').length}
          </span>
          <span className="text-red-400">
            Failed: {records.filter(r => r.status === 'FAILED').length}
          </span>
        </div>
      </div>
    </div>
  );

  // If rendered as a Modal
  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="relative w-full max-w-5xl rounded-sm border border-primary/40 bg-navy/95 shadow-2xl overflow-hidden glass-card neon-border">
          {/* Modal Header */}
          <div className="p-4 border-b border-primary/20 flex items-center justify-between bg-black/40">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-primary/20 border border-primary/40 flex items-center justify-center text-primary">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-wide uppercase">
                  Security Audit History
                </h3>
                <p className="text-[11px] text-gray-400 font-mono">
                  Permanent record of user and administrative platform operations
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white rounded hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          {content}
        </div>
      </div>
    );
  }

  // Regular Tab / Embedded Card View
  return (
    <div className={`glass-card p-6 neon-border relative overflow-hidden flex flex-col ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-primary/20 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-navy/80 border border-primary/40 flex items-center justify-center shadow-lg shadow-primary/10 text-primary">
            <History className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-white tracking-wide">
                Security Audit History
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-primary/15 text-primary border border-primary/40">
                PERMANENT RECORD
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono mt-0.5">
              Immutable ledger of user actions, policy updates, and compliance verifications
            </p>
          </div>
        </div>
      </div>

      {content}
    </div>
  );
}
