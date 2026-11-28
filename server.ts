import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ---------------------------------------------------------
  // MOCK DATABASE & IN-MEMORY STORE (REPLACE WITH REAL DB)
  // ---------------------------------------------------------
  // UPDATE DATABASE HOST HERE
  // UPDATE DATABASE USERNAME HERE
  // UPDATE DATABASE PASSWORD HERE
  // UPDATE DATABASE NAME HERE
  
  // MOCK DATA STORE
  const db = {
    users: [] as any[],
    services: [
      { id: '1', name: 'Starter Website', category: 'Website Creation', price: 999, description: 'Basic 5-page business website' },
      { id: '2', name: 'Business Website', category: 'Website Creation', price: 1999, description: '10-page website with CMS' },
      { id: '3', name: 'Professional Website', category: 'Website Creation', price: 3499, description: 'E-commerce ready tailored website' },
      { id: '4', name: 'Enterprise Website', category: 'Website Creation', price: 9999, description: 'Custom web application' },
      { id: '5', name: 'Penetration Testing', category: 'Cybersecurity', price: 2500, description: 'Full vulnerability assessment' },
      { id: '6', name: '24/7 Monitoring', category: 'Monitoring', price: 500, description: 'Monthly SOC monitoring' },
    ],
    orders: [
      { id: 'ORD-A1B2C3D4E', userId: 'demo-user', items: [{ id: '1', name: 'Starter Website', price: 999, quantity: 1 }], date: '2026-06-10T10:00:00Z', status: 'COMPLETED' },
      { id: 'ORD-F5G6H7I8J', userId: 'demo-user', items: [{ id: '6', name: '24/7 Monitoring', price: 500, quantity: 2 }], date: '2026-06-15T10:00:00Z', status: 'COMPLETED' }
    ] as any[],
    carts: {} as Record<string, any[]>, // userId -> cartItems
    tickets: [
      { id: 'TKT-1001', userId: 'demo-user', subject: 'Dashboard not loading', description: 'The dashboard takes too long to load sometimes.', priority: 'Medium', status: 'Open', createdAt: '2026-06-18T10:00:00Z' },
      { id: 'TKT-1002', userId: 'demo-user', subject: 'Billing question', description: 'I have a question about my last invoice.', priority: 'Low', status: 'Resolved', createdAt: '2026-06-15T14:30:00Z' }
    ] as any[],
    compliance: {
        'demo-user': [
          {
            id: 'soc2',
            name: 'SOC 2 Type I Readiness',
            tasks: [
              { id: 't1', desc: 'Draft Information Security Policy', completed: true },
              { id: 't2', desc: 'Implement Role-Based Access Control', completed: true },
              { id: 't3', desc: 'Setup Multi-Factor Authentication', completed: false },
              { id: 't4', desc: 'Enable Audit Logging', completed: false },
              { id: 't5', desc: 'Vulnerability Management Process', completed: false },
            ]
          },
          {
            id: 'hipaa',
            name: 'HIPAA Security Rule',
            tasks: [
              { id: 'h1', desc: 'Assign Security Officer', completed: true },
              { id: 'h2', desc: 'Conduct Risk Assessment', completed: false },
              { id: 'h3', desc: 'Implement Data Encryption in Transit', completed: true },
              { id: 'h4', desc: 'Implement Data Encryption at Rest', completed: false },
            ]
          }
        ]
      } as Record<string, any[]>,
    securityLogs: [
      {
        id: 'SEC-9842',
        timestamp: new Date(Date.now() - 1000 * 25).toISOString(),
        title: 'SQL Injection Blocked (WAF Rule #942100)',
        sourceIp: '185.220.101.5',
        sourceCountry: 'DE',
        target: '/api/v1/auth/login?user=admin\' OR 1=1--',
        severity: 'CRITICAL',
        category: 'WAF',
        action: 'BLOCKED',
        protocol: 'HTTPS/TLSv1.3',
        mitreId: 'T1190',
        details: 'Tautology-based SQL injection pattern intercepted in authorization payload. Connection terminated.'
      },
      {
        id: 'SEC-9841',
        timestamp: new Date(Date.now() - 1000 * 85).toISOString(),
        title: 'Distributed SSH Brute-Force Spike',
        sourceIp: '45.154.255.89',
        sourceCountry: 'RU',
        target: 'bastion-gateway-01:22',
        severity: 'HIGH',
        category: 'AUTH',
        action: 'BLOCKED',
        protocol: 'SSH-2.0',
        mitreId: 'T1110.001',
        details: 'Exceeded rate threshold: 34 failed attempts in 20 seconds. IP quarantined on edge firewall table.'
      },
      {
        id: 'SEC-9840',
        timestamp: new Date(Date.now() - 1000 * 190).toISOString(),
        title: 'Malware Payload Quarantined: Trojan.Generic',
        sourceIp: '192.168.1.104',
        sourceCountry: 'US',
        target: 'worker-node-prod-04',
        severity: 'CRITICAL',
        category: 'ENDPOINT',
        action: 'QUARANTINED',
        protocol: 'SMB/TCP-445',
        mitreId: 'T1204',
        details: 'Signature match with known ransom dropper. File isolated to sandbox quarantine bucket.'
      },
      {
        id: 'SEC-9839',
        timestamp: new Date(Date.now() - 1000 * 380).toISOString(),
        title: 'DDoS HTTP Flood Mitigated (18,400 rps)',
        sourceIp: 'Botnet Cluster (142 IPs)',
        sourceCountry: 'GLOBAL',
        target: 'https://ccsafe.io/api/v1/gateway',
        severity: 'HIGH',
        category: 'DDoS',
        action: 'MITIGATED',
        protocol: 'HTTP/2',
        mitreId: 'T1498',
        details: 'Anomalous layer-7 SYN/GET flood routed through Anycast scrubbing center. Zero origin latency impact.'
      },
      {
        id: 'SEC-9838',
        timestamp: new Date(Date.now() - 1000 * 620).toISOString(),
        title: 'Reflected Cross-Site Scripting (XSS) Dropped',
        sourceIp: '103.251.167.20',
        sourceCountry: 'IN',
        target: '/support/search?query=<svg/onload=alert(1)>',
        severity: 'HIGH',
        category: 'WAF',
        action: 'BLOCKED',
        protocol: 'HTTPS',
        mitreId: 'T1059.007',
        details: 'Vector attempted inline DOM execution via malicious SVG payload. Sanitized & blocked.'
      },
      {
        id: 'SEC-9837',
        timestamp: new Date(Date.now() - 1000 * 950).toISOString(),
        title: 'Reconnaissance Port Sweep Detected',
        sourceIp: '198.51.100.24',
        sourceCountry: 'US',
        target: 'cluster-edge:ports 21,22,23,80,443,3306,8080',
        severity: 'MEDIUM',
        category: 'NETWORK',
        action: 'FLAGGED',
        protocol: 'TCP SYN',
        mitreId: 'T1046',
        details: 'Rapid horizontal port sweep across standard services. Host tagged for deep packet inspection.'
      },
      {
        id: 'SEC-9836',
        timestamp: new Date(Date.now() - 1000 * 1400).toISOString(),
        title: 'Anomalous API Token Geo-Jump Detected',
        sourceIp: '185.191.171.12',
        sourceCountry: 'SG',
        target: '/api/v1/compliance/demo-user',
        severity: 'MEDIUM',
        category: 'API',
        action: 'CHALLENGED',
        protocol: 'HTTPS/TLSv1.3',
        mitreId: 'T1078',
        details: 'Session used within 5 minutes of valid California session. Step-up MFA challenge initiated.'
      },
      {
        id: 'SEC-9835',
        timestamp: new Date(Date.now() - 1000 * 2200).toISOString(),
        title: 'Deprecated TLS 1.0 Negotiation Attempt',
        sourceIp: '194.26.29.11',
        sourceCountry: 'NL',
        target: 'api.ccsafe.io:443',
        severity: 'LOW',
        category: 'NETWORK',
        action: 'DROPPED',
        protocol: 'TLSv1.0',
        mitreId: 'T1557',
        details: 'Client attempted handshake using deprecated cipher suites. Session rejected by cipher policy.'
      },
      {
        id: 'SEC-9834',
        timestamp: new Date(Date.now() - 1000 * 3100).toISOString(),
        title: 'Automated Directory Traversal Probe',
        sourceIp: '193.163.125.77',
        sourceCountry: 'BG',
        target: '/static/../../etc/passwd',
        severity: 'MEDIUM',
        category: 'WAF',
        action: 'BLOCKED',
        protocol: 'HTTP/1.1',
        mitreId: 'T1083',
        details: 'Path traversal dots in URL path automatically intercepted by URI normalization filter.'
      },
      {
        id: 'SEC-9833',
        timestamp: new Date(Date.now() - 1000 * 4500).toISOString(),
        title: 'Automated SSL Certificate Integrity Verified',
        sourceIp: 'system-agent',
        sourceCountry: 'INTERNAL',
        target: '*.ccsafe.io Wildcard Cert',
        severity: 'INFO',
        category: 'AUDIT',
        action: 'VERIFIED',
        protocol: 'OCSP/X.509',
        mitreId: 'N/A',
        details: 'Periodic OCSP stapling check confirmed valid trust chain. Expiry in 84 days.'
      }
    ] as any[],
    auditHistory: [
      {
        id: 'AUD-9108',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        actor: 'christopher.smith952@gmail.com',
        role: 'USER',
        action: 'UPDATE_COMPLIANCE_CONTROL',
        category: 'COMPLIANCE',
        target: 'SOC2:t3 (Multi-Factor Authentication)',
        ipAddress: '198.51.100.14',
        status: 'SUCCESS',
        metadata: 'Updated status of control requirement "Setup Multi-Factor Authentication" to Completed.'
      },
      {
        id: 'AUD-9107',
        timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
        actor: 'christopher.smith952@gmail.com',
        role: 'USER',
        action: 'EXPORT_AUDIT_CSV',
        category: 'EXPORT',
        target: 'Real-time Security Logs',
        ipAddress: '198.51.100.14',
        status: 'SUCCESS',
        metadata: 'Exported security incident records to CSV audit file for Q2 regulatory compliance review.'
      },
      {
        id: 'AUD-9106',
        timestamp: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
        actor: 'christopher.smith952@gmail.com',
        role: 'USER',
        action: 'CREATE_SUPPORT_TICKET',
        category: 'TICKETS',
        target: 'TKT-1002',
        ipAddress: '198.51.100.14',
        status: 'SUCCESS',
        metadata: 'Dispatched ticket TKT-1002 regarding billing inquiry with Medium priority.'
      },
      {
        id: 'AUD-9105',
        timestamp: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
        actor: 'admin@ccsafe.io',
        role: 'ADMIN',
        action: 'ROTATE_API_TOKEN',
        category: 'SECURITY',
        target: 'system_core:gateway-api-key',
        ipAddress: '10.0.4.1',
        status: 'SUCCESS',
        metadata: 'Production API signing key rotated by administrator; legacy key expiration scheduled.'
      },
      {
        id: 'AUD-9104',
        timestamp: new Date(Date.now() - 1000 * 60 * 260).toISOString(),
        actor: 'demo-user',
        role: 'USER',
        action: 'PURCHASE_SERVICE',
        category: 'BILLING',
        target: 'ORD-A1B2C3D4E (Starter Website)',
        ipAddress: '72.14.201.88',
        status: 'SUCCESS',
        metadata: 'Successfully processed purchase contract for Starter Website ($999.00).'
      },
      {
        id: 'AUD-9103',
        timestamp: new Date(Date.now() - 1000 * 60 * 400).toISOString(),
        actor: 'christopher.smith952@gmail.com',
        role: 'USER',
        action: 'USER_LOGIN',
        category: 'AUTH',
        target: 'ccsafe_portal_session',
        ipAddress: '198.51.100.14',
        status: 'SUCCESS',
        metadata: 'User authentication successful via secure session cookie and WebAuthn MFA.'
      },
      {
        id: 'AUD-9102',
        timestamp: new Date(Date.now() - 1000 * 60 * 650).toISOString(),
        actor: 'compliance_officer@ccsafe.io',
        role: 'SECURITY_OFFICER',
        action: 'GENERATE_AUDIT_REPORT',
        category: 'COMPLIANCE',
        target: 'HIPAA Security Rule Review',
        ipAddress: '192.168.1.10',
        status: 'SUCCESS',
        metadata: 'Executed automated gap analysis against HIPAA 45 CFR Part 164 standards.'
      },
      {
        id: 'AUD-9101',
        timestamp: new Date(Date.now() - 1000 * 60 * 1200).toISOString(),
        actor: 'unknown_client',
        role: 'ANONYMOUS',
        action: 'FAILED_LOGIN_ATTEMPT',
        category: 'AUTH',
        target: '/api/v1/auth/login',
        ipAddress: '185.220.101.5',
        status: 'FAILED',
        metadata: 'Invalid credentials entered for account root. Brute force lock policy triggered.'
      }
    ] as any[],
    auditLogs: [
      { id: 'AUTH_001', timestamp: '2026-06-18T11:32:00Z', actor: 'admin@ccsafe.io', action: 'ROOT_LOGIN', target: 'system_core', severity: 'high' },
      { id: 'CERT_992', timestamp: '2026-06-18T10:14:00Z', actor: 'system_auto', action: 'SSL_RENEW', target: 'client_node_A', severity: 'normal' },
      { id: 'SCAN_404', timestamp: '2026-06-17T22:45:00Z', actor: 'vuln_scanner', action: 'EXECUTE_TEST', target: 'client_node_B', severity: 'normal' }
    ] as any[]
  };

  function logEvent(actor: string, action: string, target: string, severity: 'normal' | 'high' = 'normal', category = 'SYSTEM', metadata?: string) {
    const timestamp = new Date().toISOString();
    
    // Permanent audit history for user platform actions
    db.auditHistory.unshift({
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp,
      actor,
      role: actor.includes('admin') ? 'ADMIN' : actor.includes('officer') ? 'SECURITY_OFFICER' : actor.includes('unknown') ? 'ANONYMOUS' : 'USER',
      action,
      category,
      target,
      ipAddress: '198.51.100.14',
      status: severity === 'high' ? 'FAILED' : 'SUCCESS',
      metadata: metadata || `Platform action ${action} executed by ${actor} on ${target}`
    });
    if (db.auditHistory.length > 500) db.auditHistory.pop();

    db.auditLogs.unshift({
      id: `EVT_${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp,
      actor,
      action,
      target,
      severity
    });
    // Keep only last 50 logs to prevent memory leak
    if (db.auditLogs.length > 50) db.auditLogs.pop();
  }

  // ---------------------------------------------------------
  // API ENDPOINTS
  // ---------------------------------------------------------

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "CCSAFE API Online" });
  });

  // Services Catalog
  app.get("/api/v1/services", (req, res) => {
    res.json(db.services);
  });

  // Cart API
  app.get("/api/v1/cart/:userId", (req, res) => {
    const { userId } = req.params;
    const cart = db.carts[userId] || [];
    res.json(cart);
  });

  app.post("/api/v1/cart/:userId", (req, res) => {
    const { userId } = req.params;
    const { serviceId, quantity = 1 } = req.body;
    
    if (!db.carts[userId]) {
      db.carts[userId] = [];
    }
    
    const service = db.services.find(s => s.id === serviceId);
    if (!service) return res.status(404).json({ error: 'Service not found' });

    const existingItem = db.carts[userId].find(item => item.id === serviceId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      db.carts[userId].push({ ...service, quantity });
    }
    
    res.json(db.carts[userId]);
  });

  app.put("/api/v1/cart/:userId/items/:itemId", (req, res) => {
    const { userId, itemId } = req.params;
    const { quantity } = req.body;
    
    if (!db.carts[userId]) return res.status(404).json({ error: 'Cart not found' });
    
    const item = db.carts[userId].find(i => i.id === itemId);
    if (item) {
      item.quantity = quantity;
    }
    
    res.json(db.carts[userId]);
  });

  app.delete("/api/v1/cart/:userId/items/:itemId", (req, res) => {
    const { userId, itemId } = req.params;
    
    if (!db.carts[userId]) return res.status(404).json({ error: 'Cart not found' });
    
    db.carts[userId] = db.carts[userId].filter(i => i.id !== itemId);
    res.json(db.carts[userId]);
  });

  app.delete("/api/v1/cart/:userId", (req, res) => {
    const { userId } = req.params;
    db.carts[userId] = [];
    res.json({ message: "Cart cleared" });
  });

  app.post("/api/v1/checkout", (req, res) => {
    const { userId, items } = req.body;
    
    const newOrder = {
      id: "ORD-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      userId,
      items,
      date: new Date().toISOString(),
      status: "COMPLETED"
    };

    db.orders.push(newOrder);

    // clear the cart
    if (db.carts[userId]) {
      db.carts[userId] = [];
    }

    logEvent(userId || 'anonymous', 'PURCHASE_SERVICE', newOrder.id);
    res.json({ success: true, orderId: newOrder.id });
  });

  // Orders API
  app.get("/api/v1/orders/:userId", (req, res) => {
    const { userId } = req.params;
    const userOrders = db.orders.filter(o => o.userId === userId || userId === 'all');
    res.json(userOrders);
  });

  // News API (Gemini Search Grounding)
  app.get("/api/v1/news", async (req, res) => {
    try {
      const { GoogleGenAI, Type } = await import("@google/genai");
      if (!process.env.GEMINI_API_KEY) {
        return res.json([
          { title: "API Key Required", summary: "Please configure GEMINI_API_KEY in the settings to view real-time cyber threat news.", url: "#" }
        ]);
      }
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: "Find the top 3 latest cybersecurity news headlines and a very short summary for each. Include the url. Return a JSON array.",
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["title", "summary", "url"]
            }
          }
        }
      });
      const data = JSON.parse(response.text || "[]");
      res.json(data);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  // Threat Intelligence API (Top 5 Globally Emerging Threat Vectors with Web Research Grounding)
  app.get("/api/v1/threat-intelligence", async (req, res) => {
    const fallbackVectors = [
      {
        id: "THREAT-01",
        rank: 1,
        title: "Autonomous Agentic AI Malware & Self-Mutating Payloads",
        category: "Artificial Intelligence",
        severity: "CRITICAL",
        surgeRate: "+48% surge",
        targetSectors: "Healthcare, Financial, Cloud Infrastructure",
        mitreTactic: "T1027 (Obfuscated Files) / T1059 (Command Execution)",
        summary: "Adversaries leverage local LLMs and autonomous agents to rewrite polymorphic shellcode dynamically at runtime, evading traditional signature and heuristic EDR algorithms.",
        deepDiveAnalysis: "Autonomous malware frameworks utilize lightweight embedded generative models to modify executable signatures and obfuscate command-and-control handshakes after every payload deployment. Traditional static hashing and signature verification fail, necessitating behavioral runtime isolation.",
        mitigation: "Deploy kernel-level behavioral heuristics, eBPF telemetry hooks, and non-deterministic sandboxing to analyze execution anomalies rather than static code.",
        deepDiveUrl: "https://www.cisa.gov/topics/cyber-threats-and-advisories",
        source: "CISA / FortiGuard Threat Research",
        updatedAt: "Live Telemetry"
      },
      {
        id: "THREAT-02",
        rank: 2,
        title: "Store Now, Decrypt Later (SNDL) Quantum Harvesting",
        category: "Post-Quantum Cryptography",
        severity: "HIGH",
        surgeRate: "+62% volume",
        targetSectors: "Defense, Government, Telecommunications",
        mitreTactic: "T1560 (Archive Collected Data) / T1048 (Exfiltration)",
        summary: "Nation-state threat groups are systematically exfiltrating high-value encrypted TLS and VPN streams to hoard ciphertext for decryption once cryptanalytically relevant quantum computers emerge.",
        deepDiveAnalysis: "Adversaries intercept and archive encrypted government and financial communications traversing transoceanic cables and peering exchanges. When quantum systems solve discrete logarithms and RSA/ECC factorization, legacy encrypted archives will be compromised retroactively.",
        mitigation: "Transition immediately to NIST-standardized Post-Quantum Cryptography (ML-KEM/Kyber and ML-DSA/Dilithium) in hybrid TLS 1.3 key exchange tunnels.",
        deepDiveUrl: "https://csrc.nist.gov/projects/post-quantum-cryptography",
        source: "NIST Information Technology Laboratory",
        updatedAt: "Q2 Advisory"
      },
      {
        id: "THREAT-03",
        rank: 3,
        title: "HTTP/2 Rapid Reset & Multiplexed Layer-7 Volumetric Attacks",
        category: "Volumetric DDoS",
        severity: "CRITICAL",
        surgeRate: "+115% peak rps",
        targetSectors: "Cloud Providers, Fintech, E-Commerce Gateways",
        mitreTactic: "T1498 (Network Denial of Service) / T1499 (Endpoint DoS)",
        summary: "Weaponization of HTTP/2 RST_STREAM frame cancellation logic allowing small botnets to generate unprecedented 100M+ requests per second, starving upstream origin servers.",
        deepDiveAnalysis: "Exploiting stream cancellation concurrency in HTTP/2 protocols, attackers transmit massive bursts of HEAD requests followed immediately by RST_STREAM packets, causing the server to process work without finishing the TCP round-trip, exhausting CPU and memory.",
        mitigation: "Enforce aggressive HTTP/2 stream concurrency thresholds, Anycast global scrubbing, and automated rate-limiting at edge ingress gateways.",
        deepDiveUrl: "https://en.wikipedia.org/wiki/HTTP/2_Rapid_Reset_attack",
        source: "Cloudflare & FortiGuard Labs Report",
        updatedAt: "Active Threat"
      },
      {
        id: "THREAT-04",
        rank: 4,
        title: "Registry Supply Chain Poisoning & Dependency Hallucination",
        category: "Software Supply Chain",
        severity: "HIGH",
        surgeRate: "+35% repos impacted",
        targetSectors: "Enterprise DevOps, SaaS Platforms, Open Source",
        mitreTactic: "T1195.001 (Compromise Software Dependencies)",
        summary: "Attackers register packages with names commonly hallucinated by AI code assistants or typosquatting popular dependencies, deploying stealers into CI/CD pipelines.",
        deepDiveAnalysis: "Developers using coding assistants incorporate non-existent package recommendations that attackers anticipate and publish with weaponized pre-install scripts. These scripts extract CI/CD environment secrets, AWS keys, and npm publishing tokens.",
        mitigation: "Enforce private proxy registries (Nexus/Artifactory), cryptographically signed lockfiles, SBOM verification, and ephemeral runner isolation.",
        deepDiveUrl: "https://openssf.org/",
        source: "Open Source Security Foundation (OpenSSF)",
        updatedAt: "Bi-Weekly Bulletin"
      },
      {
        id: "THREAT-05",
        rank: 5,
        title: "Adversary-in-the-Middle (AiTM) Reverse Proxy Session Hijacking",
        category: "Identity & Credentials",
        severity: "HIGH",
        surgeRate: "+78% campaigns",
        targetSectors: "Enterprise Identity (Entra ID, Google, Okta)",
        mitreTactic: "T1556 (Modify Authentication Process) / T1539 (Steal Web Session Cookie)",
        summary: "Phishing toolkits (e.g. EvilProxy) proxy legitimate corporate MFA prompts, capturing authenticated session cookies and bypassing SMS, app, and TOTP multi-factor protections.",
        deepDiveAnalysis: "AiTM reverse proxy servers sit between the user and the legitimate identity provider. The proxy transparently relays the authentication dialog and MFA challenge, intercepting the session token cookie upon successful completion, granting unrestricted tenant access.",
        mitigation: "Mandate FIDO2/WebAuthn hardware security keys, device-bound certificate access, and continuous conditional access evaluation.",
        deepDiveUrl: "https://www.cisa.gov/news-events/alerts/2022/07/12/fido-alliance-cisa-guidance-phishing-resistant-mfa",
        source: "CISA Identity Guidance",
        updatedAt: "Active Campaign"
      }
    ];

    if (!process.env.GEMINI_API_KEY) {
      return res.json(fallbackVectors);
    }

    try {
      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: "Conduct a live web search for the top 5 globally emerging cyber threat vectors and major active cybersecurity attack trends in 2026. For each of the top 5 vectors, return: id, rank (1-5), title, category, severity ('CRITICAL' or 'HIGH'), surgeRate (e.g. '+45% surge'), targetSectors, mitreTactic, summary (short executive overview), deepDiveAnalysis (technical attack breakdown), mitigation (recommended defense), deepDiveUrl (a valid web URL to a research advisory, CVE report, or security bulletin), and source.",
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                rank: { type: Type.INTEGER },
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                severity: { type: Type.STRING },
                surgeRate: { type: Type.STRING },
                targetSectors: { type: Type.STRING },
                mitreTactic: { type: Type.STRING },
                summary: { type: Type.STRING },
                deepDiveAnalysis: { type: Type.STRING },
                mitigation: { type: Type.STRING },
                deepDiveUrl: { type: Type.STRING },
                source: { type: Type.STRING }
              },
              required: ["id", "rank", "title", "category", "severity", "summary", "deepDiveAnalysis", "mitigation", "deepDiveUrl"]
            }
          }
        }
      });

      const parsed = JSON.parse(response.text || "[]");
      if (Array.isArray(parsed) && parsed.length > 0) {
        return res.json(parsed.slice(0, 5));
      }
      return res.json(fallbackVectors);
    } catch (err) {
      console.warn("Gemini threat intel search fallback:", err);
      return res.json(fallbackVectors);
    }
  });

  // Compliance API
  app.get("/api/v1/compliance/:userId", (req, res) => {
    const { userId } = req.params;
    const userCompliance = db.compliance[userId] || [];
    res.json(userCompliance);
  });

  app.put("/api/v1/compliance/:userId/frameworks/:frameworkId/tasks/:taskId", (req, res) => {
    const { userId, frameworkId, taskId } = req.params;
    const { completed } = req.body;

    if (!db.compliance[userId]) {
      return res.status(404).json({ error: 'Compliance data not found' });
    }

    const framework = db.compliance[userId].find(f => f.id === frameworkId);
    if (!framework) return res.status(404).json({ error: 'Framework not found' });

    const task = framework.tasks.find((t: any) => t.id === taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.completed = completed;
    
    // Log the event
    logEvent(userId, completed ? 'COMPLETED_COMPLIANCE_TASK' : 'UNCOMPLETED_COMPLIANCE_TASK', `${frameworkId}:${taskId}`);

    res.json(db.compliance[userId]);
  });

  // Tickets API
  app.get("/api/v1/tickets/:userId", (req, res) => {
    const { userId } = req.params;
    const userTickets = db.tickets.filter(t => t.userId === userId || userId === 'all'); // 'all' for admin later
    res.json(userTickets);
  });

  app.post("/api/v1/tickets/:userId", (req, res) => {
    const { userId } = req.params;
    const { subject, description, priority } = req.body;
    const newTicket = {
      id: 'TKT-' + Math.floor(1000 + Math.random() * 9000),
      userId,
      subject,
      description,
      priority: priority || 'Medium',
      status: 'Open',
      createdAt: new Date().toISOString()
    };
    db.tickets.push(newTicket);
    logEvent(userId, 'SUBMIT_TICKET', newTicket.id);
    res.json(newTicket);
  });

  // Auth: Login
  app.post("/api/v1/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.users.find(u => u.email === email && u.password === password);
    if (user) {
      logEvent(email, 'USER_LOGIN', 'system_core');
      // MOCK JWT
      res.json({ token: "mock_jwt_token_123", user: { id: user.id, email: user.email, role: user.role, name: user.firstName } });
    } else {
      if (email === 'admin' && password === 'admin') {
        logEvent('admin', 'ROOT_LOGIN', 'system_core', 'high');
      } else {
        logEvent(email || 'anonymous', 'FAILED_LOGIN', 'system_core', 'high');
      }
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Auth: Register
  app.post("/api/v1/auth/register", (req, res) => {
    const { firstName, lastName, companyName, phone, email, password } = req.body;
    if (db.users.find(u => u.email === email)) {
      return res.status(400).json({ error: "Email already exists" });
    }
    const newUser = {
      id: String(Date.now()),
      firstName, lastName, companyName, phone, email, password,
      role: 'user'
    };
    db.users.push(newUser);
    res.json({ message: "Registration successful" });
  });

  // Removed duplicated checkout

  // Admin: Audit Logs
  app.get("/api/v1/admin/audit-logs", (req, res) => {
    res.json(db.auditLogs);
  });

  // Real-time Security Logs API
  app.get("/api/v1/security-logs", (req, res) => {
    const { limit = 50, severity } = req.query;
    let logs = [...db.securityLogs];
    if (severity && severity !== 'ALL') {
      logs = logs.filter(l => l.severity.toLowerCase() === String(severity).toLowerCase());
    }
    res.json(logs.slice(0, Number(limit)));
  });

  // Threat Simulation Pool
  const threatSimPool = [
    {
      title: 'Zero-Day RCE Exploit Probe Intercepted',
      sourceCountry: 'RU',
      target: '/api/v1/system/exec?cmd=id',
      severity: 'CRITICAL',
      category: 'WAF',
      action: 'BLOCKED',
      protocol: 'HTTPS/TLSv1.3',
      mitreId: 'T1203',
      details: 'Attempted command injection targeting arbitrary binary execution. Dropped by Edge Rule 901.'
    },
    {
      title: 'Volumetric SYN Flood Mitigated (42,000 pps)',
      sourceCountry: 'GLOBAL',
      target: 'edge-anycast-node-3',
      severity: 'HIGH',
      category: 'DDoS',
      action: 'MITIGATED',
      protocol: 'TCP SYN',
      mitreId: 'T1498.001',
      details: 'Inbound packet rate spike detected. Scrubbing filter active; baseline traffic unaffected.'
    },
    {
      title: 'Credential Stuffing Bot Pattern Suppressed',
      sourceCountry: 'CN',
      target: '/api/v1/auth/login',
      severity: 'HIGH',
      category: 'AUTH',
      action: 'BLOCKED',
      protocol: 'HTTPS',
      mitreId: 'T1110.004',
      details: 'Over 60 distinct username attempts with rotated User-Agents from unified proxy ASN.'
    },
    {
      title: 'Unauthorized S3 Bucket Enumeration',
      sourceCountry: 'US',
      target: 's3://ccsafe-prod-assets/config.bak',
      severity: 'MEDIUM',
      category: 'NETWORK',
      action: 'CHALLENGED',
      protocol: 'REST/HTTPS',
      mitreId: 'T1530',
      details: 'Unauthenticated requests attempting to access sensitive asset buckets. Access denied (403).'
    },
    {
      title: 'Encrypted Reverse Shell Callback Blocked',
      sourceCountry: 'RO',
      target: 'outbound:185.220.101.4:4444',
      severity: 'CRITICAL',
      category: 'ENDPOINT',
      action: 'QUARANTINED',
      protocol: 'TCP/RAW',
      mitreId: 'T1071.001',
      details: 'Outbound TCP connection on non-standard port matching Metasploit shellcode signature terminated.'
    },
    {
      title: 'Subdomain Takeover CNAMELookup Detected',
      sourceCountry: 'FR',
      target: 'dev-staging.ccsafe.io',
      severity: 'LOW',
      category: 'AUDIT',
      action: 'FLAGGED',
      protocol: 'DNS/UDP-53',
      mitreId: 'T1584',
      details: 'Dangling CNAME record identified during external perimeter scan. Automated alert dispatched.'
    },
    {
      title: 'JWT Signature Verification Failure',
      sourceCountry: 'BR',
      target: '/api/v1/cart/demo-user',
      severity: 'MEDIUM',
      category: 'API',
      action: 'BLOCKED',
      protocol: 'HTTPS',
      mitreId: 'T1556',
      details: 'Received bearer token signed with altered secret algorithm (alg=none exploit attempt).'
    }
  ];

  app.post("/api/v1/security-logs/simulate", (req, res) => {
    const matchingTemplates = req.body.severity 
      ? threatSimPool.filter(t => t.severity.toUpperCase() === String(req.body.severity).toUpperCase())
      : threatSimPool;
    const pool = matchingTemplates.length > 0 ? matchingTemplates : threatSimPool;
    const randomTemplate = pool[Math.floor(Math.random() * pool.length)];
    const randomIp = `${Math.floor(Math.random() * 200 + 20)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254 + 1)}`;
    const newLog = {
      id: `SEC-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      title: req.body.title || randomTemplate.title,
      sourceIp: req.body.sourceIp || randomIp,
      sourceCountry: req.body.sourceCountry || randomTemplate.sourceCountry,
      target: req.body.target || randomTemplate.target,
      severity: req.body.severity || randomTemplate.severity,
      category: req.body.category || randomTemplate.category,
      action: req.body.action || randomTemplate.action,
      protocol: req.body.protocol || randomTemplate.protocol,
      mitreId: req.body.mitreId || randomTemplate.mitreId,
      details: req.body.details || randomTemplate.details
    };

    db.securityLogs.unshift(newLog);
    if (db.securityLogs.length > 100) db.securityLogs.pop();

    res.status(201).json(newLog);
  });

  app.post("/api/v1/security-logs/clear", (req, res) => {
    db.securityLogs = [];
    res.json({ message: "Security logs cleared" });
  });

  // Security Audit History API (Permanent Record of Platform User Actions)
  app.get("/api/v1/audit-history", (req, res) => {
    const { category, status, search, limit = 100 } = req.query;
    let records = [...db.auditHistory];
    
    if (category && category !== 'ALL') {
      records = records.filter(r => r.category?.toUpperCase() === String(category).toUpperCase());
    }
    if (status && status !== 'ALL') {
      records = records.filter(r => r.status?.toUpperCase() === String(status).toUpperCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      records = records.filter(r => 
        r.id.toLowerCase().includes(q) ||
        r.action.toLowerCase().includes(q) ||
        r.actor.toLowerCase().includes(q) ||
        r.target.toLowerCase().includes(q) ||
        (r.metadata && r.metadata.toLowerCase().includes(q))
      );
    }
    res.json(records.slice(0, Number(limit)));
  });

  app.post("/api/v1/audit-history", (req, res) => {
    const { actor, action, target, category = 'SYSTEM', metadata, status = 'SUCCESS', role = 'USER', ipAddress = '198.51.100.14' } = req.body;
    const newRecord = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      actor: actor || 'current-user@ccsafe.io',
      role,
      action: action || 'MANUAL_AUDIT_LOG',
      category,
      target: target || 'platform_resource',
      ipAddress,
      status,
      metadata: metadata || `Platform user action ${action} executed on ${target}`
    };

    db.auditHistory.unshift(newRecord);
    if (db.auditHistory.length > 500) db.auditHistory.pop();

    res.status(201).json(newRecord);
  });

  // Admin: Analytics
  app.get("/api/v1/admin/analytics", (req, res) => {
    res.json({
      totalUsers: db.users.length,
      totalOrders: db.orders.length,
      revenue: db.orders.reduce((acc, crr) => acc + crr.items.reduce((a: any, i: any) => a + (i.price * i.quantity), 0), 0)
    });
  });

  // ---------------------------------------------------------
  // VITE MIDDLEWARE
  // ---------------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
