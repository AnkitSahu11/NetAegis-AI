require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { getAllCases, getCaseById } = require('./controllers/caseController');
const { runChecker } = require('./controllers/checkerController');
const { runDiagnosis } = require('./controllers/diagnoseController');
const { getAllReviews, submitReview, getResponsibleAiData } = require('./controllers/reviewController');
const { getDashboardStats } = require('./controllers/statsController');
const { verifyCiscoFix } = require('./services/fixVerifier');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request Logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'NetAegis AI Backend',
    mode: process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY ? 'Live LLM Active' : 'Offline / Deterministic Simulation Mode',
    timestamp: new Date().toISOString()
  });
});

// Cases
app.get('/api/cases', getAllCases);
app.get('/api/cases/:id', getCaseById);

// Deterministic Python Rule Checker
app.post('/api/checker/run', runChecker);

// AI Diagnosis (Integrated Pipeline)
app.post('/api/diagnose', runDiagnosis);

// Human Reviews
app.get('/api/reviews', getAllReviews);
app.post('/api/reviews', submitReview);

// Responsible AI Log
app.get('/api/responsible-ai', getResponsibleAiData);

// Stats & Metrics
app.get('/api/stats', getDashboardStats);

// Cisco Fix Verification Simulator
app.post('/api/verify-fix', (req, res) => {
  const { case_id, commands } = req.body;
  const result = verifyCiscoFix(case_id, commands);
  res.json(result);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` NetAegis AI Backend Server running on port ${PORT}`);
  console.log(` Environment Mode: ${process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY ? 'LIVE LLM' : 'MOCK / DEMO'}`);
  console.log(` API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});
