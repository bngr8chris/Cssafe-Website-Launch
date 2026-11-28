export function TermsOfService() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-20 z-10 relative">
      <h1 className="text-4xl font-bold uppercase text-white mb-10 border-b border-primary/20 pb-6 text-gradient">Terms of Service</h1>
      
      <div className="space-y-8 text-gray-400 leading-relaxed text-sm">
        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">1. Acceptable Use Policy</h2>
          <p>The CCSAFE platform is designed for legitimate business defense. Users are strictly prohibited from utilizing our tools (including vulnerability scanners and penetration testing modules) against infrastructure they do not own or have explicit, documented authorization to test.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">2. Service Restrictions</h2>
          <p>We reserve the right to instantly terminate services if a client attempts to reverse-engineer our proprietary tracking algorithms, deploy malicious payloads into our support systems, or utilize our network for botnet command-and-control operations.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">3. Payment Terms & Subscriptions</h2>
          <p>Monitoring subscriptions are billed on a recurring 30-day cycle. Failure to authenticate payment within 5 days of the billing cycle will result in automated suspension of all active security monitoring and dashboard access.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">4. Liability Limitations</h2>
          <p>While CCSAFE employs state-of-the-art defenses, no system is impenetrable. CCSAFE shall not be held liable for data loss, revenue loss, or reputational damage resulting from zero-day exploits, advanced persistent threats (APTs), or successful breaches of client infrastructure.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">5. Intellectual Property</h2>
          <p>All source code, dashboards, threat intelligence data, and scanning methodologies provided by CCSAFE remain the exclusive intellectual property of the organization. Clients are granted a limited, non-exclusive license during their active subscription period.</p>
        </section>
      </div>
    </div>
  );
}
