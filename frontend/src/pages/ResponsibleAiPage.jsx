import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  Eye, 
  Cpu, 
  Sparkles,
  BookOpen,
  UserCheck
} from 'lucide-react';
import { fetchResponsibleAiLogs } from '../services/api';

export default function ResponsibleAiPage({ onSelectCase }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await fetchResponsibleAiLogs();
      if (res.success) {
        setLogs(res.logs);
      }
    } catch (err) {
      console.error('Failed to load responsible AI logs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <ShieldAlert size={24} color="#a855f7" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
            Responsible AI & Failure Mode Audit Center
          </h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          NetAegis AI prevents silent failures and network outages through active human verification. Below are documented cases where certified network engineers caught, corrected, and neutralized AI model misdiagnoses.
        </p>
      </div>

      {/* Governance Banner Card */}
      <div 
        className="glass-card" 
        style={{
          padding: '1.6rem',
          marginBottom: '2rem',
          background: 'linear-gradient(135deg, rgba(88, 28, 135, 0.2) 0%, rgba(15, 23, 42, 0.85) 100%)',
          border: '1px solid rgba(168, 85, 247, 0.35)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'rgba(168, 85, 247, 0.2)',
            border: '1px solid rgba(168, 85, 247, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#c084fc',
            flexShrink: 0
          }}>
            <UserCheck size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
              Why Human-in-the-Loop Oversight is Mandatory
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.6 }}>
              Large Language Models frequently suffer from <strong>premature layer escalation</strong> (e.g. diagnosing dynamic routing deadlocks when an interface is physically down), <strong>hallucinating subnet boundaries</strong>, or <strong>overlooking implicit ACL deny rules</strong>. By combining pure Python deterministic pre-checks with mandatory certified engineer approval, NetAegis AI eliminates silent catastrophic configuration wipes.
            </p>
          </div>
        </div>
      </div>

      {/* Documented Audit Cases List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff' }}>
            Documented AI Model Correction Records ({logs.length} Logged)
          </h3>
          <span className="badge badge-purple">
            Audit Archive
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
            Loading audit records...
          </div>
        ) : logs.length === 0 ? (
          <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No failure mode audit records found in responsible_ai_log.csv.
          </div>
        ) : (
          logs.map((log, idx) => (
            <div 
              key={idx}
              className="glass-card"
              style={{
                padding: '1.5rem',
                border: '1px solid rgba(244, 63, 94, 0.25)',
                background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.8) 0%, rgba(10, 15, 30, 0.9) 100%)'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', fontWeight: 800, color: '#fb7185' }}>
                    {log.case_id}
                  </span>
                  <span className="badge badge-amber">
                    {log.human_decision || 'Edited'}
                  </span>
                </div>

                {onSelectCase && (
                  <button
                    onClick={() => onSelectCase({ case_id: log.case_id })}
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#818cf8', fontSize: '0.75rem' }}
                  >
                    <span>Load Case in Troubleshooter</span>
                  </button>
                )}
              </div>

              {/* 2-Column Comparison Box */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '12px',
                marginBottom: '1rem'
              }}>
                {/* Left: What AI Claimed */}
                <div style={{
                  background: 'rgba(244, 63, 94, 0.08)',
                  border: '1px solid rgba(244, 63, 94, 0.25)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.9rem 1rem'
                }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#fb7185', letterSpacing: '0.05em', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <AlertTriangle size={13} />
                    <span>Erroneous AI Diagnosis</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#fecdd3', lineHeight: 1.45 }}>
                    {log.ai_diagnosis || log.ai_answer}
                  </p>
                </div>

                {/* Right: Certified Human Correction */}
                <div style={{
                  background: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.9rem 1rem'
                }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#34d399', letterSpacing: '0.05em', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <CheckCircle2 size={13} />
                    <span>Ground Truth Human Correction</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#a7f3d0', fontWeight: 600, lineHeight: 1.45 }}>
                    {log.corrected_diagnosis || log.human_correction}
                  </p>
                </div>
              </div>

              {/* Analysis & Evidence Section */}
              <div style={{
                background: 'rgba(4, 7, 17, 0.6)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.85rem 1rem',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div>
                  <strong style={{ color: '#fbbf24' }}>Why AI Failed: </strong>
                  <span>{log.reason_for_correction || log.why_ai_was_wrong}</span>
                </div>
                <div>
                  <strong style={{ color: '#818cf8' }}>Evidence that Exposed Error: </strong>
                  <span style={{ fontFamily: 'var(--font-mono)', color: '#e2e8f0' }}>{log.evidence || log.evidence_that_exposed_the_error}</span>
                </div>
                <div>
                  <strong style={{ color: '#34d399' }}>Final Verified Resolution: </strong>
                  <span>{log.final_resolution}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
