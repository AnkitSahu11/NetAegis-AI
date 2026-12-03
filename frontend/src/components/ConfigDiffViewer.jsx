import React from 'react';
import { GitCompare, CheckCircle2, XCircle, ArrowRight, Wrench } from 'lucide-react';

export default function ConfigDiffViewer({ showOutput, fixSteps = [], expectedFix = '' }) {
  const fixLines = Array.isArray(fixSteps) && fixSteps.length > 0
    ? fixSteps
    : (expectedFix ? expectedFix.split('\n') : ['! No fix steps available']);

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
            <GitCompare size={17} />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Cisco Configuration Diff Inspector
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Faulty State vs. Corrective Cisco IOS Configuration
            </span>
          </div>
        </div>
        <span className="badge badge-indigo">
          Remediation Diff
        </span>
      </div>

      {/* 2-Column Diff Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '12px',
        marginBottom: '1rem'
      }}>
        {/* Left Column: Faulty / Current State */}
        <div style={{
          background: '#040711',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden'
        }}>
          <div style={{
            background: 'rgba(244, 63, 94, 0.12)',
            padding: '0.6rem 1rem',
            borderBottom: '1px solid rgba(244, 63, 94, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: '#fca5a5'
          }}>
            <XCircle size={14} color="#f43f5e" />
            <span>Current Inspected Cisco State (Faulty)</span>
          </div>
          <div style={{
            padding: '0.85rem 1rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            color: '#fb7185',
            maxHeight: '220px',
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.5'
          }}>
            {showOutput ? (
              showOutput.split('\n').slice(0, 10).map((line, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ color: '#ef4444', userSelect: 'none' }}>-</span>
                  <span>{line}</span>
                </div>
              ))
            ) : (
              <div>- No show command output provided</div>
            )}
          </div>
        </div>

        {/* Right Column: Corrective Cisco Fix */}
        <div style={{
          background: '#040711',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden'
        }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.12)',
            padding: '0.6rem 1rem',
            borderBottom: '1px solid rgba(16, 185, 129, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: '#86efac'
          }}>
            <CheckCircle2 size={14} color="#10b981" />
            <span>Proposed Cisco IOS Remediation Commands (Corrected)</span>
          </div>
          <div style={{
            padding: '0.85rem 1rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            color: '#34d399',
            maxHeight: '220px',
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.5'
          }}>
            {fixLines.map((line, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '8px' }}>
                <span style={{ color: '#10b981', userSelect: 'none' }}>+</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'right' }}>
        Review syntax carefully before deploying in production or Packet Tracer labs.
      </div>
    </div>
  );
}
