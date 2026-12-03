const { diagnoseIssue, diagnoseCase } = require('../services/aiEngine');
const { runRuleChecker } = require('../services/pythonRunner');

// Run AI diagnosis
async function runDiagnosis(req, res) {
  try {
    const payload = req.body;
    if (!payload) {
      return res.status(400).json({ success: false, error: 'Payload is required' });
    }

    // First run Python deterministic rule checker if findings not already provided
    let ruleFindings = payload.ruleFindings || payload.rule_findings;
    if (!ruleFindings) {
      try {
        ruleFindings = await runRuleChecker(payload);
      } catch (e) {
        console.warn('Rule checker pre-run warning:', e.message);
      }
    }

    // Run AI diagnosis
    const aiDiagFn = diagnoseIssue || diagnoseCase;
    const aiDiagnosis = await aiDiagFn(payload, ruleFindings);

    res.json({
      success: true,
      rule_findings: ruleFindings,
      diagnosis: aiDiagnosis,
      ai_diagnosis: aiDiagnosis
    });
  } catch (err) {
    console.error('Error in diagnosis pipeline:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  runDiagnosis
};
