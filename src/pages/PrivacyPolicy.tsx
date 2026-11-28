export function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-20 z-10 relative">
      <h1 className="text-4xl font-bold uppercase text-white mb-10 border-b border-primary/20 pb-6 text-gradient">Privacy Protocol Specification</h1>
      
      <div className="space-y-8 text-gray-400 leading-relaxed text-sm">
        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">1. Data Collection Parameters</h2>
          <p>CCSAFE collects minimal operational data necessary for the provision of cybersecurity, monitoring, and website management services. This includes IP addresses, network telemetry, vulnerability scan logs, and active session identifiers. We adhere to strict data minimalism.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">2. Security Monitoring & Telemetry</h2>
          <p>By utilizing our 24/7 monitoring and incident response services, you authorize CCSAFE systems to ingest, analyze, and store log data originating from your infrastructure. This data is strictly firewalled and inaccessible to third parties. Active threats identified are logged securely in compliance with strict chain-of-custody protocols.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">3. GDPR, CCPA, and Compliance</h2>
          <p>We operate in full compliance with the General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA). Users have the right to request full data extraction, telemetry deletion, and right-to-be-forgotten execution within 30 operational cycles of the request.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">4. Cookie & Tracking Vectors</h2>
          <p>We deploy strictly necessary cryptographic session tokens for authentication. Non-essential tracking cookies are disabled by default. Telemetry used for UX improvement is stripped of personally identifiable information (PII) before reaching our analytics endpoints.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">5. Data Retention Lifecycle</h2>
          <p>Security scan results and audit logs are retained for a maximum of 365 days unless legally compelled otherwise. Billing history is encrypted and retained for 7 years to comply with international tax architectures.</p>
        </section>
      </div>
    </div>
  );
}
