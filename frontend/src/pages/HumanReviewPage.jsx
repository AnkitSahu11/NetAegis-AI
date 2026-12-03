import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  CheckCircle2, 
  Edit3, 
  XCircle, 
  ShieldCheck, 
  Clock, 
  Search,
  Filter,
  User,
  ArrowRight,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { fetchReviews } from '../services/api';

export default function HumanReviewPage({ onSelectCase }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDecision, setFilterDecision] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const res = await fetchReviews();
      if (res.success) {
        setReviews(res.reviews);
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredReviews = reviews.filter(r => {
    const matchesDecision = filterDecision === 'All' || r.decision === filterDecision;
    const matchesSearch = !searchQuery || 
      (r.case_id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.ai_root_cause || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.human_correction || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.reviewer || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDecision && matchesSearch;
  });

  const acceptedCount = reviews.filter(r => r.decision === 'Accepted').length;
  const editedCount = reviews.filter(r => r.decision === 'Edited').length;
  const rejectedCount = reviews.filter(r => r.decision === 'Rejected').length;
  const totalCount = reviews.length;
  const agreementRate = totalCount > 0 ? ((acceptedCount / totalCount) * 100).toFixed(1) : 0;

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <UserCheck size={22} color="#f59e0b" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
            Human-in-the-Loop Review Board & Decision Matrix
          </h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Every AI diagnosis requires certified engineer validation (Accepted, Edited, or Rejected) before network changes are committed.
        </p>
      </div>

      {/* KPI Stats Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1.8rem'
      }}>
        {/* Total Reviews */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Reviews</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>{totalCount}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Committed to repository</span>
        </div>

        {/* AI Agreement Rate */}
        <div className="glass-card" style={{ padding: '1.25rem', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#818cf8' }}>AI Agreement Rate</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#818cf8', marginTop: '4px' }}>{agreementRate}%</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{acceptedCount} of {totalCount} Accepted</span>
        </div>

        {/* Accepted */}
        <div className="glass-card" style={{ padding: '1.25rem', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#34d399' }}>Accepted</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>{acceptedCount}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Zero AI hallucination</span>
        </div>

        {/* Edited */}
        <div className="glass-card" style={{ padding: '1.25rem', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#fbbf24' }}>Edited</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>{editedCount}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Refined by engineer</span>
        </div>

        {/* Rejected */}
        <div className="glass-card" style={{ padding: '1.25rem', border: '1px solid rgba(244, 63, 94, 0.3)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#fb7185' }}>Rejected</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fb7185', marginTop: '4px' }}>{rejectedCount}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Prevented silent outage</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        {/* Decision Filter Pills */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {['All', 'Accepted', 'Edited', 'Rejected'].map(dec => {
            const count = dec === 'All' ? totalCount : dec === 'Accepted' ? acceptedCount : dec === 'Edited' ? editedCount : rejectedCount;
            return (
              <button
                key={dec}
                onClick={() => setFilterDecision(dec)}
                className={`nav-tab-pill ${filterDecision === dec ? 'active' : ''}`}
              >
                <span>{dec}</span>
                <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '9999px', background: 'rgba(255, 255, 255, 0.1)' }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Box */}
        <div style={{ position: 'relative', minWidth: '280px' }}>
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input form-input-sm"
            style={{ paddingLeft: '32px' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reviews by case, correction, or reviewer..."
          />
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
          Loading review records...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <AlertTriangle size={36} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
          <p>No human reviews match the selected filter criteria.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          {filteredReviews.map((rev, idx) => {
            const isAccepted = rev.decision === 'Accepted';
            const isEdited = rev.decision === 'Edited';
            const isRejected = rev.decision === 'Rejected';
            const badgeClass = isAccepted ? 'badge-emerald' : isEdited ? 'badge-amber' : 'badge-rose';

            return (
              <div 
                key={rev.review_id || idx}
                className="glass-card"
                style={{
                  padding: '1.5rem',
                  border: isAccepted ? '1px solid rgba(16, 185, 129, 0.3)' : isEdited ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)'
                }}
              >
                {/* Header Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 800, color: '#818cf8' }}>
                      {rev.case_id}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Review ID: {rev.review_id || `REV-${idx + 100}`}
                    </span>
                    <span className={`badge ${badgeClass}`}>
                      {rev.decision}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <User size={13} color="#818cf8" />
                      {rev.reviewer || 'Certified Engineer'}
                    </span>
                    {rev.timestamp && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                        <Clock size={13} />
                        {new Date(rev.timestamp).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Side-by-Side Comparison Box */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '12px',
                  marginBottom: '1rem'
                }}>
                  {/* Left: Original AI Diagnosis */}
                  <div style={{
                    background: 'rgba(4, 7, 17, 0.7)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.9rem 1rem'
                  }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#818cf8', letterSpacing: '0.05em', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Sparkles size={12} />
                      <span>Original AI Assessment ({rev.ai_confidence || 'High'} Conf)</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.45 }}>
                      {rev.ai_root_cause || rev.ai_diagnosis || '—'}
                    </p>
                  </div>

                  {/* Right: Human Decision & Correction */}
                  <div style={{
                    background: isAccepted ? 'rgba(16, 185, 129, 0.06)' : isEdited ? 'rgba(245, 158, 11, 0.06)' : 'rgba(244, 63, 94, 0.06)',
                    border: '1px solid',
                    borderColor: isAccepted ? 'rgba(16, 185, 129, 0.25)' : isEdited ? 'rgba(245, 158, 11, 0.25)' : 'rgba(244, 63, 94, 0.25)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.9rem 1rem'
                  }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: isAccepted ? '#34d399' : isEdited ? '#fbbf24' : '#fb7185', letterSpacing: '0.05em', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <UserCheck size={12} />
                      <span>{isAccepted ? 'Certified Confirmation' : isEdited ? 'Human Corrected Diagnosis' : 'Rejection Reason'}</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#ffffff', fontWeight: 600, lineHeight: 1.45 }}>
                      {isAccepted 
                        ? (rev.reason || 'Accurate root cause and verified Cisco remediation commands.')
                        : (rev.human_correction || rev.corrected_diagnosis || rev.reason || '—')}
                    </p>
                  </div>
                </div>

                {/* Additional Details (Reasoning & Resolution) */}
                {(rev.reason_for_correction || rev.final_resolution) && (
                  <div style={{
                    background: 'rgba(15, 23, 42, 0.4)',
                    borderTop: '1px solid var(--border-subtle)',
                    padding: '0.75rem 1rem',
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}>
                    {rev.reason_for_correction && (
                      <div>
                        <strong style={{ color: '#fbbf24' }}>Why AI was adjusted: </strong>
                        <span>{rev.reason_for_correction}</span>
                      </div>
                    )}
                    {rev.final_resolution && (
                      <div>
                        <strong style={{ color: '#34d399' }}>Final Resolution: </strong>
                        <span>{rev.final_resolution}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
