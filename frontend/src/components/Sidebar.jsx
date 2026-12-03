import React from 'react';
import { 
  LayoutDashboard, 
  Terminal, 
  Layers, 
  Sparkles, 
  CheckSquare, 
  UserCheck, 
  BarChart3, 
  ShieldAlert, 
  BookOpen, 
  Settings,
  Shield,
  Activity
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, counts = {} }) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'troubleshoot', label: 'Troubleshoot', icon: Terminal, highlight: true },
    { id: 'cases', label: 'Case Library', icon: Layers, count: counts.totalCases || 32 },
    { id: 'ai-analysis', label: 'AI Analysis', icon: Sparkles },
    { id: 'rule-validation', label: 'Rule Validation', icon: CheckSquare },
    { id: 'human-review', label: 'Human Review', icon: UserCheck, count: counts.totalReviews },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'responsible-ai', label: 'Responsible AI', icon: ShieldAlert, count: counts.responsibleAiCount || 6 },
    { id: 'documentation', label: 'Documentation', icon: BookOpen },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="app-sidebar">
      {/* Brand Header */}
      <div style={{
        padding: '1.4rem 1.25rem',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 16px rgba(99, 102, 241, 0.45)',
          flexShrink: 0
        }}>
          <Shield size={22} color="#ffffff" />
        </div>
        <div className="brand-text">
          <div style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
            NetAegis <span style={{ color: '#818cf8', fontWeight: 700 }}>AI</span>
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Packet Tracer Diagnostic Platform
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', padding: '0.4rem 0.6rem 0.2rem' }}>
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.6rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid',
                borderColor: isActive ? 'rgba(99, 102, 241, 0.4)' : 'transparent',
                background: isActive 
                  ? 'linear-gradient(90deg, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0.08) 100%)' 
                  : (item.highlight ? 'rgba(99, 102, 241, 0.05)' : 'transparent'),
                color: isActive ? '#ffffff' : (item.highlight ? '#818cf8' : 'var(--text-secondary)'),
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                textAlign: 'left'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon size={18} color={isActive ? '#818cf8' : (item.highlight ? '#6366f1' : 'var(--text-muted)')} />
                <span className="nav-label">{item.label}</span>
              </div>
              {item.count !== undefined && (
                <span 
                  className="nav-label"
                  style={{
                    fontSize: '0.7rem',
                    padding: '0.1rem 0.45rem',
                    borderRadius: '9999px',
                    background: isActive ? 'rgba(99, 102, 241, 0.4)' : 'rgba(255, 255, 255, 0.06)',
                    color: isActive ? '#ffffff' : 'var(--text-muted)',
                    fontWeight: 600
                  }}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-footer" style={{
        padding: '1rem',
        borderTop: '1px solid var(--border-subtle)',
        background: 'rgba(5, 8, 17, 0.6)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 8px #10b981'
          }} />
          <span>CCNA / CCNP Lab Core</span>
        </div>
        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Deterministic + Human-in-the-Loop
        </div>
      </div>
    </aside>
  );
}
