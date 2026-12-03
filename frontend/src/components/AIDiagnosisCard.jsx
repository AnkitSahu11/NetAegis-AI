import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  CheckCircle, 
  HelpCircle, 
  ArrowRight, 
  Copy, 
  Check, 
  Wrench, 
  UserCheck, 
  Layers, 
  Tag, 
  AlertCircle 
} from 'lucide-react';

export default function AIDiagnosisCard({ diagnosis, onOpenReview, isRunning }) {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedFixIndex, setCopiedFixIndex] = useState(null);

  if (isRunning) {
    return (
      <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '2.5rem 0' }}>
          <Sparkles size={36} color="#818cf8" className="animate-spin" />
          <h4 style={{ fontSize: '1rem', color: '#818cf8', fontWeight: 700 }}>NetAegis AI Reasoning Engine Active...</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Evaluating show command outputs, deterministic rule findings, and network topology.
          </p>
        </div>
      </div>
    );
  }

  if (!diagnosis) {
    return (
      <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ padding: '2rem 0', color: 'var(--text-muted)' }}>
          <Bot size={40} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
          <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>No AI diagnosis generated yet.</p>
          <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>Click "Run AI Diagnosis" to analyze the current scenario.</p>
        </div>
      </div>
    );
  }

  const confidenceBadge = 
    diagnosis.confidence === 'High' ? 'badge-emerald' :
    diagnosis.confidence === 'Medium' ? 'badge-amber' : 'badge-rose';

  const copyNextCommand = () => {
    if (diagnosis.next_command) {
      navigator.clipboard.writeText(diagnosis.next_command);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    }
  };

  const copyFixStep = (step, idx) => {
    navigator.clipboard.writeText(step);
    setCopiedFixIndex(idx);
    setTimeout(() => setCopiedFixIndex(null), 2000);
  };

  return (
    <div className="glass-card" style={{ padding: '1.5rem', border: '1px solid rgba(99, 102, 241, 0.4)' }}>
      {/* Card Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)'
          }}>
            <Sparkles size={20} color="#ffffff" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
              AI Diagnostic Assessment
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {diagnosis.engine || 'NetAegis AI Diagnostic Engine'}
            </span>
          </div>
        </div>

        {/* Confidence & OSI Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {diagnosis.osi_layer && (
            <span className="badge badge-indigo">
              <Layers size={11} />
              {diagnosis.osi_layer}
            </span>
          )}
          <span className={`badge ${confidenceBadge}`}>
            <CheckCircle size={11} />
            {diagnosis.confidence || 'Medium'} Confidence
          </span>
        </div>
      </div>

      {/* Root Cause Block */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.9)',
        border: '1px solid var(--border-medium)',
        borderRadius: 'var(--radius-md)',
        padding: '1.1rem',
        marginBottom: '1.2rem'
      }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#818cf8', letterSpacing: '0.05em', marginBottom: '6px' }}>
          Identified Root Cause
        </div>
        <p style={{ fontSize: '0.95rem', fontWeight: 600, color: '#ffffff', lineHeight: 1.45 }}>
          {diagnosis.root_cause}
        </p>
      </div>

      {/* Quoted Evidence Checklist */}
      {diagnosis.evidence && diagnosis.evidence.length > 0 && (
        <div style={{ marginBottom: '1.2rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle size={13} color="#10b981" />
            <span>Diagnostic Evidence Quoted</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {diagnosis.evidence.map((ev, idx) => (
              <div 
                key={idx} 
                style={{
                  background: 'rgba(4, 7, 17, 0.6)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.6rem 0.8rem',
                  fontSize: '0.8rem',
                  color: '#e2e8f0',
                  fontFamily: 'var(--font-mono)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}
              >
                <span style={{ color: '#10b981', fontWeight: 700 }}>•</span>
                <span>{ev}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Next Discovery Command */}
      {diagnosis.next_command && (
        <div style={{ marginBottom: '1.2rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '6px' }}>
            Recommended Discovery Command
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-terminal)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.6rem 0.9rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.82rem',
            color: '#818cf8'
          }}>
            <span>{diagnosis.next_command}</span>
            <button 
              onClick={copyNextCommand}
              className="btn btn-ghost btn-sm" 
              title="Copy Command"
            >
              {copiedCmd ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            </button>
          </div>
        </div>
      )}

      {/* Suggested Fix Steps */}
      {diagnosis.fix_steps && diagnosis.fix_steps.length > 0 && (
        <div style={{ marginBottom: '1.4rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Wrench size={13} color="#f59e0b" />
            <span>Prescribed Remediation Steps</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {diagnosis.fix_steps.map((step, idx) => (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(15, 23, 42, 0.7)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.55rem 0.85rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  color: '#e2e8f0'
                }}
              >
                <span>{step}</span>
                <button 
                  onClick={() => copyFixStep(step, idx)}
                  className="btn btn-ghost btn-sm"
                  title="Copy Fix Command"
                >
                  {copiedFixIndex === idx ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Human Review Action Button */}
      {onOpenReview && (
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            onClick={onOpenReview}
            className="btn btn-emerald"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <UserCheck size={16} />
            <span>Commit to Human Review Board</span>
          </button>
        </div>
      )}
    </div>
  );
}
