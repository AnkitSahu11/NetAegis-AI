/**
 * NetAegis AI Frontend API Service Client
 */

const BASE_URL = '/api';

export async function fetchStats() {
  const res = await fetch(`${BASE_URL}/stats`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch dashboard stats`);
  return res.json();
}

export async function fetchCases(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') query.append('category', params.category);
  if (params.severity && params.severity !== 'All') query.append('severity', params.severity);
  if (params.osi_layer && params.osi_layer !== 'All') query.append('osi_layer', params.osi_layer);
  if (params.search) query.append('search', params.search);

  const res = await fetch(`${BASE_URL}/cases?${query.toString()}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch cases`);
  return res.json();
}

export async function fetchCaseById(caseId) {
  const res = await fetch(`${BASE_URL}/cases/${caseId}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch case ${caseId}`);
  return res.json();
}

export async function runDeterministicChecker(payload) {
  const res = await fetch(`${BASE_URL}/checker/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to run rule checker`);
  return res.json();
}

export async function runAIDiagnosis(payload, ruleFindings = null) {
  const res = await fetch(`${BASE_URL}/diagnose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, ruleFindings })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to run AI diagnosis`);
  return res.json();
}

export async function fetchReviews() {
  const res = await fetch(`${BASE_URL}/reviews`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch reviews`);
  return res.json();
}

export async function submitHumanReview(reviewData) {
  const res = await fetch(`${BASE_URL}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reviewData)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to submit human review`);
  return res.json();
}

export async function fetchResponsibleAiLogs() {
  const res = await fetch(`${BASE_URL}/responsible-ai`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch responsible AI logs`);
  return res.json();
}

export async function verifyCiscoFixCLI(caseId, commands) {
  const res = await fetch(`${BASE_URL}/verify-fix`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ case_id: caseId, commands })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to verify fix`);
  return res.json();
}
