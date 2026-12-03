import React from 'react';
import { Activity, ShieldCheck, Zap, Terminal, Search, ChevronRight } from 'lucide-react';

export default function Header({ activeTab, onNavigate, healthInfo }) {
  const pageTitles = {
    overview: 'Operations Overview & Telemetry',
    troubleshoot: 'Interactive Diagnostic Workbench',
    cases: 'Cisco Packet Tracer Case Library',
    'ai-analysis': 'AI Diagnostic Reasoning & Prompt Inspector',
    'rule-validation': 'Deterministic Python Rule Checker',
    'human-review': 'Human Review & Verification Matrix',
    analytics: 'Network Diagnostic Telemetry & Metrics',
    'responsible-ai': 'Responsible AI & Failure Mode Audit Center',
    documentation: 'System Architecture & Technical Manual',
    settings: 'Platform Configuration & Student Profile'
  };

  return (
    <header style={{
      background: 'rgba(9, 14, 26, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '0.85rem 2.5rem',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1.5rem',
      flexWrap: 'wrap'
    }}>
      {/* Breadcrumb & Current View Title */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '2px' }}>
          <span>NetAegis Platform</span>
          <ChevronRight size={12} />
          <span style={{ color: 'var(--text-highlight)', fontWeight: 600, textTransform: 'capitalize' }}>
            {activeTab.replace('-', ' ')}
          </span>
        </div>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.01em' }}>
          {pageTitles[activeTab] || 'Diagnostic System'}
        </h1>
      </div>

      {/* Right Action Bar & Live Status Badges */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Latency & Loss Indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(15, 23, 42, 0.7)',
          padding: '0.35rem 0.8rem',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
          fontSize: '0.75rem',
          fontFamily: 'var(--font-mono)'
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10b981' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
            SIMULATOR: ONLINE
          </span>
          <span style={{ color: 'var(--text-muted)' }}>|</span>
          <span style={{ color: 'var(--text-secondary)' }}>LATENCY: <strong style={{ color: '#818cf8' }}>1.1ms</strong></span>
        </div>

        {/* Engine Mode Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(99, 102, 241, 0.12)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          padding: '0.35rem 0.8rem',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.75rem',
          color: '#c7d2fe',
          fontWeight: 600
        }}>
          <Zap size={14} color="#818cf8" />
          <span>{healthInfo?.mode?.includes('Live') ? 'LIVE LLM' : 'DEMO SIMULATOR'}</span>
        </div>

        {/* Quick Launch Troubleshoot Button */}
        {activeTab !== 'troubleshoot' && (
          <button 
            onClick={() => onNavigate('troubleshoot')}
            className="btn btn-primary btn-sm"
          >
            <Terminal size={14} />
            <span>Launch Troubleshooter</span>
          </button>
        )}
      </div>
    </header>
  );
}
