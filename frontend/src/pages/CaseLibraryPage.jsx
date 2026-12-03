import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Layers, 
  ChevronRight, 
  Play, 
  Terminal, 
  Tag, 
  AlertTriangle,
  FileText,
  Network,
  Eye,
  X,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { fetchCases } from '../services/api';

export default function CaseLibraryPage({ onLoadCaseIntoDiagnoser }) {
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [selectedOsi, setSelectedOsi] = useState('All');

  const categories = ['All', 'VLAN', 'Default Gateway', 'DHCP', 'DNS', 'Routing', 'ACL', 'NAT', 'Wireless'];
  const severities = ['All', 'Low', 'Medium', 'High', 'Critical'];
  const osiLayers = ['All', 'Layer 1', 'Layer 2', 'Layer 3', 'Layer 4', 'Layer 7'];

  useEffect(() => {
    loadCases();
  }, [selectedCategory, selectedSeverity, selectedOsi, searchQuery]);

  const loadCases = async () => {
    try {
      setLoading(true);
      const res = await fetchCases({
        category: selectedCategory,
        severity: selectedSeverity,
        osi_layer: selectedOsi,
        search: searchQuery
      });
      if (res.success) {
        setCases(res.cases);
        if (res.cases.length > 0 && !selectedCase) {
          setSelectedCase(res.cases[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load cases:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (sev) => {
    switch (sev?.toLowerCase()) {
      case 'critical': return 'badge-rose';
      case 'high': return 'badge-rose';
      case 'medium': return 'badge-amber';
      case 'low': return 'badge-emerald';
      default: return 'badge-slate';
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Layers size={22} color="#818cf8" />
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
              Cisco Packet Tracer Troubleshooting Repository
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Benchmark repository containing {cases.length} realistic networking lab scenarios across 8 standard domains.
          </p>
        </div>

        <span className="badge badge-indigo" style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}>
          {cases.length} Scenarios Available
        </span>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.8rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '36px' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symptom, case ID, keyword..."
            />
          </div>

          {/* Category */}
          <div>
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Domains (8 Categories)' : c}</option>
              ))}
            </select>
          </div>

          {/* Severity */}
          <div>
            <select
              className="form-select"
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
            >
              {severities.map(s => (
                <option key={s} value={s}>{s === 'All' ? 'All Severities' : `${s} Severity`}</option>
              ))}
            </select>
          </div>

          {/* OSI Layer */}
          <div>
            <select
              className="form-select"
              value={selectedOsi}
              onChange={(e) => setSelectedOsi(e.target.value)}
            >
              {osiLayers.map(l => (
                <option key={l} value={l}>{l === 'All' ? 'All OSI Layers' : l}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Cases Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <Cpu size={36} color="#818cf8" className="animate-spin" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Filtering case repository...</p>
        </div>
      ) : cases.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <AlertTriangle size={36} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
          <p style={{ fontSize: '1rem', fontWeight: 600 }}>No troubleshooting scenarios matched your filter criteria.</p>
          <button 
            onClick={() => { setSelectedCategory('All'); setSelectedSeverity('All'); setSelectedOsi('All'); setSearchQuery(''); }}
            className="btn btn-secondary btn-sm"
            style={{ marginTop: '12px' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1.25rem'
        }}>
          {cases.map((c) => (
            <div 
              key={c.case_id}
              className="glass-card"
              style={{
                padding: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                cursor: 'pointer'
              }}
              onClick={() => {
                setSelectedCase(c);
                setIsDetailModalOpen(true);
              }}
            >
              <div>
                {/* Header Pills */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700, color: '#818cf8' }}>
                    {c.case_id}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span className="badge badge-indigo" style={{ fontSize: '0.65rem' }}>{c.category}</span>
                    <span className={`badge ${getSeverityBadge(c.severity)}`} style={{ fontSize: '0.65rem' }}>{c.severity}</span>
                  </div>
                </div>

                {/* Title */}
                <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#ffffff', marginBottom: '8px', lineHeight: 1.4 }}>
                  {c.title}
                </h3>

                {/* Symptom Snippet */}
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                  {c.symptom}
                </p>
              </div>

              {/* Card Footer Actions */}
              <div style={{
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '0.85rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {c.osi_layer || 'Layer 3'}
                </span>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onLoadCaseIntoDiagnoser(c);
                    }}
                    className="btn btn-primary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }}
                  >
                    <Terminal size={12} />
                    <span>Troubleshoot</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Case Details Drawer / Modal */}
      {isDetailModalOpen && selectedCase && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
              <div>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                  <span className="badge badge-indigo">{selectedCase.case_id}</span>
                  <span className="badge badge-slate">{selectedCase.category}</span>
                  <span className={`badge ${getSeverityBadge(selectedCase.severity)}`}>{selectedCase.severity}</span>
                  <span className="badge badge-violet">{selectedCase.osi_layer}</span>
                </div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff' }}>
                  {selectedCase.title}
                </h2>
              </div>
              <button 
                onClick={() => setIsDetailModalOpen(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Reported Network Symptom
                </div>
                <div className="code-box" style={{ color: '#ffffff', background: 'rgba(15, 23, 42, 0.7)' }}>
                  {selectedCase.symptom}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Topology Description
                </div>
                <div className="code-box" style={{ color: '#c7d2fe', background: 'rgba(15, 23, 42, 0.7)' }}>
                  {selectedCase.topology_notes}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Cisco Show Command Outputs & Evidence
                </div>
                <div className="code-box" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {selectedCase.show_outputs}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#10b981', marginBottom: '4px' }}>
                  Expected Root Cause (Ground Truth)
                </div>
                <div className="code-box" style={{ color: '#86efac', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                  {selectedCase.expected_root_cause}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#f59e0b', marginBottom: '4px' }}>
                  Remediation Commands
                </div>
                <div className="code-box" style={{ color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                  {selectedCase.expected_fix}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                onClick={() => setIsDetailModalOpen(false)}
                className="btn btn-secondary"
              >
                Close
              </button>
              <button 
                onClick={() => {
                  setIsDetailModalOpen(false);
                  onLoadCaseIntoDiagnoser(selectedCase);
                }}
                className="btn btn-primary"
              >
                <Terminal size={16} />
                <span>Load into Troubleshooter</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
