import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Cpu, ShieldCheck, Clock } from 'lucide-react';

export default function RuleCheckerCard({ findings, isRunning }) {
  if (isRunning) {
    return (
      <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '2rem 0' }}>
          <Cpu size={36} color="#818cf8" className="animate-spin" />
          <h4 style={{ fontSize: '1rem', color: '#818cf8', fontWeight: 700 }}>Executing Pure Python Rule Checker...</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Evaluating duplicate IPs, subnet containment, gateways, interface statuses, VLANs, and routing FIB.
          </p>
        </div>
      </div>
    );
  }

  if (!findings || !findings.checks) {
    return (
      <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ padding: '1.5rem 0', color: 'var(--text-muted)' }}>
          <ShieldCheck size={36} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
          <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>No deterministic rule checks executed yet.</p>
          <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>Click "Run Rule Checker" or "Run Full Diagnostic Pipeline" to execute.</p>
        </div>
      </div>
    );
  }

  const isPass = findings.overall_status === 'PASS';
  const isFail = findings.overall_status === 'FAIL';

  return (
    <div className="glass-card" style={{ padding: '1.5rem', border: isFail ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(16, 185, 129, 0.4)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '34px',
            height: '34px',
            borderRadius: '10px',
            background: isFail ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {isFail ? <XCircle size={20} color="#f43f5e" /> : <CheckCircle2 size={20} color="#10b981" />}
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>Deterministic Python Validation</h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Zero-hallucination mathematical & syntactic verification
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {findings.execution_time_ms !== undefined && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)' }}>
              <Clock size={12} />
              {findings.execution_time_ms}ms
            </span>
          )}
          <span className={`badge ${isFail ? 'badge-rose' : 'badge-emerald'}`} style={{ fontSize: '0.8rem', padding: '0.35rem 0.8rem' }}>
            OVERALL: {findings.overall_status}
          </span>
        </div>
      </div>

      {/* Summary Score Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px',
        background: 'rgba(4, 7, 17, 0.6)',
        border: '1px solid var(--border-subtle)',
        padding: '0.75rem',
        borderRadius: 'var(--radius-md)',
        marginBottom: '1.2rem',
        textAlign: 'center'
      }}>
        <div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#10b981' }}>{findings.passed}</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Passed Checks</div>
        </div>
        <div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f43f5e' }}>{findings.failed}</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Failed Checks</div>
        </div>
        <div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f59e0b' }}>{findings.warnings || 0}</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Warnings</div>
        </div>
      </div>

      {/* Check Items List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {findings.checks.map((item, idx) => {
          const itemFail = item.status === 'FAIL';
          const itemWarn = item.status === 'WARN';
          return (
            <div 
              key={idx}
              style={{
                background: itemFail ? 'rgba(244, 63, 94, 0.08)' : 'rgba(15, 23, 42, 0.6)',
                border: itemFail ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.8rem 1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {itemFail ? (
                    <XCircle size={15} color="#f43f5e" />
                  ) : itemWarn ? (
                    <AlertTriangle size={15} color="#f59e0b" />
                  ) : (
                    <CheckCircle2 size={15} color="#10b981" />
                  )}
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: itemFail ? '#f87171' : 'var(--text-primary)' }}>
                    {item.check}
                  </span>
                </div>
                <span className={`badge ${itemFail ? 'badge-rose' : (itemWarn ? 'badge-amber' : 'badge-emerald')}`} style={{ fontSize: '0.65rem' }}>
                  {item.status}
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: itemFail ? '#fecdd3' : 'var(--text-secondary)', marginLeft: '23px', lineHeight: '1.4', fontFamily: 'var(--font-mono)' }}>
                {item.evidence}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
