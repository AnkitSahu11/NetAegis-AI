import React, { useState } from 'react';
import { X, CheckCircle2, Edit3, XCircle, ShieldCheck, Send, UserCheck, AlertTriangle } from 'lucide-react';
import { submitHumanReview } from '../services/api';

export default function HumanReviewModal({ isOpen, onClose, caseData, diagnosis, onReviewSubmitted }) {
  if (!isOpen) return null;

  const [decision, setDecision] = useState('Accepted'); // Accepted, Edited, Rejected
  const [humanCorrection, setHumanCorrection] = useState('');
  const [reason, setReason] = useState('');
  const [finalResolution, setFinalResolution] = useState('');
  const [reviewer, setReviewer] = useState('Senior Network Engineer (CCNP)');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (decision === 'Edited' && !humanCorrection.trim() && !reason.trim()) {
      setErrorMessage('Please provide the corrected diagnosis and reasoning for the edit.');
      return;
    }

    if (decision === 'Rejected' && !reason.trim()) {
      setErrorMessage('Please provide the technical reason why the AI diagnosis was rejected.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        case_id: caseData?.case_id || 'CUSTOM-CASE',
        decision,
        human_decision: decision,
        ai_root_cause: diagnosis?.root_cause || '',
        ai_diagnosis: diagnosis?.root_cause || '',
        ai_confidence: diagnosis?.confidence || 'Medium',
        ai_evidence: Array.isArray(diagnosis?.evidence) ? diagnosis.evidence : [],
        next_command: diagnosis?.next_command || '',
        suggested_fix: diagnosis?.fix_steps || [],
        human_correction: humanCorrection,
        corrected_diagnosis: humanCorrection,
        reason: reason,
        reason_for_correction: reason,
        reviewer_notes: reason,
        final_resolution: finalResolution || (
          decision === 'Accepted' ? 'Verified in lab with 100% ICMP reachability' :
          decision === 'Edited' ? 'Corrected configuration applied and verified in Packet Tracer' :
          'Rejected erroneous diagnosis; lab restored via manual verification'
        ),
        reviewer: reviewer.trim() || 'Certified Network Engineer'
      };

      const res = await submitHumanReview(payload);
      if (res.success) {
        if (onReviewSubmitted) onReviewSubmitted(res.review);
        onClose();
      } else {
        setErrorMessage(res.error || 'Failed to submit human review');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error submitting human review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ padding: '2rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 12px rgba(16, 185, 129, 0.4)'
            }}>
              <UserCheck size={20} color="#ffffff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff' }}>
                Human Review & Validation Form
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Case {caseData?.case_id || 'N/A'}: {caseData?.title || 'Custom Analysis'}
              </span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="btn btn-ghost btn-sm"
            style={{ padding: '0.3rem' }}
          >
            <X size={20} />
          </button>
        </div>

        {errorMessage && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            color: '#fb7185',
            fontSize: '0.85rem',
            marginBottom: '1.2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertTriangle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Original AI Assessment Box */}
          <div style={{
            background: 'rgba(4, 7, 17, 0.7)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#818cf8', letterSpacing: '0.05em', marginBottom: '4px' }}>
              Original AI Diagnosis Evaluated
            </div>
            <p style={{ fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 500 }}>
              {diagnosis?.root_cause || 'No diagnosis recorded'}
            </p>
          </div>

          {/* Decision Selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '8px' }}>
              Engineer Decision
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {/* Accepted */}
              <button
                type="button"
                onClick={() => setDecision('Accepted')}
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid',
                  borderColor: decision === 'Accepted' ? '#10b981' : 'var(--border-subtle)',
                  background: decision === 'Accepted' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(15, 23, 42, 0.6)',
                  color: decision === 'Accepted' ? '#34d399' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <CheckCircle2 size={20} color={decision === 'Accepted' ? '#34d399' : 'currentColor'} />
                <span>Accepted</span>
              </button>

              {/* Edited */}
              <button
                type="button"
                onClick={() => setDecision('Edited')}
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid',
                  borderColor: decision === 'Edited' ? '#f59e0b' : 'var(--border-subtle)',
                  background: decision === 'Edited' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(15, 23, 42, 0.6)',
                  color: decision === 'Edited' ? '#fbbf24' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <Edit3 size={20} color={decision === 'Edited' ? '#fbbf24' : 'currentColor'} />
                <span>Edited</span>
              </button>

              {/* Rejected */}
              <button
                type="button"
                onClick={() => setDecision('Rejected')}
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid',
                  borderColor: decision === 'Rejected' ? '#f43f5e' : 'var(--border-subtle)',
                  background: decision === 'Rejected' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(15, 23, 42, 0.6)',
                  color: decision === 'Rejected' ? '#fb7185' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <XCircle size={20} color={decision === 'Rejected' ? '#fb7185' : 'currentColor'} />
                <span>Rejected</span>
              </button>
            </div>
          </div>

          {/* Conditional Correction Form for Edited/Rejected */}
          {(decision === 'Edited' || decision === 'Rejected') && (
            <>
              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '6px' }}>
                  Corrected Technical Diagnosis *
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={humanCorrection}
                  onChange={(e) => setHumanCorrection(e.target.value)}
                  placeholder="State the exact technical root cause confirmed by engineer..."
                  required={decision === 'Edited'}
                />
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '6px' }}>
                  Reason for Correction / Rejection *
                </label>
                <textarea
                  className="form-input form-textarea"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why the AI was mistaken (e.g. premature layer escalation, ignored implicit deny, missed switchport trunk mode)..."
                  required
                />
              </div>
            </>
          )}

          {/* Reviewer Notes / Final Resolution */}
          <div style={{ marginBottom: '1.2rem' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '6px' }}>
              Final Lab Resolution Note
            </label>
            <input
              type="text"
              className="form-input"
              value={finalResolution}
              onChange={(e) => setFinalResolution(e.target.value)}
              placeholder="e.g. Switchport Fa0/5 reconfigured to VLAN 20; ping verified 5/5 packets"
            />
          </div>

          {/* Reviewer Name */}
          <div style={{ marginBottom: '1.8rem' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '6px' }}>
              Reviewing Certified Engineer
            </label>
            <input
              type="text"
              className="form-input"
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              placeholder="Engineer name or role"
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              <Send size={15} />
              <span>{isSubmitting ? 'Recording Review...' : 'Submit Human Validation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
