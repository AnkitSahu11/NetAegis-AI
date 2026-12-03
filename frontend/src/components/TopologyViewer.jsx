import React, { useState } from 'react';
import { Router, Server, Monitor, Wifi, Radio, Shield, CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

export default function TopologyViewer({ caseData, ruleFindings, aiDiagnosis }) {
  const [selectedNode, setSelectedNode] = useState(null);

  const category = caseData?.category || 'VLAN';
  const isVlanCase = category === 'VLAN';
  const isRoutingCase = category === 'Routing';
  const isGatewayCase = category === 'Default Gateway';
  const isDhcpCase = category === 'DHCP';
  const isAclCase = category === 'ACL';
  const isNatCase = category === 'NAT';
  const isWirelessCase = category === 'Wireless';
  const isDnsCase = category === 'DNS';

  const hasFault = ruleFindings?.overall_status === 'FAIL' || aiDiagnosis?.confidence === 'High';

  return (
    <div className="glass-card" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
      {/* Topology Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>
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
            <Router size={17} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Interactive Cisco Topology Visualizer
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Packet Tracer Link Status & Diagnostic Path Inspection
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge badge-indigo" style={{ fontSize: '0.68rem' }}>
            Domain: {category}
          </span>
          <span className={`badge ${hasFault ? 'badge-rose' : 'badge-emerald'}`} style={{ fontSize: '0.68rem' }}>
            Path Status: {hasFault ? 'Fault Detected' : 'Operational'}
          </span>
        </div>
      </div>

      {/* SVG Interactive Topology Canvas */}
      <div style={{
        background: '#040711',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '1.5rem',
        minHeight: '280px',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <svg 
          viewBox="0 0 700 240" 
          style={{ width: '100%', height: '100%', maxHeight: '240px', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="linkGradHealthy" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="linkGradFaulty" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.9" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="glow" />
              <feComposite in="SourceGraphic" in2="glow" operator="over" />
            </filter>
          </defs>

          {/* Link 1: Host to Switch */}
          <line 
            x1="120" y1="120" x2="260" y2="120" 
            stroke="#10b981" 
            strokeWidth="3" 
            strokeDasharray={hasFault ? "none" : "6,6"}
          />
          {/* Link 2: Switch to Core Router */}
          <line 
            x1="260" y1="120" x2="440" y2="120" 
            stroke={hasFault ? "#f43f5e" : "#6366f1"} 
            strokeWidth={hasFault ? "3.5" : "3"} 
            filter={hasFault ? "url(#glow)" : "none"}
          />
          {/* Link 3: Router to Destination / Server / WAN */}
          <line 
            x1="440" y1="120" x2="580" y2="120" 
            stroke="#818cf8" 
            strokeWidth="3" 
          />

          {/* Animated Flow Pulse */}
          <circle r="4" fill={hasFault ? "#f43f5e" : "#818cf8"} filter="url(#glow)">
            <animateMotion 
              path="M 120 120 L 260 120 L 440 120" 
              dur="3s" 
              repeatCount="indefinite" 
            />
          </circle>

          {/* Interface Labels */}
          <text x="170" y="110" fill="#94a3b8" fontSize="10" fontFamily="monospace">Fa0/5 (Access Port)</text>
          <text x="310" y="110" fill={hasFault ? "#fca5a5" : "#94a3b8"} fontSize="10" fontFamily="monospace" fontWeight={hasFault ? "bold" : "normal"}>
            {isVlanCase ? "Fa0/24 [Trunk/VLAN]" : isGatewayCase ? "Gi0/0.20 [Gateway]" : isAclCase ? "Gi0/0 [Inbound ACL]" : "Gi0/1 [WAN Transit]"}
          </text>
          <text x="490" y="110" fill="#94a3b8" fontSize="10" fontFamily="monospace">Gi0/1 (Remote/Server)</text>

          {/* Node 1: Client Host PC-1 */}
          <g 
            transform="translate(120, 120)" 
            onClick={() => setSelectedNode({ name: 'WS-101 (Host Client)', ip: '192.168.10.45/24', role: 'Access Workstation', status: 'Online', mac: '0050.7966.6801' })}
            style={{ cursor: 'pointer' }}
          >
            <circle r="26" fill="#0f172a" stroke="#818cf8" strokeWidth="2" filter="url(#glow)" />
            <foreignObject x="-14" y="-14" width="28" height="28">
              <div style={{ color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Monitor size={22} />
              </div>
            </foreignObject>
            <text x="0" y="42" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">WS-101 (Host)</text>
            <text x="0" y="55" fill="#64748b" fontSize="9" textAnchor="middle" fontFamily="monospace">192.168.10.45</text>
          </g>

          {/* Node 2: Access/Distribution Switch */}
          <g 
            transform="translate(260, 120)" 
            onClick={() => setSelectedNode({ name: 'Switch-SW1 (Access/Dist)', ip: '192.168.10.2/24', role: 'Catalyst 2960 L2 Switch', status: 'Active', mac: '0011.9288.4410' })}
            style={{ cursor: 'pointer' }}
          >
            <rect x="-24" y="-24" width="48" height="48" rx="8" fill="#0f172a" stroke={hasFault && isVlanCase ? "#f43f5e" : "#6366f1"} strokeWidth="2" filter="url(#glow)" />
            <foreignObject x="-14" y="-14" width="28" height="28">
              <div style={{ color: hasFault && isVlanCase ? '#f43f5e' : '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isWirelessCase ? <Wifi size={22} /> : <Shield size={22} />}
              </div>
            </foreignObject>
            <text x="0" y="42" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Switch-SW1</text>
            <text x="0" y="55" fill="#64748b" fontSize="9" textAnchor="middle" fontFamily="monospace">Catalyst 2960</text>
          </g>

          {/* Node 3: Core/Edge Router R1 */}
          <g 
            transform="translate(440, 120)" 
            onClick={() => setSelectedNode({ name: 'Core-R1 (Edge Gateway)', ip: '192.168.20.1/24', role: 'Cisco 2911 ISR Router', status: 'Online', mac: '00E0.F722.1101' })}
            style={{ cursor: 'pointer' }}
          >
            <circle r="26" fill="#0f172a" stroke={hasFault && !isVlanCase ? "#f43f5e" : "#10b981"} strokeWidth="2" filter="url(#glow)" />
            <foreignObject x="-14" y="-14" width="28" height="28">
              <div style={{ color: hasFault && !isVlanCase ? '#f43f5e' : '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Router size={22} />
              </div>
            </foreignObject>
            <text x="0" y="42" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Core-R1</text>
            <text x="0" y="55" fill="#64748b" fontSize="9" textAnchor="middle" fontFamily="monospace">Cisco 2911 ISR</text>
          </g>

          {/* Node 4: Target Server / Cloud */}
          <g 
            transform="translate(580, 120)" 
            onClick={() => setSelectedNode({ name: 'Enterprise Server / Cloud', ip: '10.10.10.50/24', role: 'Application/Database Host', status: 'Active', mac: '0002.4B33.2201' })}
            style={{ cursor: 'pointer' }}
          >
            <rect x="-24" y="-24" width="48" height="48" rx="8" fill="#0f172a" stroke="#818cf8" strokeWidth="2" filter="url(#glow)" />
            <foreignObject x="-14" y="-14" width="28" height="28">
              <div style={{ color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Server size={22} />
              </div>
            </foreignObject>
            <text x="0" y="42" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">App Server</text>
            <text x="0" y="55" fill="#64748b" fontSize="9" textAnchor="middle" fontFamily="monospace">10.10.10.50</text>
          </g>
        </svg>

        {/* Selected Node Details Drawer */}
        {selectedNode && (
          <div style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            right: '12px',
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.8rem 1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.8rem',
            boxShadow: 'var(--shadow-card)'
          }}>
            <div>
              <strong style={{ color: '#ffffff' }}>{selectedNode.name}</strong> &bull; <span style={{ color: '#818cf8', fontFamily: 'monospace' }}>{selectedNode.ip}</span> &bull; <span style={{ color: 'var(--text-muted)' }}>{selectedNode.role}</span>
            </div>
            <button 
              onClick={() => setSelectedNode(null)}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
