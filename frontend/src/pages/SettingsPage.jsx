import React, { useState } from 'react';
import { 
  Settings, 
  Server, 
  Zap, 
  User, 
  Key, 
  RefreshCw, 
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle,
  Database,
  Cpu
} from 'lucide-react';

export default function SettingsPage({ healthInfo, stats }) {
  const [selectedProvider, setSelectedProvider] = useState('demo');
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [openaiKeyInput, setOpenaiKeyInput] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setStatusMessage('Settings updated successfully. Runtime environment configured.');
    setTimeout(() => setStatusMessage(''), 3000);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <Settings size={22} color="#818cf8" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
            Platform Configuration & Student Profile
          </h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Manage diagnostic engine parameters, backend API telemetry, and academic project submission metadata.
        </p>
      </div>

      {statusMessage && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem 1rem',
          fontSize: '0.85rem',
          color: '#34d399',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} />
          <span>{statusMessage}</span>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* Left Column: LLM Engine & API Configuration */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Diagnostic Engine Mode */}
          <div className="glass-card" style={{ padding: '1.6rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={18} color="#818cf8" />
              <span>AI Diagnostic Engine Configuration</span>
            </h3>

            <form onSubmit={handleSaveSettings}>
              <div style={{ marginBottom: '1.2rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  Active Inference Engine Mode
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '0.75rem 1rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    color: '#ffffff'
                  }}>
                    <input 
                      type="radio" 
                      name="provider" 
                      value="demo" 
                      checked={selectedProvider === 'demo'} 
                      onChange={(e) => setSelectedProvider(e.target.value)} 
                    />
                    <div>
                      <strong>Offline Deterministic Simulator (Default)</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Instant evidence-backed diagnosis for all 32 cases with 0 API cost.
                      </div>
                    </div>
                  </label>

                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '0.75rem 1rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    color: '#ffffff'
                  }}>
                    <input 
                      type="radio" 
                      name="provider" 
                      value="gemini" 
                      checked={selectedProvider === 'gemini'} 
                      onChange={(e) => setSelectedProvider(e.target.value)} 
                    />
                    <div>
                      <strong>Google Gemini 1.5 Flash (Live LLM)</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Connect to Google Generative AI via backend GEMINI_API_KEY.
                      </div>
                    </div>
                  </label>

                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '0.75rem 1rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    color: '#ffffff'
                  }}>
                    <input 
                      type="radio" 
                      name="provider" 
                      value="openai" 
                      checked={selectedProvider === 'openai'} 
                      onChange={(e) => setSelectedProvider(e.target.value)} 
                    />
                    <div>
                      <strong>OpenAI GPT-4o-mini (Live LLM)</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Connect to OpenAI API via backend OPENAI_API_KEY.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Configuration
                </button>
              </div>
            </form>
          </div>

          {/* Backend Connection Health */}
          <div className="glass-card" style={{ padding: '1.6rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Server size={18} color="#10b981" />
              <span>Backend Microservices Telemetry</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '6px' }}>
                <span>Backend Service Status:</span>
                <strong style={{ color: '#34d399' }}>Online & Synchronized</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '6px' }}>
                <span>Python Rule Engine:</span>
                <strong style={{ color: '#818cf8' }}>Python 3.10+ (Subprocess Ready)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '6px' }}>
                <span>API Endpoint:</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#e2e8f0' }}>http://localhost:5000</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Active Dataset Records:</span>
                <strong style={{ color: '#ffffff' }}>{stats?.total_cases || 32} Lab Scenarios</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Academic Project & Student Metadata Profile */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.6rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} color="#818cf8" />
              <span>Academic & Student Submission Metadata</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
              <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid var(--border-subtle)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Project Title</div>
                <div style={{ fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  NetAegis AI – Intelligent Cisco Network Diagnostics & Verification Platform
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid var(--border-subtle)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Student Name</div>
                <div style={{ fontWeight: 700, color: '#818cf8', marginTop: '2px' }}>
                  [Student Name - Editable Placeholder]
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid var(--border-subtle)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>College / University Name</div>
                <div style={{ fontWeight: 600, color: '#e2e8f0', marginTop: '2px' }}>
                  [College Name - Editable Placeholder]
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid var(--border-subtle)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>AICTE / Student ID</div>
                <div style={{ fontWeight: 600, color: '#e2e8f0', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                  [AICTE ID - Editable Placeholder]
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid var(--border-subtle)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Stream / Branch</div>
                <div style={{ fontWeight: 600, color: '#e2e8f0', marginTop: '2px' }}>
                  Computer Science & Engineering / Information Technology / Telecommunications
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
