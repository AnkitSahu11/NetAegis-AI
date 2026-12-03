import React, { useState } from 'react';
import { Terminal as TermIcon, Play, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { verifyCiscoFixCLI } from '../services/api';

export default function CliTerminal({ suggestedFix = [], caseId }) {
  const [commandInput, setCommandInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState([
    'Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.4(3)M2',
    'NetAegis AI Packet Tracer Simulation Console Initialized.',
    'Ready for Cisco IOS configuration commands or click "Apply Fix & Verify".'
  ]);
  const [isVerifying, setIsVerifying] = useState(false);

  const appendToTerminal = (lines) => {
    setTerminalHistory(prev => [...prev, ...(Array.isArray(lines) ? lines : [lines])]);
  };

  const handleApplySuggested = async () => {
    if (!suggestedFix || suggestedFix.length === 0) return;
    setIsVerifying(true);

    appendToTerminal(['', 'Router# configure terminal', 'Enter configuration commands, one per line. End with CNTL/Z.']);
    suggestedFix.forEach(cmd => {
      appendToTerminal(`Router(config)# ${cmd}`);
    });
    appendToTerminal(['Router(config)# end', 'Router#']);

    try {
      const res = await verifyCiscoFixCLI(caseId || 'CURRENT-CASE', suggestedFix);
      if (res.verification) {
        appendToTerminal(res.verification.split('\n').filter(Boolean));
      }
    } catch (err) {
      appendToTerminal(`% Error verifying fix in simulation: ${err.message}`);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleRunCustomCommand = async (e) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    const cmd = commandInput.trim();
    setCommandInput('');
    appendToTerminal(`Router# ${cmd}`);

    try {
      const res = await verifyCiscoFixCLI(caseId || 'CUSTOM-CASE', [cmd]);
      if (res.cli_echo) {
        appendToTerminal(res.cli_echo.split('\n').filter(Boolean));
      }
      if (res.verification) {
        appendToTerminal(res.verification.split('\n').filter(Boolean));
      }
    } catch (err) {
      appendToTerminal(`% Error executing command: ${err.message}`);
    }
  };

  const handleClear = () => {
    setTerminalHistory([
      'NetAegis AI Packet Tracer Simulation Console cleared.',
      'Ready for Cisco IOS configuration commands.'
    ]);
  };

  return (
    <div style={{
      background: 'var(--bg-terminal)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-card)'
    }}>
      {/* Terminal Titlebar */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        padding: '0.6rem 1rem',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', opacity: 0.8 }} />
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b', opacity: 0.8 }} />
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', opacity: 0.8 }} />
          </div>
          <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TermIcon size={13} color="#818cf8" />
            Cisco Packet Tracer IOS CLI Terminal (Console 0)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {suggestedFix && suggestedFix.length > 0 && (
            <button 
              onClick={handleApplySuggested}
              disabled={isVerifying}
              className="btn btn-emerald btn-sm"
              style={{ fontSize: '0.72rem', padding: '0.25rem 0.65rem' }}
            >
              <Play size={12} />
              <span>Apply Fix & Verify Ping</span>
            </button>
          )}
          <button 
            onClick={handleClear}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.72rem', padding: '0.25rem 0.65rem' }}
          >
            <RotateCcw size={12} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Terminal Output Body */}
      <div style={{
        padding: '1rem',
        maxHeight: '260px',
        overflowY: 'auto',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.78rem',
        lineHeight: 1.5,
        color: '#e2e8f0'
      }}>
        {terminalHistory.map((line, idx) => {
          const isPrompt = line.startsWith('Router') || line.startsWith('Switch') || line.startsWith('PC');
          const isSuccess = line.includes('Success rate is 100 percent') || line.includes('VERIFIED');
          const isError = line.startsWith('%') || line.includes('Error');

          return (
            <div 
              key={idx}
              style={{
                color: isSuccess ? '#34d399' : isError ? '#fb7185' : isPrompt ? '#818cf8' : '#94a3b8',
                marginBottom: '3px',
                wordBreak: 'break-all'
              }}
            >
              {line}
            </div>
          );
        })}
      </div>

      {/* Terminal Input Form */}
      <form 
        onSubmit={handleRunCustomCommand}
        style={{
          display: 'flex',
          alignItems: 'center',
          background: 'rgba(4, 7, 17, 0.9)',
          borderTop: '1px solid var(--border-subtle)',
          padding: '0.5rem 0.8rem'
        }}
      >
        <span style={{ color: '#818cf8', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', marginRight: '8px', fontWeight: 700 }}>
          Router#
        </span>
        <input 
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder="Enter Cisco IOS command (e.g. 'interface Gi0/0', 'no shutdown', 'ip route 0.0.0.0 0.0.0.0 203.0.113.1')..."
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f8fafc',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.82rem'
          }}
        />
        <button 
          type="submit" 
          className="btn btn-primary btn-sm"
          style={{ padding: '0.3rem 0.7rem' }}
        >
          <Send size={12} />
        </button>
      </form>
    </div>
  );
}
