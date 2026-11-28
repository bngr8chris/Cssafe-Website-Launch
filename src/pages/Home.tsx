import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ShieldAlert, Globe, Server, Cpu, Activity, ShieldCheck, Database, Lock, Eye, Zap, Mail } from "lucide-react";
import { FortiGuardThreatMap } from "../components/FortiGuardThreatMap";

export function Home() {
  const timeline = [
    {
      year: "1969",
      title: "Birth of ARPANET",
      description: "The dawn of connected computing. The first message 'LO' is sent over the ARPANET before crashing. The foundation of the Internet is laid in military and academic research.",
      icon: <NetworkIcon />,
      color: "text-primary"
    },
    {
      year: "1970s-1980s",
      title: "Internet Expansion",
      description: "TCP/IP protocols standardise network communication. Universities and defense networks connect, forming the early backbone of global data transfer.",
      icon: <Globe className="w-8 h-8" />,
      color: "text-secondary"
    },
    {
      year: "Early 1980s",
      title: "Rise of Personal Computers",
      description: "Computing moves from mainframes to desktops. The local attack surface expands exponentially as un-networked PCs proliferate globally.",
      icon: <Cpu className="w-8 h-8" />,
      color: "text-blue-400"
    },
    {
      year: "1986",
      title: "First Computer Viruses",
      description: "The 'Brain' boot sector virus begins spreading via floppy disks. The concept of self-replicating malicious code transitions from theory to active threat.",
      icon: <ShieldAlert className="w-8 h-8" />,
      color: "text-red-500"
    },
    {
      year: "1990s",
      title: "Hacker Culture Evolution",
      description: "The term 'Hacker' evolves from system explorers to digital disruptors. The Phrack magazine and early hacking collectives shape the digital underground.",
      icon: <Eye className="w-8 h-8" />,
      color: "text-purple-500"
    },
    {
      year: "Late 1990s",
      title: "Growth of Global Internet",
      description: "The Dot-Com boom. Millions connect via dial-up. Basic SSL is introduced, but security is largely an afterthought in the rush to digitalise commerce.",
      icon: <Globe className="w-8 h-8" />,
      color: "text-primary"
    },
    {
      year: "2000s",
      title: "Cybercrime Era",
      description: "Organised digital crime syndicates form. Worms like ILOVEYOU and SQL Slammer cause billions in damages. The cybersecurity industry explodes in response.",
      icon: <Activity className="w-8 h-8" />,
      color: "text-red-500"
    },
    {
      year: "2010s",
      title: "Cloud Computing & State Actors",
      description: "Data moves to AWS and Azure. Nation-states engage in advanced persistent threats (APTs) like Stuxnet. Zero-trust architecture conceptualised.",
      icon: <Server className="w-8 h-8" />,
      color: "text-blue-500"
    },
    {
      year: "2020s",
      title: "AI Security Revolution",
      description: "Machine learning deployed for threat hunting and behavioural analysis. Ransomware-as-a-Service becomes a primary corporate threat.",
      icon: <Zap className="w-8 h-8" />,
      color: "text-secondary"
    },
    {
      year: "Future",
      title: "Quantum & Predictive Defense",
      description: "The horizon of computing. Quantum-resistant cryptography and autonomous AI counter-measures will define the next epoch of digital security.",
      icon: <Lock className="w-8 h-8" />,
      color: "text-white"
    }
  ];

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 flex flex-col items-center justify-center text-center min-h-[80vh]">
        <div className="absolute inset-0 z-0 overflow-hidden flex items-center justify-center pointer-events-none opacity-30">
          <div className="w-[800px] h-[800px] border border-primary/20 rounded-full absolute animate-[spin_60s_linear_infinite]"></div>
          <div className="w-[600px] h-[600px] border border-secondary/20 rounded-full absolute animate-[spin_40s_reverse_linear_infinite]"></div>
          <div className="w-[400px] h-[400px] border border-primary/40 rounded-full absolute animate-[spin_20s_linear_infinite]"></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="z-10 max-w-4xl"
        >
          <div className="inline-block px-4 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-semibold tracking-widest mb-6">
            SYSTEM STATUS: ONLINE
          </div>
          <h1 className="text-5xl md:text-7xl font-light tracking-tight mb-6 leading-[1.1] text-gradient">
            Protecting the Future<br/>of Cyberspace.
          </h1>
          <p className="text-[#8E9299] text-base md:text-lg mb-10 max-w-2xl mx-auto">
            Enterprise Cybersecurity, Website Development, Monitoring, Compliance, and Digital Protection Solutions.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/services" className="px-8 py-4 bg-primary text-background font-bold tracking-widest uppercase rounded-sm shadow-[0_0_15px_rgba(0,174,239,0.4)] hover:shadow-[0_0_25px_rgba(0,174,239,0.6)] transition-all">
              Initialize Uplink
            </Link>
            <Link to="/contact" className="px-8 py-4 border border-primary/40 text-white font-bold tracking-widest uppercase rounded-sm hover:bg-primary/10 transition-all">
              Request Assessment
            </Link>
          </div>
        </motion.div>
        
        {/* Statistics Floating Cards */}
        <div className="hidden lg:flex absolute bottom-10 w-full max-w-7xl justify-between px-8 z-10">
          <StatCard title="Threats Neutralized" value="2.4M+" />
          <div className="h-16 w-px bg-primary/30"></div>
          <StatCard title="Active Nodes" value="1,402" />
          <div className="h-16 w-px bg-primary/30"></div>
          <StatCard title="Uptime" value="99.999%" />
        </div>
      </section>

      {/* Threat Map Section */}
      <section className="py-24 px-4 bg-background relative z-10 border-t border-primary/20">
        <div className="max-w-7xl mx-auto text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/40 bg-primary/10 text-primary text-xs font-mono font-bold tracking-widest uppercase mb-4">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            FortiGuard Global Cyber Defense Network
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-white">Live Global Threat Map</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">Real-time visualization of cyber attacks, telemetry, and exploit vectors monitored globally across the FortiGuard sensor matrix.</p>
        </div>
        <div className="max-w-7xl mx-auto">
          <FortiGuardThreatMap />
        </div>
      </section>

      {/* Cinematic Timeline Section */}
      <section className="py-24 relative z-10 bg-navy/30 border-t border-b border-primary/20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-white">The History of Cyberspace</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">Trace the evolution of digital communication and the threats that forced the inception of modern cybersecurity.</p>
          </div>

          <div className="space-y-16 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-primary before:to-transparent">
            {timeline.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
              >
                {/* Timeline dot */}
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-navy shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 ${item.color}`}>
                  <div className="w-2 h-2 rounded-full bg-current"></div>
                </div>
                
                {/* Content */}
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-card p-6 neon-border transition-all hover:scale-105">
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`${item.color}`}>
                      {item.icon}
                    </div>
                    <span className="font-bold text-primary tracking-widest">{item.year}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 relative z-10 bg-background border-t border-primary/20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-white">Frequently Asked Questions</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">Declassifying common inquiries regarding our security infrastructure and service protocols.</p>
          </div>
          
          <div className="space-y-4">
            {[
              { q: "How quickly can you deploy monitoring across our network?", a: "Standard deployment for our 24/7 endpoint monitoring takes less than 48 hours. For critical infrastructure, emergency rapid-deployment can be executed within 6 hours." },
              { q: "Do you offer tailored Website Development?", a: "Yes. From minimal business presences to fully secure Enterprise web applications, all platforms are built with security-first architecture from day one." },
              { q: "Are your compliance services valid for SOC 2 and HIPAA?", a: "Absolutely. Our Compliance Readiness trackers map directly to SOC 2 Type I/II and HIPAA Security Rule frameworks, and we provide gap assessments prior to formal audits." },
              { q: "What happens during a Penetration Test?", a: "Our red-team engages in controlled, simulated attacks against your infrastructure to identify exploitable vulnerabilities. We then provide a comprehensive remediation playbook." },
              { q: "Is the Threat Map data live?", a: "Yes, our Global Threat Map aggregates live intelligence from distributed sensor networks to visualize active cyber attacks worldwide." }
            ].map((faq, idx) => (
              <details key={idx} className="group glass-card neon-border rounded-sm [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-white tracking-widest uppercase">
                  {faq.q}
                  <div className="relative w-6 h-6 flex items-center justify-center shrink-0">
                    <span className="absolute w-4 h-0.5 bg-primary transition-transform group-open:rotate-180"></span>
                    <span className="absolute w-4 h-0.5 bg-primary rotate-90 transition-transform group-open:rotate-0 group-open:bg-transparent"></span>
                  </div>
                </summary>
                <div className="px-6 pb-6 text-gray-400 leading-relaxed text-sm pt-2 border-t border-gray-800">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-24 relative z-10 bg-navy/30 border-t border-primary/20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="mb-10">
            <Mail className="w-12 h-12 text-primary mx-auto mb-6" />
            <h2 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-white">Direct Intelligence Feed</h2>
            <p className="text-gray-400 text-lg mx-auto">Subscribe to our secure communications channel. Receive the latest updates on new feature deployments and declassified news report articles.</p>
          </div>
          
          <form className="flex flex-col sm:flex-row max-w-xl mx-auto gap-4" onSubmit={(e) => { e.preventDefault(); alert('Subscribed intentionally. [MOCK]'); }}>
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-primary font-mono text-sm">{">"}</span>
              </div>
              <input 
                type="email" 
                placeholder="ENTER_SECURE_EMAIL" 
                className="w-full bg-background border border-primary/30 text-white pl-10 pr-4 py-4 rounded-sm focus:outline-none focus:border-primary font-mono text-sm placeholder:text-gray-600 uppercase tracking-widest transition-colors"
                required
              />
            </div>
            <button type="submit" className="px-8 py-4 bg-primary/10 border border-primary text-primary font-bold tracking-widest uppercase rounded-sm hover:bg-primary hover:text-background transition-colors whitespace-nowrap">
              Link Uplink
            </button>
          </form>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 text-center z-10 relative">
         <h2 className="text-4xl font-bold mb-6 text-white uppercase">Secure Your Digital Presence</h2>
         <p className="text-gray-400 max-w-2xl mx-auto mb-10">CCSAFE deploys military-grade strategies to ensure your business remains isolated from global threats while executing flawlessly online.</p>
         <Link to="/services" className="inline-block px-10 py-5 bg-gradient-to-r from-primary to-secondary text-background font-bold tracking-widest uppercase rounded-sm hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(57,255,20,0.4)] transition-all">
            Access Service Terminal
         </Link>
      </section>
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: string }) {
  return (
    <div className="flex flex-col text-center">
      <span className="text-3xl font-bold text-white tracking-widest mb-1">{value}</span>
      <span className="text-xs text-gray-400 uppercase tracking-widest">{title}</span>
    </div>
  );
}

function NetworkIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 20h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4"/><path d="M8 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><circle cx="12" cy="12" r="3"/><path d="M12 2v7"/><path d="M12 15v7"/></svg>
  );
}
