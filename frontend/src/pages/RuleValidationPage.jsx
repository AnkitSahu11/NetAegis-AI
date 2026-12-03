import React, { useState } from 'react';
import { 
  CheckSquare, 
  Cpu, 
  Play, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  FileCode, 
  ShieldCheck,
  RotateCcw,
  Zap
} from 'lucide-react';
import RuleCheckerCard from '../components/RuleCheckerCard';
import { runDeterministicChecker } from '../services/api';

export default function RuleValidationPage() {
  const [inputText, setInputText] = useState(`PC-Finance> ipconfig
IP Address......................: 192.168.20.15
Subnet Mask.....................: 255.255.255.128
Default Gateway.................: 192.168.20.254

R1# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0.20  192.168.20.254  YES manual up                    up`);

  const [findings, setFindings] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const samplePresets = [
    {
      name: '1. Subnet Mask Containment Error',
      text: `PC-Finance> ipconfig
IP Address......................: 192.168.20.15
Subnet Mask.....................: 255.255.255.128
Default Gateway.................: 192.168.20.254

R1# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0.20  192.168.20.254  YES manual up                    up`
    },
    {
      name: '2. Duplicate IP Conflict in DHCP Table',
      text: `R1# show ip dhcp conflict
IP address        Detection method   Detection time
192.168.1.1       Ping               Aug 30 2026 09:14 AM

PC-1> ipconfig
IP Address......................: 192.168.1.1`
    },
    {
      name: '3. Gateway Sub-Interface Admin Down',
      text: `PC-Finance> ping 192.168.40.1
Destination host unreachable.

R2# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0.40  192.168.40.1    YES manual administratively down down`
    },
    {
      name: '4. Native VLAN Mismatch CDP Alert',
      text: `SW-Access1# show interfaces trunk
Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      20

SW-Dist1# show interfaces trunk
Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      1
%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (20), with SW-Dist1 GigabitEthernet0/1 (1)`
    },
    {
      name: '5. Missing Gateway of Last Resort',
      text: `R1# show ip route
Codes: L - local, C - connected, S - static
Gateway of last resort is not set
      192.168.10.0/24 is variably subnetted, 2 subnets, 2 masks
C        192.168.10.0/24 is directly connected, GigabitEthernet0/0
R1# ping 8.8.8.8
% Network not reachable`
    }
  ];

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const res = await runDeterministicChecker({ show_output: inputText });
      if (res.success) {
        setFindings(res.data);
      }
    } catch (e) {
      console.error('Checker error:', e);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <CheckSquare size={22} color="#10b981" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
            Deterministic Python Rule Checker Studio
          </h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Pure Python subprocess validation using mathematical IP parsing, subnet containment, and Cisco IOS regex.
        </p>
      </div>

      {/* 2-Column Runner Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(380px, 1fr) minmax(440px, 1.2fr)',
        gap: '1.5rem',
        alignItems: 'start'
      }}>
        {/* Left Column: Preset Selector & Input Show Output */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.4rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Load Test Scenario Payload
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '1rem' }}>
              {samplePresets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputText(p.text);
                    setFindings(null);
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'flex-start', textAlign: 'left', fontSize: '0.78rem' }}
                >
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '5px' }}>
                Show Output Text to Evaluate
              </label>
              <textarea
                className="form-input form-textarea"
                rows={10}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                style={{ background: 'var(--bg-terminal)', color: '#e2e8f0' }}
              />
            </div>

            <button
              onClick={handleRun}
              disabled={isRunning}
              className="btn btn-emerald"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Cpu size={16} />
              <span>{isRunning ? 'Executing Python Subprocess...' : 'Execute 6 Deterministic Checks'}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Results Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <RuleCheckerCard 
            findings={findings} 
            isRunning={isRunning} 
          />

          {findings && (
            <div className="glass-card" style={{ padding: '1.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  Raw Python Execution JSON Payload
                </h4>
                {findings.execution_time_ms && (
                  <span style={{ fontSize: '0.72rem', color: '#10b981', fontFamily: 'var(--font-mono)' }}>
                    Execution: {findings.execution_time_ms} ms
                  </span>
                )}
              </div>
              <div className="code-box" style={{ maxHeight: '200px', overflowY: 'auto', color: '#86efac' }}>
                {JSON.stringify(findings, null, 2)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
