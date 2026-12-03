import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewPage from './pages/OverviewPage';
import TroubleshootPage from './pages/TroubleshootPage';
import CaseLibraryPage from './pages/CaseLibraryPage';
import AiAnalysisPage from './pages/AiAnalysisPage';
import RuleValidationPage from './pages/RuleValidationPage';
import HumanReviewPage from './pages/HumanReviewPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ResponsibleAiPage from './pages/ResponsibleAiPage';
import DocumentationPage from './pages/DocumentationPage';
import SettingsPage from './pages/SettingsPage';
import { fetchStats, fetchCases } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [allCases, setAllCases] = useState([]);
  const [activeCase, setActiveCase] = useState(null);
  const [healthInfo, setHealthInfo] = useState({ status: 'online', mode: 'Deterministic + AI Engine' });

  // Initial Data Fetch
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // 1. Health check
      fetch('/api/health')
        .then(r => r.json())
        .then(d => setHealthInfo(d))
        .catch(() => setHealthInfo({ status: 'offline', mode: 'Offline Demo Mode' }));

      // 2. Fetch Stats
      const statsRes = await fetchStats();
      if (statsRes.success) {
        setStats(statsRes.stats);
      }

      // 3. Fetch Cases
      const casesRes = await fetchCases();
      if (casesRes.success) {
        setAllCases(casesRes.cases);
        if (casesRes.cases.length > 0 && !activeCase) {
          setActiveCase(casesRes.cases[0]);
        }
      }
    } catch (err) {
      console.error('Error initializing NetAegis AI data:', err);
    }
  };

  const handleLoadCaseIntoDiagnoser = (caseItem) => {
    const fullCase = allCases.find(c => c.case_id === caseItem.case_id) || caseItem;
    setActiveCase(fullCase);
    setActiveTab('troubleshoot');
  };

  const handleReviewRecorded = async (review) => {
    try {
      const statsRes = await fetchStats();
      if (statsRes.success) {
        setStats(statsRes.stats);
      }
    } catch (e) {
      console.warn('Failed to refresh stats after review:', e);
    }
  };

  const counts = {
    totalCases: allCases.length || 32,
    totalReviews: stats?.reviews_summary?.total || 6,
    responsibleAiCount: stats?.responsible_ai_count || 6
  };

  return (
    <div className="app-container">
      {/* Persistent Left Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        counts={counts}
      />

      {/* Main Content Area */}
      <div className="app-main">
        {/* Sticky Header Bar */}
        <Header 
          activeTab={activeTab} 
          onNavigate={setActiveTab}
          healthInfo={healthInfo}
        />

        {/* Dynamic Page Views */}
        <main style={{ flex: 1 }}>
          {activeTab === 'overview' && (
            <OverviewPage 
              stats={stats} 
              onNavigate={setActiveTab}
              onSelectCase={handleLoadCaseIntoDiagnoser}
            />
          )}

          {activeTab === 'troubleshoot' && (
            <TroubleshootPage 
              activeCase={activeCase} 
              allCases={allCases}
              onReviewRecorded={handleReviewRecorded}
            />
          )}

          {activeTab === 'cases' && (
            <CaseLibraryPage 
              onLoadCaseIntoDiagnoser={handleLoadCaseIntoDiagnoser} 
            />
          )}

          {activeTab === 'ai-analysis' && (
            <AiAnalysisPage 
              allCases={allCases}
              onLoadCaseIntoDiagnoser={handleLoadCaseIntoDiagnoser}
            />
          )}

          {activeTab === 'rule-validation' && (
            <RuleValidationPage />
          )}

          {activeTab === 'human-review' && (
            <HumanReviewPage 
              onSelectCase={handleLoadCaseIntoDiagnoser}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPage 
              stats={stats}
            />
          )}

          {activeTab === 'responsible-ai' && (
            <ResponsibleAiPage 
              onSelectCase={handleLoadCaseIntoDiagnoser}
            />
          )}

          {activeTab === 'documentation' && (
            <DocumentationPage />
          )}

          {activeTab === 'settings' && (
            <SettingsPage 
              healthInfo={healthInfo}
              stats={stats}
            />
          )}
        </main>

        {/* Global Footer */}
        <footer style={{
          background: 'rgba(5, 8, 17, 0.95)',
          borderTop: '1px solid var(--border-subtle)',
          padding: '1.25rem 2.5rem',
          fontSize: '0.78rem',
          color: 'var(--text-muted)'
        }}>
          <div style={{
            maxWidth: '1440px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <strong style={{ color: '#ffffff' }}>NetAegis AI</strong> &bull; Cisco Packet Tracer Autonomous Diagnostic & Verification Platform
            </div>
            <div>
              Deterministic Python Rule Checking &bull; Evidence-Backed Reasoning &bull; Strict Human Oversight
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
