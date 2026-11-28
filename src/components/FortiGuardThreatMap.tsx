import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Globe, 
  Activity, 
  ShieldAlert, 
  Play, 
  Pause, 
  Maximize2, 
  Minimize2, 
  RotateCcw, 
  Zap, 
  ExternalLink, 
  Flame, 
  Radio, 
  Layers, 
  Crosshair,
  Volume2,
  VolumeX,
  Target,
  ArrowUpRight
} from 'lucide-react';

interface CountryNode {
  code: string;
  name: string;
  lat: number;
  lng: number;
  flag: string;
}

const GLOBAL_NODES: Record<string, CountryNode> = {
  US: { code: 'US', name: 'United States', lat: 38.5, lng: -97.5, flag: '🇺🇸' },
  CA: { code: 'CA', name: 'Canada', lat: 56.1, lng: -106.3, flag: '🇨🇦' },
  GB: { code: 'GB', name: 'United Kingdom', lat: 55.3, lng: -3.4, flag: '🇬🇧' },
  DE: { code: 'DE', name: 'Germany', lat: 51.1, lng: 10.4, flag: '🇩🇪' },
  FR: { code: 'FR', name: 'France', lat: 46.2, lng: 2.2, flag: '🇫🇷' },
  NL: { code: 'NL', name: 'Netherlands', lat: 52.1, lng: 5.2, flag: '🇳🇱' },
  RU: { code: 'RU', name: 'Russia', lat: 61.5, lng: 105.3, flag: '🇷🇺' },
  CN: { code: 'CN', name: 'China', lat: 35.8, lng: 104.1, flag: '🇨🇳' },
  JP: { code: 'JP', name: 'Japan', lat: 36.2, lng: 138.2, flag: '🇯🇵' },
  KR: { code: 'KR', name: 'South Korea', lat: 35.9, lng: 127.7, flag: '🇰🇷' },
  IN: { code: 'IN', name: 'India', lat: 20.5, lng: 78.9, flag: '🇮🇳' },
  SG: { code: 'SG', name: 'Singapore', lat: 1.3, lng: 103.8, flag: '🇸🇬' },
  AU: { code: 'AU', name: 'Australia', lat: -25.2, lng: 133.7, flag: '🇦🇺' },
  BR: { code: 'BR', name: 'Brazil', lat: -14.2, lng: -51.9, flag: '🇧🇷' },
  ZA: { code: 'ZA', name: 'South Africa', lat: -30.5, lng: 25.0, flag: '🇿🇦' },
  AE: { code: 'AE', name: 'UAE', lat: 23.4, lng: 53.8, flag: '🇦🇪' },
  IL: { code: 'IL', name: 'Israel', lat: 31.0, lng: 34.8, flag: '🇮🇱' },
  PL: { code: 'PL', name: 'Poland', lat: 51.9, lng: 19.1, flag: '🇵🇱' },
  UA: { code: 'UA', name: 'Ukraine', lat: 48.3, lng: 31.1, flag: '🇺🇦' },
  SE: { code: 'SE', name: 'Sweden', lat: 60.1, lng: 18.6, flag: '🇸🇪' }
};

interface AttackEvent {
  id: string;
  source: CountryNode;
  target: CountryNode;
  sourceIp: string;
  targetIp: string;
  category: 'Exploit' | 'DDoS' | 'Malware' | 'BruteForce' | 'Recon';
  signature: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  port: number;
  timestamp: string;
  progress: number; // 0 to 1
  speed: number;
  color: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  controlX: number;
  controlY: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const ATTACK_TEMPLATES = [
  { category: 'Exploit' as const, signature: 'FortiOS SSL-VPN Heap Overflow (CVE-2024-21762)', port: 8443, severity: 'CRITICAL' as const, color: '#ef4444' },
  { category: 'Exploit' as const, signature: 'Apache Log4j Remote Code Execution (CVE-2021-44228)', port: 443, severity: 'CRITICAL' as const, color: '#ff2e56' },
  { category: 'DDoS' as const, signature: 'NTP Monlist Amplification Reflection Flood', port: 123, severity: 'HIGH' as const, color: '#f97316' },
  { category: 'DDoS' as const, signature: 'HTTP/2 Rapid Reset Flooding (CVE-2023-44487)', port: 443, severity: 'HIGH' as const, color: '#fb923c' },
  { category: 'Malware' as const, signature: 'LockBit 3.0 Ransomware Command Beacon', port: 445, severity: 'CRITICAL' as const, color: '#ec4899' },
  { category: 'Malware' as const, signature: 'DarkGate Loader PowerShell Dropper Injection', port: 8080, severity: 'HIGH' as const, color: '#d946ef' },
  { category: 'BruteForce' as const, signature: 'Automated SSH Distributed Dictionary Attack', port: 22, severity: 'MEDIUM' as const, color: '#eab308' },
  { category: 'BruteForce' as const, signature: 'Exchange Web Services Password Spray', port: 443, severity: 'HIGH' as const, color: '#f59e0b' },
  { category: 'Recon' as const, signature: 'ZMap Shodan Port 443 Horizontal Sweep', port: 443, severity: 'MEDIUM' as const, color: '#00AEEF' },
  { category: 'Recon' as const, signature: 'Masscan Internet-Wide Vulnerability Probe', port: 80, severity: 'MEDIUM' as const, color: '#38bdf8' }
];

// Simplified continent landmass polygons for SVG/Canvas rendering
const CONTINENT_PATHS = [
  // North America
  "M 120,60 L 170,50 L 250,50 L 290,90 L 260,140 L 230,170 L 190,200 L 160,250 L 175,270 L 160,290 L 130,220 L 90,170 L 80,120 L 100,70 Z",
  // Greenland
  "M 300,30 L 350,35 L 360,75 L 310,95 L 290,60 Z",
  // South America
  "M 220,290 L 265,310 L 290,360 L 280,430 L 240,490 L 210,430 L 205,350 L 210,310 Z",
  // Europe
  "M 430,80 L 490,75 L 530,95 L 520,135 L 480,160 L 440,150 L 415,115 Z",
  // Africa
  "M 440,170 L 515,170 L 550,220 L 540,290 L 510,380 L 470,390 L 430,300 L 420,220 Z",
  // Asia
  "M 535,85 L 630,70 L 760,85 L 810,135 L 790,220 L 720,250 L 640,230 L 590,200 L 540,160 Z",
  // Japan / East islands
  "M 800,140 L 815,150 L 810,180 L 795,170 Z",
  // Australia
  "M 740,320 L 820,315 L 840,370 L 800,420 L 740,400 L 720,350 Z"
];

export function FortiGuardThreatMap() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Live counters
  const [attacksToday, setAttacksToday] = useState<number>(58941200);
  const [attacksPerSec, setAttacksPerSec] = useState<number>(1648);
  const [recentFeed, setRecentFeed] = useState<AttackEvent[]>([]);

  // Country counts for leaderboards
  const [targetCounts, setTargetCounts] = useState<Record<string, number>>({
    US: 18450,
    DE: 11200,
    JP: 9800,
    GB: 9100,
    FR: 7400,
    NL: 6200,
    AU: 5100
  });

  const [originCounts, setOriginCounts] = useState<Record<string, number>>({
    RU: 19800,
    CN: 17200,
    NL: 9400,
    US: 8900,
    BR: 7200,
    IN: 6800,
    UA: 4900
  });

  // Active attacks in transit
  const attacksRef = useRef<AttackEvent[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const lastSpawnRef = useRef<number>(Date.now());
  const animationFrameId = useRef<number | null>(null);

  // Sound chime synthesizer via Web Audio API (optional, user toggleable)
  const audioContextRef = useRef<AudioContext | null>(null);

  const playImpactSound = (severity: string) => {
    if (!soundEnabled) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = severity === 'CRITICAL' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(severity === 'CRITICAL' ? 320 : 540, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {
      // Audio autoplay policy handled silently
    }
  };

  // Convert lat/lng to canvas x/y
  const projectCoords = (lat: number, lng: number, width: number, height: number) => {
    // Equirectangular projection with margin padding
    const x = ((lng + 180) / 360) * width;
    const y = ((85 - lat) / 170) * height;
    return { x, y };
  };

  // Spawn a new random attack
  const spawnAttack = (forcedSource?: string, forcedTarget?: string) => {
    const keys = Object.keys(GLOBAL_NODES);
    const srcKey = forcedSource || keys[Math.floor(Math.random() * keys.length)];
    let tgtKey = forcedTarget || keys[Math.floor(Math.random() * keys.length)];
    while (tgtKey === srcKey) {
      tgtKey = keys[Math.floor(Math.random() * keys.length)];
    }

    const source = GLOBAL_NODES[srcKey];
    const target = GLOBAL_NODES[tgtKey];

    const template = ATTACK_TEMPLATES[Math.floor(Math.random() * ATTACK_TEMPLATES.length)];

    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const height = canvas.height;

    const start = projectCoords(source.lat, source.lng, width, height);
    const end = projectCoords(target.lat, target.lng, width, height);

    // Calculate curved arc control point (arch upward or outward based on distance)
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    const archFactor = Math.min(180, Math.max(40, dist * 0.35));
    const controlX = midX;
    const controlY = Math.max(20, midY - archFactor);

    const randomSrcIp = `${Math.floor(Math.random() * 200 + 20)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254 + 1)}`;
    const randomTgtIp = `104.${Math.floor(Math.random() * 100 + 20)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254 + 1)}`;

    const newAttack: AttackEvent = {
      id: `ATK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      source,
      target,
      sourceIp: randomSrcIp,
      targetIp: randomTgtIp,
      category: template.category,
      signature: template.signature,
      severity: template.severity,
      port: template.port,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      progress: 0,
      speed: (0.006 + Math.random() * 0.008) * speedMultiplier,
      color: template.color,
      startX: start.x,
      startY: start.y,
      targetX: end.x,
      targetY: end.y,
      controlX,
      controlY
    };

    attacksRef.current.push(newAttack);

    // Update real-time feed
    setRecentFeed(prev => [newAttack, ...prev.slice(0, 14)]);

    // Update stats
    setAttacksToday(prev => prev + 1);
    setOriginCounts(prev => ({ ...prev, [srcKey]: (prev[srcKey] || 0) + 1 }));
    setTargetCounts(prev => ({ ...prev, [tgtKey]: (prev[tgtKey] || 0) + 1 }));
  };

  // Resize canvas to container
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isFullscreen]);

  // Main Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

    const render = () => {
      if (!running) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle coordinate grid lines
      ctx.strokeStyle = 'rgba(0, 174, 239, 0.07)';
      ctx.lineWidth = 1;
      // Latitude lines
      for (let y = 0; y < height; y += height / 6) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      // Longitude lines
      for (let x = 0; x < width; x += width / 12) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // 2. Draw continent outlines scaled to canvas
      ctx.fillStyle = 'rgba(10, 26, 47, 0.5)';
      ctx.strokeStyle = 'rgba(0, 174, 239, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.save();
      const scaleX = width / 900;
      const scaleY = height / 520;
      ctx.scale(scaleX, scaleY);
      CONTINENT_PATHS.forEach(pathStr => {
        const p = new Path2D(pathStr);
        ctx.fill(p);
        ctx.stroke(p);
      });
      ctx.restore();

      // 3. Draw Country Node Targets / Hubs
      Object.values(GLOBAL_NODES).forEach(node => {
        const pos = projectCoords(node.lat, node.lng, width, height);

        // Ambient ring
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 174, 239, 0.4)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = '#00AEEF';
        ctx.fill();
      });

      // 4. Update and Draw Attack Arcs & Flying Photons
      if (isPlaying) {
        const now = Date.now();
        // Spawn periodic attacks based on speed
        if (now - lastSpawnRef.current > (500 / speedMultiplier)) {
          spawnAttack();
          lastSpawnRef.current = now;
        }
      }

      const activeAttacks = attacksRef.current;
      for (let i = activeAttacks.length - 1; i >= 0; i--) {
        const atk = activeAttacks[i];

        if (isPlaying) {
          atk.progress += atk.speed;
        }

        // Filter condition
        if (selectedFilter !== 'ALL' && atk.category.toUpperCase() !== selectedFilter.toUpperCase()) {
          continue;
        }

        // Draw curved ballistic trajectory arc (faint guide)
        ctx.beginPath();
        ctx.moveTo(atk.startX, atk.startY);
        ctx.quadraticCurveTo(atk.controlX, atk.controlY, atk.targetX, atk.targetY);
        ctx.strokeStyle = atk.color + '33'; // ~20% opacity
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Calculate current point on quadratic bezier: B(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
        const t = Math.min(1, atk.progress);
        const invT = 1 - t;
        const curX = invT * invT * atk.startX + 2 * invT * t * atk.controlX + t * t * atk.targetX;
        const curY = invT * invT * atk.startY + 2 * invT * t * atk.controlY + t * t * atk.targetY;

        // Tail point slightly behind current position
        const tTail = Math.max(0, t - 0.12);
        const invTTail = 1 - tTail;
        const tailX = invTTail * invTTail * atk.startX + 2 * invTTail * tTail * atk.controlX + tTail * tTail * atk.targetX;
        const tailY = invTTail * invTTail * atk.startY + 2 * invTTail * tTail * atk.controlY + tTail * tTail * atk.targetY;

        // Draw laser trail
        const gradient = ctx.createLinearGradient(tailX, tailY, curX, curY);
        gradient.addColorStop(0, atk.color + '00');
        gradient.addColorStop(0.7, atk.color + 'aa');
        gradient.addColorStop(1, '#ffffff');

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(curX, curY);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Draw Glowing Photon Head
        ctx.beginPath();
        ctx.arc(curX, curY, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = atk.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow

        // Check if attack reached destination
        if (atk.progress >= 1) {
          // Trigger blast ripple at destination
          ripplesRef.current.push({
            x: atk.targetX,
            y: atk.targetY,
            radius: 2,
            maxRadius: 28,
            alpha: 1,
            color: atk.color
          });

          playImpactSound(atk.severity);

          // Remove completed attack
          activeAttacks.splice(i, 1);
        }
      }

      // 5. Update and Draw Expanding Impact Ripples
      const activeRipples = ripplesRef.current;
      for (let r = activeRipples.length - 1; r >= 0; r--) {
        const rip = activeRipples[r];
        if (isPlaying) {
          rip.radius += 1.2 * speedMultiplier;
          rip.alpha -= 0.035 * speedMultiplier;
        }

        if (rip.alpha <= 0 || rip.radius >= rip.maxRadius) {
          activeRipples.splice(r, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rip.color + Math.floor(Math.max(0, rip.alpha) * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius * 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff' + Math.floor(Math.max(0, rip.alpha * 0.8) * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      running = false;
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, speedMultiplier, selectedFilter, soundEnabled]);

  // Simulate global threat barrage on button click
  const triggerBarrage = () => {
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        spawnAttack();
      }, i * 140);
    }
  };

  // Top Targeted sorted
  const sortedTargets = useMemo(() => {
    return Object.entries(targetCounts)
      .map(([code, count]) => ({ country: GLOBAL_NODES[code], count: Number(count) }))
      .filter((item): item is { country: CountryNode; count: number } => Boolean(item.country))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [targetCounts]);

  // Top Origins sorted
  const sortedOrigins = useMemo(() => {
    return Object.entries(originCounts)
      .map(([code, count]) => ({ country: GLOBAL_NODES[code], count: Number(count) }))
      .filter((item): item is { country: CountryNode; count: number } => Boolean(item.country))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [originCounts]);

  return (
    <div 
      ref={containerRef}
      className={`relative w-full rounded-sm overflow-hidden border border-primary/40 bg-[#030a13] font-mono select-none ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen' : 'h-[640px] md:h-[720px] shadow-[0_0_40px_rgba(0,174,239,0.15)]'
      }`}
    >
      {/* HUD Header Bar */}
      <div className="absolute top-0 inset-x-0 z-20 bg-navy/85 backdrop-blur-md border-b border-primary/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <span className="font-bold text-white tracking-widest uppercase flex items-center gap-1.5">
              <span className="text-primary font-black">FORTIGUARD</span>
              <span className="text-gray-400">|</span>
              <span className="text-white">LIVE THREAT MAP</span>
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-2 py-0.5 rounded bg-red-950/40 border border-red-800/60 text-red-400 text-[11px] font-bold">
            <Flame className="w-3.5 h-3.5" />
            <span>GLOBAL THREAT LEVEL: ELEVATED (LVL 4)</span>
          </div>
        </div>

        {/* Live Counters */}
        <div className="flex items-center gap-4 sm:gap-6 text-gray-400">
          <div className="flex items-center gap-2">
            <span className="text-gray-500 hidden md:inline uppercase text-[10px]">Today's Attacks:</span>
            <span className="text-secondary font-bold text-sm tracking-wider">
              {attacksToday.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500 hidden md:inline uppercase text-[10px]">Rate:</span>
            <span className="text-primary font-bold text-sm">
              {attacksPerSec.toLocaleString()} <span className="text-[10px] text-gray-400 font-normal">atk/s</span>
            </span>
          </div>
        </div>

        {/* HUD Controls */}
        <div className="flex items-center gap-2">
          {/* Sound toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1.5 rounded border transition-colors ${
              soundEnabled ? 'bg-primary/20 text-primary border-primary/50' : 'bg-navy/60 text-gray-500 border-gray-800'
            }`}
            title={soundEnabled ? 'Mute Attack Chimes' : 'Enable Attack Chimes'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Speed selector */}
          <div className="hidden md:flex items-center rounded border border-gray-800 bg-navy/60 p-0.5 text-[10px]">
            {[1, 2, 5].map((spd) => (
              <button
                key={spd}
                onClick={() => setSpeedMultiplier(spd)}
                className={`px-2 py-0.5 rounded ${speedMultiplier === spd ? 'bg-primary text-black font-bold' : 'text-gray-400'}`}
              >
                {spd}x
              </button>
            ))}
          </div>

          {/* Pause / Play */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-navy/80 border border-gray-700 hover:border-primary text-gray-300 hover:text-white text-[11px]"
          >
            {isPlaying ? <Pause className="w-3 h-3 text-amber-400" /> : <Play className="w-3 h-3 text-secondary" />}
            <span>{isPlaying ? 'Pause' : 'Resume'}</span>
          </button>

          {/* Barrage Simulator */}
          <button
            onClick={triggerBarrage}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded bg-red-500/20 border border-red-500/50 hover:bg-red-500/30 text-red-300 text-[11px] font-bold uppercase transition-all shadow-sm"
          >
            <Zap className="w-3 h-3" />
            <span>Simulate Barrage</span>
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded bg-navy/60 border border-gray-800 hover:border-gray-600 text-gray-400 hover:text-white"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Threat Map Canvas */}
      <canvas 
        ref={canvasRef}
        className="w-full h-full block bg-radial from-[#071626] to-[#02070f]"
      />

      {/* Top Attack Types Filter Bar (Overlay bottom-top) */}
      <div className="absolute top-14 left-4 z-20 hidden md:flex items-center gap-1.5 bg-navy/90 border border-primary/20 backdrop-blur-md p-1 rounded">
        {(['ALL', 'EXPLOIT', 'DDOS', 'MALWARE', 'BRUTEFORCE', 'RECON'] as const).map(cat => {
          const isSelected = selectedFilter === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedFilter(cat)}
              className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                isSelected 
                  ? 'bg-primary text-background shadow-[0_0_8px_rgba(0,174,239,0.5)]' 
                  : 'text-gray-400 hover:text-white hover:bg-navy/80'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Left Telemetry Sidebar: Top Targets & Origins */}
      <div className="absolute top-24 left-4 z-20 hidden lg:flex flex-col gap-3 w-64 pointer-events-auto">
        {/* Top Targeted Countries */}
        <div className="glass-card p-3 border border-primary/20 bg-black/65 backdrop-blur-md rounded shadow-lg text-xs">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-800 text-[11px] font-bold text-white uppercase tracking-wider">
            <span className="flex items-center gap-1 text-red-400">
              <Target className="w-3 h-3" /> Top Targeted
            </span>
            <span className="text-[10px] text-gray-500 font-mono">Attacks</span>
          </div>
          <div className="space-y-1.5">
            {sortedTargets.map((item, idx) => {
              const maxCount = sortedTargets[0]?.count || 1;
              const pct = Math.round((item.count / maxCount) * 100);
              return (
                <div key={item.country.code} className="flex flex-col gap-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-300 flex items-center gap-1.5">
                      <span>{item.country.flag}</span>
                      <span className="truncate max-w-[110px]">{item.country.name}</span>
                    </span>
                    <span className="text-primary font-bold">{item.count.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-800/80 h-1 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-primary to-red-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Threat Origins */}
        <div className="glass-card p-3 border border-primary/20 bg-black/65 backdrop-blur-md rounded shadow-lg text-xs">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-800 text-[11px] font-bold text-white uppercase tracking-wider">
            <span className="flex items-center gap-1 text-amber-400">
              <Crosshair className="w-3 h-3" /> Top Sources
            </span>
            <span className="text-[10px] text-gray-500 font-mono">Attacks</span>
          </div>
          <div className="space-y-1.5">
            {sortedOrigins.map((item, idx) => {
              const maxCount = sortedOrigins[0]?.count || 1;
              const pct = Math.round((item.count / maxCount) * 100);
              return (
                <div key={item.country.code} className="flex flex-col gap-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-300 flex items-center gap-1.5">
                      <span>{item.country.flag}</span>
                      <span className="truncate max-w-[110px]">{item.country.name}</span>
                    </span>
                    <span className="text-amber-400 font-bold">{item.count.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-800/80 h-1 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-amber-500 to-orange-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend & Official FortiGuard Link (Bottom Right) */}
      <div className="absolute bottom-28 right-4 z-20 flex flex-col items-end gap-2 pointer-events-auto">
        <div className="hidden sm:flex items-center gap-3 bg-black/75 backdrop-blur-md border border-gray-800 p-2 rounded text-[10px]">
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-2 h-2 rounded-full bg-[#ef4444]" /> Exploit
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-2 h-2 rounded-full bg-[#f97316]" /> DDoS
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-2 h-2 rounded-full bg-[#ec4899]" /> Malware
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-2 h-2 rounded-full bg-[#eab308]" /> Brute Force
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-2 h-2 rounded-full bg-[#00AEEF]" /> Recon
          </span>
        </div>

        <a 
          href="https://fortiguard.fortinet.com/threat-map" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="px-3 py-1.5 bg-navy/90 border border-primary/60 text-primary text-[11px] font-bold uppercase backdrop-blur-md hover:bg-primary hover:text-background transition-all flex items-center gap-1.5 shadow-md group"
        >
          <span>FortiGuard Direct Feed</span>
          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>

      {/* Bottom Live Attack Stream Ticker */}
      <div className="absolute bottom-0 inset-x-0 z-20 bg-navy/90 backdrop-blur-md border-t border-primary/25 h-24 overflow-hidden flex flex-col justify-center px-4">
        <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1.5 border-b border-gray-800 pb-1">
          <span className="flex items-center gap-2 text-white font-bold uppercase tracking-wider text-[10px]">
            <Radio className="w-3 h-3 text-secondary animate-pulse" /> Live Intercept Feed
          </span>
          <span className="text-[10px] text-gray-500 font-mono">
            {recentFeed.length} active transmissions in telemetry buffer
          </span>
        </div>

        {/* Horizontal ticker stream */}
        <div className="overflow-x-auto overflow-y-hidden flex items-center gap-3 pb-1 select-text scrollbar-thin">
          {recentFeed.length === 0 ? (
            <div className="text-gray-500 text-xs italic py-1">Awaiting sensor uplink packets...</div>
          ) : (
            recentFeed.map((atk) => (
              <div 
                key={atk.id}
                className="shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded bg-black/60 border border-gray-800 hover:border-primary/50 text-[11px] font-mono transition-colors"
              >
                <span className="text-gray-500 text-[10px]">{atk.timestamp}</span>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                  atk.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                  atk.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
                  'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                }`}>
                  {atk.category}
                </span>

                <div className="flex items-center gap-1 text-gray-300">
                  <span>{atk.source.flag}</span>
                  <span className="text-white font-semibold">{atk.source.code}</span>
                  <span className="text-gray-500 text-[10px]">({atk.sourceIp})</span>
                  <span className="text-red-500">→</span>
                  <span>{atk.target.flag}</span>
                  <span className="text-white font-semibold">{atk.target.code}</span>
                  <span className="text-primary text-[10px]">:{atk.port}</span>
                </div>

                <span className="text-gray-400 truncate max-w-[160px] text-[10px]" title={atk.signature}>
                  {atk.signature}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
