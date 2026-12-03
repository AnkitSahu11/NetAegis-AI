import React from 'react';
import { 
  BookOpen, 
  Layers, 
  Cpu, 
  Sparkles, 
  UserCheck, 
  ShieldCheck, 
  Terminal, 
  CheckCircle2, 
  FileText,
  HelpCircle,
  ExternalLink,
  Code
} from 'lucide-react';

export default function DocumentationPage() {
  const architectureStages = [
    {
      num: 1,
      title: 'Stage 1: Evidence Ingestion & Parsing',
      desc: 'Receives user symptom descriptions, topology notes, and raw Cisco IOS show outputs (show ip interface brief, show vlan brief, show ip route, show access-lists, show ip dhcp binding).'
    },
    {
      num: 2,
      title: 'Stage 2: Deterministic Python Rule Checker',
      desc: 'Executes pure Python mathematical checks using ipaddress.IPv4Interface, subnet containment algorithms, and regex pattern matching without LLM latency or hallucination risk.'
    },
    {
      num: 3,
      title: 'Stage 3: AI Diagnostic Reasoning Engine',
      desc: 'Invokes live LLMs (Gemini 1.5 Flash / GPT-4o-mini) or the deterministic demo engine, enforcing evidence quotation, OSI layer classification, confidence scoring, and Cisco IOS fix steps.'
    },
    {
      num: 4,
      title: 'Stage 4: Human-in-the-Loop Review Board',
      desc: 'A certified network engineer inspects findings and records an Accepted, Edited, or Rejected decision, providing corrected root causes and failure mode reasoning.'
    },
    {
      num: 5,
      title: 'Stage 5: Verification Simulator & Audit Telemetry',
      desc: 'Simulates Cisco CLI command execution, runs post-remediation ICMP ping reachability verification, and dynamically updates agreement analytics and responsible AI logs.'
    }
  ];

  const domainList = [
    { name: 'VLAN & Trunking', cases: 'CASE-001 - CASE-004', focus: 'Access VLAN mismatch, 802.1Q Native VLAN discrepancy, Trunk allowed VLAN pruning, DTP auto negotiation.' },
    { name: 'Default Gateway', cases: 'CASE-005 - CASE-008', focus: 'IP outside gateway subnet, Gateway IP typo, Wrong sub-interface subnet mask (/25 vs /24), Gateway sub-interface admin down.' },
    { name: 'DHCP Services', cases: 'CASE-009 - CASE-012', focus: 'DHCP pool exhaustion, Missing DHCP relay ip helper-address, Gateway duplicate IP conflict, Missing default-router option.' },
    { name: 'DNS Resolution', cases: 'CASE-013 - CASE-016', focus: 'Non-existent DNS server IP, Inbound ACL blocking UDP port 53, no ip domain-lookup disabled, Incorrect DNS A-record pointer.' },
    { name: 'Routing & FIB', cases: 'CASE-017 - CASE-020', focus: 'Missing default static route (0.0.0.0/0), OSPF transit link network statement omitted, OSPF Area ID mismatch, Static route next-hop IP error.' },
    { name: 'Access Control Lists', cases: 'CASE-021 - CASE-024', focus: 'Standard ACL placed inbound on wrong interface, Extended ACL implicit deny blocking HTTPS, Inverted wildcard mask (0.0.0.0 vs 0.0.0.255), Missing established keyword.' },
    { name: 'NAT / PAT', cases: 'CASE-025 - CASE-028', focus: 'Inverted NAT inside/outside roles, NAT ACL omitting LAN subnet, Static NAT mapping to wrong private IP, Missing overload parameter.' },
    { name: 'Wireless LANs', cases: 'CASE-029 - CASE-032', focus: 'WPA2 Pre-Shared Key mismatch, AP switchport in access mode dropping guest VLAN, Wireless DHCP pool undefined, Missing guest wireless isolation ACL.' }
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <BookOpen size={22} color="#818cf8" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
            System Architecture & Technical Manual
          </h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Comprehensive documentation on the NetAegis AI 5-stage diagnostic architecture, dataset specifications, and deterministic rules.
        </p>
      </div>

      {/* 5-Stage Architecture Section */}
      <div className="glass-card" style={{ padding: '1.8rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Cpu size={18} color="#818cf8" />
          <span>5-Stage Diagnostic & Verification Pipeline</span>
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {architectureStages.map((st) => (
            <div 
              key={st.num}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                background: 'rgba(4, 7, 17, 0.6)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '1rem 1.2rem'
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '0.85rem',
                flexShrink: 0
              }}>
                {st.num}
              </div>
              <div>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff', marginBottom: '3px' }}>
                  {st.title}
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {st.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8 Required Networking Domains */}
      <div className="glass-card" style={{ padding: '1.8rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={18} color="#10b981" />
          <span>Cisco Benchmark Dataset Domains (32 Lab Scenarios)</span>
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '12px'
        }}>
          {domainList.map((d, idx) => (
            <div 
              key={idx}
              style={{
                background: 'rgba(15, 23, 42, 0.7)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '1rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  {d.name}
                </h4>
                <span className="badge badge-indigo" style={{ fontSize: '0.65rem' }}>{d.cases}</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {d.focus}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Deterministic Rule Specifications */}
      <div className="glass-card" style={{ padding: '1.8rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="#f59e0b" />
          <span>Deterministic Python Rule Checker Specifications</span>
        </h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>
          The rule checker executes as a standalone Python subprocess (<code>rule_checker/rule_checker.py</code>). It runs independent of LLM APIs and verifies 6 fundamental network failure classes:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', color: '#e2e8f0' }}>
          <div style={{ background: 'rgba(4, 7, 17, 0.5)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <strong style={{ color: '#818cf8' }}>1. Duplicate IP Detection: </strong>
            <span>Extracts IPv4 assignments across device interfaces and parses Cisco IOS DHCP conflict logs.</span>
          </div>
          <div style={{ background: 'rgba(4, 7, 17, 0.5)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <strong style={{ color: '#818cf8' }}>2. Subnet Mask & Network Boundary: </strong>
            <span>Uses Python <code>ipaddress.IPv4Interface</code> to confirm host containment in gateway subnets and catches wildcard mask inversions.</span>
          </div>
          <div style={{ background: 'rgba(4, 7, 17, 0.5)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <strong style={{ color: '#818cf8' }}>3. Default Gateway Reachability: </strong>
            <span>Validates gateway presence, checks for 0.0.0.0 DHCP leases, and confirms switch management gateway reachability.</span>
          </div>
          <div style={{ background: 'rgba(4, 7, 17, 0.5)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <strong style={{ color: '#818cf8' }}>4. Interface Operational Status: </strong>
            <span>Flags interfaces with <code>administratively down</code>, <code>down</code>, or <code>err-disabled</code> status.</span>
          </div>
          <div style={{ background: 'rgba(4, 7, 17, 0.5)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <strong style={{ color: '#818cf8' }}>5. VLAN & Trunk Configuration: </strong>
            <span>Parses <code>%CDP-4-NATIVE_VLAN_MISMATCH</code> logs, trunk allowed lists, and multi-SSID AP access port misconfigurations.</span>
          </div>
          <div style={{ background: 'rgba(4, 7, 17, 0.5)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <strong style={{ color: '#818cf8' }}>6. Routing & Reachability: </strong>
            <span>Detects missing default static routes, OSPF Area ID discrepancies, and missing transit network statements.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
