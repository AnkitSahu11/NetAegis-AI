import React from 'react';

export default function StatsCard({ title, value, subtitle, icon: Icon, color = 'indigo', badgeText }) {
  const colorMap = {
    indigo: {
      border: 'rgba(99, 102, 241, 0.35)',
      bg: 'rgba(99, 102, 241, 0.12)',
      text: '#818cf8',
      shadow: '0 0 20px rgba(99, 102, 241, 0.15)'
    },
    emerald: {
      border: 'rgba(16, 185, 129, 0.35)',
      bg: 'rgba(16, 185, 129, 0.12)',
      text: '#34d399',
      shadow: '0 0 20px rgba(16, 185, 129, 0.15)'
    },
    amber: {
      border: 'rgba(245, 158, 11, 0.35)',
      bg: 'rgba(245, 158, 11, 0.12)',
      text: '#fbbf24',
      shadow: '0 0 20px rgba(245, 158, 11, 0.15)'
    },
    rose: {
      border: 'rgba(244, 63, 94, 0.35)',
      bg: 'rgba(244, 63, 94, 0.12)',
      text: '#fb7185',
      shadow: '0 0 20px rgba(244, 63, 94, 0.15)'
    },
    violet: {
      border: 'rgba(139, 92, 246, 0.35)',
      bg: 'rgba(139, 92, 246, 0.12)',
      text: '#c084fc',
      shadow: '0 0 20px rgba(139, 92, 246, 0.15)'
    }
  };

  const scheme = colorMap[color] || colorMap.indigo;

  return (
    <div 
      className="glass-card" 
      style={{
        padding: '1.4rem',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: scheme.shadow,
        border: `1px solid ${scheme.border}`
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {title}
          </span>
          <div style={{ fontSize: '2.1rem', fontWeight: 800, color: '#ffffff', marginTop: '0.35rem', letterSpacing: '-0.03em' }}>
            {value}
          </div>
        </div>
        <div style={{
          width: '46px',
          height: '46px',
          borderRadius: '12px',
          background: scheme.bg,
          border: `1px solid ${scheme.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: scheme.text,
          flexShrink: 0
        }}>
          {Icon && <Icon size={24} />}
        </div>
      </div>

      <div style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          {subtitle}
        </span>
        {badgeText && (
          <span className={`badge badge-${color}`}>
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );
}
