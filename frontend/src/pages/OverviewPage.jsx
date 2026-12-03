import React from 'react';
import { 
  Activity, 
  Layers, 
  UserCheck, 
  ShieldCheck, 
  CheckCircle2, 
  Edit3, 
  XCircle, 
  ArrowRight, 
  Cpu, 
  Zap,
  Server,
  Network,
  Terminal,
  ShieldAlert,
  Play,
  AlertTriangle
} from 'lucide-react';
import StatsCard from '../components/StatsCard';

export default function OverviewPage({ stats, onNavigate, onSelectCase }) {
  if (!stats) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <Cpu size={40} color="#818cf8" className="animate-spin" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Loading NetAegis AI telemetry and operational metrics...</p>
      </div>
    );
  }

  const {
    total_cases = 0,
    categories = {},
    severity = {},
    osi_layers = {},
    reviews_summary = {},
    responsible_ai_count = 0,
    recent_reviews = []
  } = stats;

  const agreementRate = typeof reviews_summary.ai_agreement_rate === 'number' 
    ? reviews_summary.ai_agreement_rate 
    : 0;

  const requiredCategories = [
    { name: 'VLAN', color: '#6366f1' },
    { name: 'Default Gateway', color: '#8b5cf6' },
    { name: 'DHCP', color: '#3b82f6' },
    { name: 'DNS', color: '#0ea5e9' },
    { name: 'Routing', color: '#10b981' },
    { name: 'ACL', color: '#f59e0b' },
    { name: 'NAT', color: '#ec4899' },
    { name: 'Wireless', color: '#14b8a6' },
  ];

  return (
    <div className="page-container">
      {/* Welcome Hero Banner */}
      <div 
        className="glass-card glass-card-accent" 
        style={{
          padding: '2rem 2.5rem',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          boxShadow: '0 12px 35px -10px rgba(99, 102, 241, 0.25)'
        }}
      >
        <div style={{ maxWidth: '760px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span className="badge badge-indigo">
              <ShieldCheck size={12} />
              Enterprise NOC Intelligence
            </span>
            <span className="badge badge-emerald">
              CCNA / CCNP Ready
            </span>
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '8px' }}>
            NetAegis AI Network Operations & Diagnostic Center
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Deterministic Python mathematical checking fused with structured LLM reasoning and certified <strong>human-in-the-loop oversight</strong>. Eliminate blind guessing and hallucinated configurations in Cisco Packet Tracer labs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => onNavigate('troubleshoot')}
            className="btn btn-primary"
            style={{ padding: '0.75rem 1.4rem' }}
          >
            <Terminal size={18} />
            <span>Launch Troubleshooter</span>
          </button>
          <button 
            onClick={() => onNavigate('cases')}
            className="btn btn-secondary"
            style={{ padding: '0.75rem 1.2rem' }}
          >
            <Layers size={18} />
            <span>Browse 32 Cases</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <StatsCard 
          title="Total Lab Scenarios" 
          value={total_cases} 
          subtitle="Across 8 networking domains"
          icon={Layers}
          color="indigo"
          badgeText="Verified"
        />
        <StatsCard 
          title="AI Agreement Rate" 
          value={`${agreementRate}%`} 
          subtitle={`Calculated from ${reviews_summary.total || 0} reviews`}
          icon={Activity}
          color="emerald"
          badgeText="Dynamic"
        />
        <StatsCard 
          title="Human Reviews" 
          value={reviews_summary.total || 0} 
          subtitle={`${reviews_summary.accepted || 0} Accepted • ${reviews_summary.edited || 0} Edited • ${reviews_summary.rejected || 0} Rejected`}
          icon={UserCheck}
          color="amber"
          badgeText="Oversight"
        />
        <StatsCard 
          title="Responsible AI Logs" 
          value={responsible_ai_count} 
          subtitle="Documented AI failure cases"
          icon={ShieldAlert}
          color="violet"
          badgeText="Audit"
        />
      </div>

      {/* 2-Column Main Dashboard Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {/* Left Card: 8 Required Issue Categories Breakdown */}
        <div className="glass-card" style={{ padding: '1.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff' }}>
                Cases by Issue Category
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                All 8 required Cisco networking domains (4 cases each)
              </span>
            </div>
            <span className="badge badge-indigo">
              8 Categories Active
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {requiredCategories.map((cat) => {
              const count = categories[cat.name] || 0;
              const pct = total_cases > 0 ? ((count / total_cases) * 100).toFixed(0) : 0;
              return (
                <div key={cat.name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cat.name}</span>
                    <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {count} Cases ({pct}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '7px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        width: `${pct}%`, 
                        height: '100%', 
                        background: cat.color,
                        borderRadius: '9999px',
                        transition: 'width 0.5s ease'
                      }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Card: Severity & Human Review Telemetry */}
        <div className="glass-card" style={{ padding: '1.6rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff' }}>
                  Human Review & Severity Telemetry
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Certified engineer validation audit breakdown
                </span>
              </div>
              <span className="badge badge-emerald">
                Mandatory Review
              </span>
            </div>

            {/* Severity Distribution Pills */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '8px' }}>
                Fault Severity Distribution
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
                <div style={{ background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.25)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.4rem' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fb7185' }}>{severity['Critical'] || 0}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Critical</div>
                </div>
                <div style={{ background: 'rgba(244, 63, 94, 0.06)', border: '1px solid rgba(244, 63, 94, 0.15)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.4rem' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f87171' }}>{severity['High'] || 0}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>High</div>
                </div>
                <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.4rem' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fbbf24' }}>{severity['Medium'] || 0}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Medium</div>
                </div>
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.4rem' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>{severity['Low'] || 0}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Low</div>
                </div>
              </div>
            </div>

            {/* Human Decision Breakdown */}
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '8px' }}>
                Review Decisions (AI Agreement: {agreementRate}%)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', textAlign: 'center' }}>
                <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--radius-sm)', padding: '0.7rem 0.5rem' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#34d399' }}>{reviews_summary.accepted || 0}</div>
                  <div style={{ fontSize: '0.7rem', color: '#86efac', fontWeight: 700 }}>Accepted</div>
                </div>
                <div style={{ background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: 'var(--radius-sm)', padding: '0.7rem 0.5rem' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fbbf24' }}>{reviews_summary.edited || 0}</div>
                  <div style={{ fontSize: '0.7rem', color: '#fde68a', fontWeight: 700 }}>Edited</div>
                </div>
                <div style={{ background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: 'var(--radius-sm)', padding: '0.7rem 0.5rem' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fb7185' }}>{reviews_summary.rejected || 0}</div>
                  <div style={{ fontSize: '0.7rem', color: '#fecdd3', fontWeight: 700 }}>Rejected</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              onClick={() => onNavigate('human-review')}
              className="btn btn-ghost btn-sm"
              style={{ color: '#818cf8' }}
            >
              <span>View All Human Reviews</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Reviews Activity Feed */}
      {recent_reviews && recent_reviews.length > 0 && (
        <div className="glass-card" style={{ padding: '1.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff' }}>
                Recent Human Reviews & Verifications
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Live audit trail of engineer reviews committed to repository
              </span>
            </div>
            <button 
              onClick={() => onNavigate('human-review')}
              className="btn btn-secondary btn-sm"
            >
              Review Board
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Decision</th>
                  <th>AI Root Cause</th>
                  <th>Human Correction</th>
                  <th>Reviewer</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recent_reviews.slice(0, 5).map((rev, idx) => {
                  const isAccepted = rev.decision === 'Accepted';
                  const isEdited = rev.decision === 'Edited';
                  const badgeClass = isAccepted ? 'badge-emerald' : isEdited ? 'badge-amber' : 'badge-rose';
                  return (
                    <tr key={idx}>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#818cf8' }}>
                        {rev.case_id}
                      </td>
                      <td>
                        <span className={`badge ${badgeClass}`}>
                          {rev.decision}
                        </span>
                      </td>
                      <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                        {rev.ai_root_cause || rev.ai_diagnosis || '—'}
                      </td>
                      <td style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.8rem', color: isEdited ? '#fbbf24' : 'var(--text-muted)' }}>
                        {rev.human_correction || rev.corrected_diagnosis || (isAccepted ? 'Confirmed Accurate' : '—')}
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {rev.reviewer || 'Engineer'}
                      </td>
                      <td>
                        <button 
                          onClick={() => {
                            if (onSelectCase) onSelectCase({ case_id: rev.case_id });
                          }}
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
