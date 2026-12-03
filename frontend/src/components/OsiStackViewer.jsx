import React from 'react';
import { Layers, AlertCircle, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

export default function OsiStackViewer({ osiLayer = 'Layer 2 (Data Link)', category, aiDiagnosis }) {
  const layers = [
    { num: 7, name: 'Application', protocols: 'DNS, DHCP, HTTP, SSH, FTP', desc: 'User applications & network services' },
    { num: 6, name: 'Presentation', protocols: 'SSL/TLS, ASCII, JPEG, Encryption', desc: 'Data serialization & crypto' },
    { num: 5, name: 'Session', protocols: 'Sockets, RPC, Session Management', desc: 'Inter-host dialog synchronization' },
    { num: 4, name: 'Transport', protocols: 'TCP, UDP, ACL Ports (80, 443, 53)', desc: 'Port multiplexing & ACL filtering' },
    { num: 3, name: 'Network', protocols: 'IPv4, IPv6, ICMP, OSPF, Subnets, NAT', desc: 'IP addressing, FIB routing & NAT' },
    { num: 2, name: 'Data Link', protocols: '802.1Q VLANs, Trunking, Ethernet, ARP', desc: 'Frame switching & MAC resolution' },
    { num: 1, name: 'Physical', protocols: '1000Base-T, Fiber, Line Protocol Up/Down', desc: 'Bit transmission & interface status' }
  ];

  const activeLayerNum = 
    osiLayer.includes('7') ? 7 :
    osiLayer.includes('4') ? 4 :
    osiLayer.includes('3') ? 3 :
    osiLayer.includes('2') ? 2 :
    osiLayer.includes('1') ? 1 : 3;

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '8px',
            background: 'rgba(99, 102, 241, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#818cf8'
          }}>
            <Layers size={17} />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              OSI 7-Layer Diagnostic Stack Analyzer
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Layer-by-Layer Network Failure Isolation
            </span>
          </div>
        </div>
        <span className="badge badge-indigo">
          Diagnosed Fault: Layer {activeLayerNum}
        </span>
      </div>

      {/* 7-Layer Stack List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {layers.map((l) => {
          const isFaultLayer = l.num === activeLayerNum;
          const isHigherThanFault = l.num > activeLayerNum;

          return (
            <div
              key={l.num}
              style={{
                display: 'grid',
                gridTemplateColumns: '90px 130px 1fr auto',
                alignItems: 'center',
                gap: '12px',
                padding: '0.65rem 1rem',
                borderRadius: 'var(--radius-sm)',
                background: isFaultLayer 
                  ? 'linear-gradient(90deg, rgba(244, 63, 94, 0.2) 0%, rgba(15, 23, 42, 0.8) 100%)' 
                  : isHigherThanFault 
                  ? 'rgba(245, 158, 11, 0.04)' 
                  : 'rgba(16, 185, 129, 0.04)',
                border: isFaultLayer 
                  ? '1.5px solid #f43f5e' 
                  : '1px solid var(--border-subtle)',
                boxShadow: isFaultLayer ? '0 0 15px rgba(244, 63, 94, 0.25)' : 'none'
              }}
            >
              {/* Layer Number Pill */}
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: isFaultLayer ? '#fb7185' : isHigherThanFault ? '#fbbf24' : '#34d399',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <span>L{l.num}</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>({l.num === 1 ? 'PHY' : l.num === 2 ? 'DATA' : l.num === 3 ? 'NET' : l.num === 4 ? 'TRANS' : 'APP'})</span>
              </div>

              {/* Layer Name */}
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: isFaultLayer ? '#ffffff' : 'var(--text-primary)' }}>
                {l.name}
              </div>

              {/* Protocols & Scope */}
              <div style={{ fontSize: '0.74rem', color: isFaultLayer ? '#fecdd3' : 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                {l.protocols}
              </div>

              {/* Status Badge */}
              <div>
                {isFaultLayer ? (
                  <span className="badge badge-rose" style={{ fontSize: '0.65rem' }}>
                    <AlertCircle size={10} />
                    Root Cause
                  </span>
                ) : isHigherThanFault ? (
                  <span className="badge badge-amber" style={{ fontSize: '0.65rem' }}>
                    Blocked
                  </span>
                ) : (
                  <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>
                    Operational
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
