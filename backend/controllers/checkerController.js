const { runRuleChecker } = require('../services/pythonRunner');

// Run deterministic rule checker
async function runChecker(req, res) {
  try {
    const payload = req.body;
    if (!payload || (typeof payload === 'object' && Object.keys(payload).length === 0)) {
      return res.status(400).json({ success: false, error: 'Empty payload provided' });
    }

    const results = await runRuleChecker(payload);
    res.json({
      success: true,
      data: results
    });
  } catch (err) {
    console.error('Error running Python rule checker:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  runChecker
};
