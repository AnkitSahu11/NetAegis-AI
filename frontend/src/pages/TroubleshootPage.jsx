import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Bot, 
  Cpu, 
  Play, 
  Sparkles, 
  RotateCcw, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  FileCode, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  GitCompare, 
  Network,
  Check,
  Search,
  Eye
} from 'lucide-react';
import RuleCheckerCard from '../components/RuleCheckerCard';
import AIDiagnosisCard from '../components/AIDiagnosisCard';
import TopologyViewer from '../components/TopologyViewer';
import OsiStackViewer from '../components/OsiStackViewer';
import ConfigDiffViewer from '../components/ConfigDiffViewer';
import CliTerminal from '../components/CliTerminal';
import HumanReviewModal from '../components/HumanReviewModal';
import { runDeterministicChecker, runAIDiagnosis } from '../services/api';

export default function TroubleshootPage({ activeCase, allCases = [], onReviewRecorded }) {
  // Form State
  const [selectedCaseId, setSelectedCaseId] = useState(activeCase?.case_id || (allCases[0]?.case_id || ''));
  const [symptom, setSymptom] = useState(activeCase?.symptom || '');
  const [topology, setTopology] = useState(activeCase?.topology_notes || '');
  const [showOutput, setShowOutput] = useState(activeCase?.show_outputs || '');

  // Diagnostics State
  const [ruleFindings, setRuleFindings] = useState(null);
  const [aiDiagnosis, setAiDiagnosis] = useState(null);
  const [isCheckerRunning, setIsCheckerRunning] = useState(false);
  const [isAiRunning, setIsAiRunning] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  
  // Right-Panel Tab State
  const [activeInspectorTab, setActiveInspectorTab] = useState('diagnostics'); // diagnostics, topology, osi, diff, cli

  // Sync activeCase if passed
  useEffect(() => {
    if (activeCase) {
      setSelectedCaseId(activeCase.case_id);
      setSymptom(activeCase.symptom);
      setTopology(activeCase.topology_notes);
      setShowOutput(activeCase.show_outputs);
      setRuleFindings(null);
      setAiDiagnosis(null);
    }
  }, [activeCase]);

  // Handle Preset Selection Change
  const handleCaseChange = (caseId) => {
    setSelectedCaseId(caseId);
    const found = allCases.find(c => c.case_id === caseId);
    if (found) {
      setSymptom(found.symptom || '');
      setTopology(found.topology_notes || '');
      setShowOutput(found.show_outputs || '');
      setRuleFindings(null);
      setAiDiagnosis(null);
      setStatusMessage(`Loaded case preset ${caseId}: ${found.title}`);
      setTimeout(() => setStatusMessage(''), 3000);
    }
  };

  // Run Rule Checker
  const handleRunChecker = async () => {
    setIsCheckerRunning(true);
    setStatusMessage('Running deterministic Python rule checks...');
    try {
      const payload = {
        case_id: selectedCaseId,
        symptom,
        topology_notes: topology,
        show_output: showOutput
      };
      const res = await runDeterministicChecker(payload);
      if (res.success) {
        setRuleFindings(res.data);
        setStatusMessage(`Rule Checker completed: ${res.data.overall_status}`);
      } else {
        setStatusMessage(`Rule Checker error: ${res.error}`);
      }
    } catch (err) {
      setStatusMessage(`Checker execution failed: ${err.message}`);
    } finally {
      setIsCheckerRunning(false);
    }
  };

  // Run AI Diagnosis
  const handleRunAI = async () => {
    setIsAiRunning(true);
    setStatusMessage('Querying NetAegis AI diagnostic reasoning engine...');
    try {
      const payload = {
        case_id: selectedCaseId,
        symptom,
        topology_notes: topology,
        show_outputs: showOutput
      };
      const res = await runAIDiagnosis(payload, ruleFindings);
      if (res.success) {
        setAiDiagnosis(res.diagnosis);
        setStatusMessage(`AI Diagnosis received (${res.diagnosis.confidence || 'Medium'} confidence)`);
      } else {
        setStatusMessage(`AI diagnosis error: ${res.error}`);
      }
    } catch (err) {
      setStatusMessage(`AI diagnosis failed: ${err.message}`);
    } finally {
      setIsAiRunning(false);
    }
  };

  // Run Full Pipeline
  const handleRunFullPipeline = async () => {
    setIsCheckerRunning(true);
    setIsAiRunning(true);
    setStatusMessage('Executing automated diagnostic pipeline (Deterministic -> AI Reasoning)...');

    try {
      const payload = {
        case_id: selectedCaseId,
        symptom,
        topology_notes: topology,
        show_output: showOutput,
        show_outputs: showOutput
      };
      
      const checkerRes = await runDeterministicChecker(payload);
      let findings = null;
      if (checkerRes.success) {
        findings = checkerRes.data;
        setRuleFindings(findings);
      }

      setIsCheckerRunning(false);

      const aiRes = await runAIDiagnosis(payload, findings);
      if (aiRes.success) {
        setAiDiagnosis(aiRes.diagnosis);
        setStatusMessage('Diagnostic pipeline finished successfully.');
      } else {
        setStatusMessage(`AI Diagnosis failed: ${aiRes.error}`);
      }
    } catch (err) {
      setStatusMessage(`Pipeline failed: ${err.message}`);
    } finally {
      setIsCheckerRunning(false);
      setIsAiRunning(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setSymptom('');
    setTopology('');
    setShowOutput('');
    setRuleFindings(null);
    setAiDiagnosis(null);
    setSelectedCaseId('');
    setStatusMessage('Troubleshooter reset to blank state.');
    setTimeout(() => setStatusMessage(''), 2500);
  };

  const currentCaseObj = allCases.find(c => c.case_id === selectedCaseId) || {
    case_id: selectedCaseId || 'CUSTOM',
    title: 'Custom Diagnostic Case',
    category: 'General',
    severity: 'Medium',
    osi_layer: 'Layer 3'
  };

  return (
    <div className="page-container">
      {/* Action Bar / Status Ticker */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Preset Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Preset Case:
          </label>
          <select
            className="form-select"
            value={selectedCaseId}
            onChange={(e) => handleCaseChange(e.target.value)}
            style={{ minWidth: '320px', fontSize: '0.85rem' }}
          >
            <option value="">-- Choose a standard scenario ({allCases.length} available) --</option>
            {allCases.map(c => (
              <option key={c.case_id} value={c.case_id}>
                {c.case_id}: {c.title} ({c.category})
              </option>
            ))}
          </select>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button 
            onClick={handleRunFullPipeline}
            disabled={isCheckerRunning || isAiRunning}
            className="btn btn-primary"
          >
            <Zap size={16} />
            <span>{isCheckerRunning || isAiRunning ? 'Running Pipeline...' : 'Run Full Pipeline'}</span>
          </button>

          <button 
            onClick={handleRunChecker}
            disabled={isCheckerRunning || isAiRunning}
            className="btn btn-secondary"
          >
            <Cpu size={15} />
            <span>Python Checks</span>
          </button>

          <button 
            onClick={handleRunAI}
            disabled={isCheckerRunning || isAiRunning}
            className="btn btn-secondary"
          >
            <Sparkles size={15} />
            <span>AI Reasoning</span>
          </button>

          <button 
            onClick={handleReset}
            className="btn btn-ghost"
            title="Reset Form"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {statusMessage && (
        <div style={{
          background: 'rgba(99, 102, 241, 0.12)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.6rem 1rem',
          fontSize: '0.82rem',
          color: '#c7d2fe',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#818cf8' }} />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* 2-Column Responsive Workspace */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(400px, 1.1fr) minmax(460px, 1.3fr)',
        gap: '1.5rem',
        alignItems: 'start'
      }}>
        {/* Left Column: Problem Definition & Show Command Evidence */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Active Case Problem Card */}
          <div className="glass-card" style={{ padding: '1.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <span className="badge badge-indigo" style={{ marginBottom: '4px' }}>
                  {currentCaseObj.case_id}
                </span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff' }}>
                  {currentCaseObj.title || 'Custom Network Problem'}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <span className="badge badge-slate">{currentCaseObj.category || 'General'}</span>
                <span className={`badge ${currentCaseObj.severity === 'Critical' || currentCaseObj.severity === 'High' ? 'badge-rose' : 'badge-amber'}`}>
                  {currentCaseObj.severity || 'Medium'}
                </span>
              </div>
            </div>

            {/* Symptom Input */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '5px' }}>
                Observed Symptom *
              </label>
              <textarea 
                className="form-input form-textarea"
                rows={3}
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                placeholder="Describe the host or interface connectivity failure..."
              />
            </div>

            {/* Topology Notes */}
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '5px' }}>
                Topology & Port Notes
              </label>
              <input 
                type="text"
                className="form-input"
                value={topology}
                onChange={(e) => setTopology(e.target.value)}
                placeholder="e.g. WS-101 on Switch-SW1 Fa0/5. Gateway Core-R1 Gi0/0.20..."
              />
            </div>
          </div>

          {/* Cisco Show Command Outputs */}
          <div className="glass-card" style={{ padding: '1.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileCode size={16} color="#818cf8" />
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  Network Evidence (Cisco Show Outputs)
                </h4>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                show ip int brief, show vlan, show ip route...
              </span>
            </div>

            <textarea 
              className="form-input form-textarea"
              rows={12}
              value={showOutput}
              onChange={(e) => setShowOutput(e.target.value)}
              placeholder="Paste raw Cisco IOS show commands or host ipconfig outputs here..."
              style={{ background: 'var(--bg-terminal)', color: '#e2e8f0', fontSize: '0.78rem' }}
            />
          </div>
        </div>

        {/* Right Column: Multi-Tab Diagnostic Workbench */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Tab Pill Navigation */}
          <div className="glass-card" style={{ padding: '0.5rem', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveInspectorTab('diagnostics')}
              className={`nav-tab-pill ${activeInspectorTab === 'diagnostics' ? 'active' : ''}`}
            >
              <Sparkles size={14} />
              <span>Diagnostics & Rules</span>
            </button>
            <button
              onClick={() => setActiveInspectorTab('topology')}
              className={`nav-tab-pill ${activeInspectorTab === 'topology' ? 'active' : ''}`}
            >
              <Network size={14} />
              <span>Topology View</span>
            </button>
            <button
              onClick={() => setActiveInspectorTab('osi')}
              className={`nav-tab-pill ${activeInspectorTab === 'osi' ? 'active' : ''}`}
            >
              <Layers size={14} />
              <span>OSI Stack</span>
            </button>
            <button
              onClick={() => setActiveInspectorTab('diff')}
              className={`nav-tab-pill ${activeInspectorTab === 'diff' ? 'active' : ''}`}
            >
              <GitCompare size={14} />
              <span>Config Diff</span>
            </button>
            <button
              onClick={() => setActiveInspectorTab('cli')}
              className={`nav-tab-pill ${activeInspectorTab === 'cli' ? 'active' : ''}`}
            >
              <Terminal size={14} />
              <span>Cisco CLI Simulator</span>
            </button>
          </div>

          {/* Tab 1: Diagnostics (Rule Checker + AI Diagnosis) */}
          {activeInspectorTab === 'diagnostics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <RuleCheckerCard 
                findings={ruleFindings} 
                isRunning={isCheckerRunning} 
              />

              <AIDiagnosisCard 
                diagnosis={aiDiagnosis} 
                onOpenReview={() => setIsModalOpen(true)}
                isRunning={isAiRunning} 
              />
            </div>
          )}

          {/* Tab 2: Topology Viewer */}
          {activeInspectorTab === 'topology' && (
            <TopologyViewer 
              caseData={currentCaseObj} 
              ruleFindings={ruleFindings} 
              aiDiagnosis={aiDiagnosis} 
            />
          )}

          {/* Tab 3: OSI Stack Viewer */}
          {activeInspectorTab === 'osi' && (
            <OsiStackViewer 
              osiLayer={aiDiagnosis?.osi_layer || currentCaseObj.osi_layer || 'Layer 2'} 
              category={currentCaseObj.category} 
              aiDiagnosis={aiDiagnosis} 
            />
          )}

          {/* Tab 4: Config Diff Viewer */}
          {activeInspectorTab === 'diff' && (
            <ConfigDiffViewer 
              showOutput={showOutput} 
              fixSteps={aiDiagnosis?.fix_steps || []} 
              expectedFix={currentCaseObj.expected_fix} 
            />
          )}

          {/* Tab 5: Cisco CLI Simulator */}
          {activeInspectorTab === 'cli' && (
            <CliTerminal 
              suggestedFix={aiDiagnosis?.fix_steps || []} 
              caseId={selectedCaseId} 
            />
          )}
        </div>
      </div>

      {/* Human Review Modal */}
      <HumanReviewModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        caseData={currentCaseObj}
        diagnosis={aiDiagnosis}
        onReviewSubmitted={(rev) => {
          setStatusMessage(`Human review recorded for ${rev.case_id} (${rev.decision})`);
          if (onReviewRecorded) onReviewRecorded(rev);
          setTimeout(() => setStatusMessage(''), 3000);
        }}
      />
    </div>
  );
}
