import React, { useState } from 'react';
import { 
  Sparkles, 
  Bot, 
  Cpu, 
  Code, 
  FileText, 
  Play, 
  CheckCircle2, 
  Layers, 
  ShieldCheck,
  Terminal,
  Zap,
  Copy,
  Check
} from 'lucide-react';
import AIDiagnosisCard from '../components/AIDiagnosisCard';
import { runAIDiagnosis } from '../services/api';

export default function AiAnalysisPage({ allCases = [], onLoadCaseIntoDiagnoser }) {
  const [selectedCaseId, setSelectedCaseId] = useState(allCases[0]?.case_id || 'CASE-001');
  const [customSymptom, setCustomSymptom] = useState(allCases[0]?.symptom || '');
  const [customShow, setCustomShow] = useState(allCases[0]?.show_outputs || '');
  const [diagnosis, setDiagnosis] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleSelectCase = (id) => {
    setSelectedCaseId(id);
    const found = allCases.find(c => c.case_id === id);
    if (found) {
      setCustomSymptom(found.symptom || '');
      setCustomShow(found.show_outputs || '');
      setDiagnosis(null);
    }
  };

  const handleRunInference = async () => {
    setIsRunning(true);
    try {
      const payload = {
        case_id: selectedCaseId,
        symptom: customSymptom,
        show_outputs: customShow
      };
      const res = await runAIDiagnosis(payload);
      if (res.success) {
        setDiagnosis(res.diagnosis);
      }
    } catch (e) {
      console.error('Inference error:', e);
    } finally {
      setIsRunning(false);
    }
  };

  const systemPromptPreview = `You are NetAegis AI, an expert Cisco Certified Network Associate & Professional (CCNA/CCNP) diagnostic assistant specialized in Packet Tracer lab environments.
- Enforce evidence-grounded root cause analysis.
- Quote actual show-command evidence lines.
- Classify target OSI Layer (Layer 1 - Layer 7).
- Calibrate confidence (High / Medium / Low).
- Prescribe syntactically valid Cisco IOS remediation fix steps.
- Return structured RFC-8259 JSON output.`;

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <Sparkles size={22} color="#818cf8" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
            AI Diagnostic Reasoning & Prompt Inspector
          </h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Inspect structured LLM reasoning prompts, confidence scoring models, and evidence extraction heuristics.
        </p>
      </div>

      {/* 2-Column Inspector Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(380px, 1fr) minmax(420px, 1.2fr)',
        gap: '1.5rem',
        alignItems: 'start'
      }}>
        {/* Left Column: Prompt Template & Payload Configuration */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Case Selector */}
          <div className="glass-card" style={{ padding: '1.4rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Select Demonstration Case
            </label>
            <select
              className="form-select"
              value={selectedCaseId}
              onChange={(e) => handleSelectCase(e.target.value)}
              style={{ marginBottom: '1rem' }}
            >
              {allCases.map(c => (
                <option key={c.case_id} value={c.case_id}>
                  {c.case_id}: {c.title} ({c.category})
                </option>
              ))}
            </select>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Symptom Prompt Input
              </label>
              <textarea
                className="form-input form-textarea"
                rows={2}
                value={customSymptom}
                onChange={(e) => setCustomSymptom(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Show Output Context Payload
              </label>
              <textarea
                className="form-input form-textarea"
                rows={6}
                value={customShow}
                onChange={(e) => setCustomShow(e.target.value)}
              />
            </div>

            <button
              onClick={handleRunInference}
              disabled={isRunning}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Sparkles size={16} />
              <span>{isRunning ? 'Analyzing with NetAegis AI...' : 'Execute AI Diagnostic Inference'}</span>
            </button>
          </div>

          {/* System Prompt Framework Inspector */}
          <div className="glass-card" style={{ padding: '1.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Code size={16} color="#818cf8" />
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  NetAegis AI System Prompt Directive
                </h4>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(systemPromptPreview);
                  setCopiedPrompt(true);
                  setTimeout(() => setCopiedPrompt(false), 2000);
                }}
                className="btn btn-ghost btn-sm"
              >
                {copiedPrompt ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              </button>
            </div>
            <div className="code-box" style={{ fontSize: '0.75rem', maxHeight: '180px', overflowY: 'auto' }}>
              {systemPromptPreview}
            </div>
          </div>
        </div>

        {/* Right Column: Structured AI Response Output */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <AIDiagnosisCard 
            diagnosis={diagnosis} 
            isRunning={isRunning} 
          />

          {diagnosis && (
            <div className="glass-card" style={{ padding: '1.4rem' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={15} color="#10b981" />
                <span>Raw RFC-8259 JSON Response Payload</span>
              </h4>
              <div className="code-box" style={{ maxHeight: '220px', overflowY: 'auto', color: '#38bdf8' }}>
                {JSON.stringify(diagnosis, null, 2)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
