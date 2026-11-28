import React, { useState, useEffect } from 'react';
import { 
  Radar, 
  ExternalLink, 
  RefreshCw, 
  ShieldAlert, 
  Flame, 
  TrendingUp, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Globe, 
  Target, 
  Lock, 
  ShieldCheck, 
  BookOpen, 
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';

export interface ThreatVector {
  id: string;
  rank: number;
  title: string;
  category: string;
  severity: 'CRITICAL' | 'HIGH' | string;
  surgeRate: string;
  targetSectors: string;
  mitreTactic: string;
  summary: string;
  deepDiveAnalysis: string;
  mitigation: string;
  deepDiveUrl: string;
  source?: string;
  updatedAt?: string;
}

interface ThreatIntelligenceCardProps {
  className?: string;
  refreshTrigger?: number | Date;
}

export function ThreatIntelligenceCard({ className = "", refreshTrigger }: ThreatIntelligenceCardProps) {
  const [threats, setThreats] = useState<ThreatVector[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedThreatId, setExpandedThreatId] = useState<string | null>(null);
  const [activeModalThreat, setActiveModalThreat] = useState<ThreatVector | null>(null);

  const fetchThreatIntelligence = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/v1/threat-intelligence');
      if (res.ok) {
        const data = await res.json();
        setThreats(data);
      }
    } catch (err) {
      console.error('Failed to fetch threat intelligence:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreatIntelligence();
  }, [refreshTrigger]);

  const getSeverityBadge = (sev: string) => {
    const isCritical = sev.toUpperCase() === 'CRITICAL';
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1 border ${
        isCritical 
          ? 'bg-red-500/20 text-red-400 border-red-500/50 shadow-sm shadow-red-500/20' 
          : 'bg-orange-500/20 text-orange-400 border-orange-500/50'
      }`}>
        {isCritical ? <Flame className="w-3 h-3 text-red-400" /> : <ShieldAlert className="w-3 h-3 text-orange-400" />}
        <span>{sev}</span>
      </span>
    );
  };

  return (
    <div className={`glass-card p-6 neon-border relative overflow-hidden flex flex-col ${className}`}>
      {/* Ambient background glow */}
      <div className="absolute top-0 right-10 w-80 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 mb-5 border-b border-primary/20 gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-navy/80 border border-primary/40 flex items-center justify-center text-primary shadow-lg shadow-primary/10">
            <Radar className="w-5 h-5 text-primary animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
                Threat Intelligence
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-primary/15 text-primary border border-primary/40">
                TOP 5 EMERGING VECTORS
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <p className="text-xs text-emerald-400 font-mono">
                Grounded in Real-Time Web Research & Global Sensor Feeds
              </p>
            </div>
          </div>
        </div>

        {/* Header Action Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchThreatIntelligence()}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-navy/60 border border-gray-700 hover:border-primary/50 text-gray-300 hover:text-primary rounded text-xs font-mono font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
            title="Re-query web intelligence"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-primary' : ''}`} />
            <span>{loading ? 'Analyzing...' : 'Refresh Intel'}</span>
          </button>
        </div>
      </div>

      {/* Content List of Top 5 Emerging Threat Vectors */}
      <div className="space-y-3 relative z-10 flex-grow">
        {loading && threats.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500">
            <RefreshCw className="w-8 h-8 text-primary animate-spin mb-3" />
            <p className="font-mono text-xs tracking-widest uppercase">Synthesizing Web Threat Intelligence...</p>
          </div>
        ) : threats.length === 0 ? (
          <div className="text-center py-12 text-gray-500 font-mono text-xs">
            No threat intelligence data currently retrieved. Click refresh to query.
          </div>
        ) : (
          threats.slice(0, 5).map((threat, idx) => {
            const isExpanded = expandedThreatId === threat.id;

            return (
              <div
                key={threat.id || idx}
                className={`rounded border transition-all duration-200 font-mono text-xs ${
                  isExpanded
                    ? 'border-primary/60 bg-navy/80 shadow-lg'
                    : 'border-gray-800/80 bg-navy/40 hover:border-gray-700 hover:bg-navy/60'
                }`}
              >
                {/* Header row */}
                <div 
                  onClick={() => setExpandedThreatId(isExpanded ? null : threat.id)}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-start md:items-center gap-3.5 flex-grow min-w-0">
                    {/* Rank Badge */}
                    <div className="w-7 h-7 rounded border border-primary/40 bg-black/60 flex items-center justify-center text-primary font-bold text-xs shrink-0 shadow-inner">
                      #{threat.rank || idx + 1}
                    </div>

                    {/* Severity Badge */}
                    <div className="shrink-0">
                      {getSeverityBadge(threat.severity)}
                    </div>

                    {/* Surge Rate */}
                    {threat.surgeRate && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-red-400 font-semibold shrink-0">
                        <TrendingUp className="w-3 h-3 text-red-400" />
                        {threat.surgeRate}
                      </span>
                    )}

                    {/* Title and Category */}
                    <div className="min-w-0 flex-grow">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white tracking-wide truncate group-hover:text-primary transition-colors">
                          {threat.title}
                        </h3>
                        <span className="text-[10px] text-gray-400 bg-black/50 border border-gray-800 px-1.5 py-0.2 rounded hidden lg:inline">
                          {threat.category}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-1 font-sans mt-0.5">
                        {threat.summary}
                      </p>
                    </div>
                  </div>

                  {/* Actions Right */}
                  <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 pt-1 md:pt-0 border-t md:border-t-0 border-gray-800/60">
                    {/* Direct External Link */}
                    <a
                      href={threat.deepDiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-black transition-all text-[11px] font-bold uppercase tracking-wider group"
                      title="Open external research bulletin in a new tab"
                    >
                      <span>Research Bulletin</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>

                    {/* Expand Details Toggle */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedThreatId(isExpanded ? null : threat.id);
                      }}
                      className="text-gray-400 hover:text-primary p-1 transition-colors"
                      aria-label={isExpanded ? "Collapse deep dive" : "Expand deep dive"}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Deep Dive Section */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-800/80 bg-black/40 text-xs space-y-3.5 animate-in fade-in duration-200">
                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                      <div className="p-3 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Target Sectors</span>
                        <span className="text-white font-medium block truncate">
                          {threat.targetSectors || 'Critical Infrastructure, Enterprise'}
                        </span>
                      </div>

                      <div className="p-3 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">MITRE ATT&CK Tactic</span>
                        <span className="text-secondary font-medium block truncate">
                          {threat.mitreTactic || 'T1059 / T1190'}
                        </span>
                      </div>

                      <div className="p-3 rounded bg-navy/60 border border-gray-800">
                        <span className="text-[10px] uppercase text-gray-500 block mb-1">Intel Source & Grounding</span>
                        <span className="text-gray-300 block truncate">
                          {threat.source || 'FortiGuard / CISA Web Advisory'}
                        </span>
                      </div>
                    </div>

                    {/* Technical Mechanism Breakdown */}
                    <div className="p-3.5 rounded bg-navy/60 border border-gray-800">
                      <span className="text-[10px] uppercase text-gray-400 block mb-1 font-bold tracking-wider">
                        Technical Deep-Dive Analysis
                      </span>
                      <p className="text-gray-300 leading-relaxed font-sans text-xs">
                        {threat.deepDiveAnalysis || threat.summary}
                      </p>
                    </div>

                    {/* Recommended Defensive Mitigation */}
                    <div className="p-3.5 rounded bg-emerald-950/20 border border-emerald-800/40">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-1 uppercase text-[10px]">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Recommended Defensive Countermeasure</span>
                      </div>
                      <p className="text-emerald-200/90 leading-relaxed font-sans text-xs">
                        {threat.mitigation}
                      </p>
                    </div>

                    {/* Full deep-dive link bar */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-gray-800/60">
                      <span className="text-[11px] text-gray-400 font-mono flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-primary" />
                        Primary Advisory URL:
                        <a 
                          href={threat.deepDiveUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-primary hover:underline truncate max-w-xs md:max-w-md"
                        >
                          {threat.deepDiveUrl}
                        </a>
                      </span>

                      <a
                        href={threat.deepDiveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary to-secondary text-background font-bold tracking-wider uppercase text-xs rounded hover:opacity-95 transition-opacity shadow-md"
                      >
                        <span>Deep Dive into Threat</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-4 mt-4 border-t border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-gray-500 gap-2 relative z-10">
        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-primary" />
          <span>Curated from global sensor networks, CVE databases, and intelligence advisories</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-400">
          <Sparkles className="w-3 h-3 text-secondary" />
          <span>Automated LLM Search Synthesis Active</span>
        </div>
      </div>
    </div>
  );
}
