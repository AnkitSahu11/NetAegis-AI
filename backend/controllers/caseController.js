const { getCases } = require('../services/csvService');

// Get all cases with optional filtering
async function getAllCases(req, res) {
  try {
    const { category, severity, osi_layer, search } = req.query;
    let cases = await getCases();

    if (category && category !== 'All') {
      cases = cases.filter(c => (c.category || '').toLowerCase() === category.toLowerCase());
    }

    if (severity && severity !== 'All') {
      cases = cases.filter(c => (c.severity || '').toLowerCase() === severity.toLowerCase());
    }

    if (osi_layer && osi_layer !== 'All') {
      cases = cases.filter(c => (c.osi_layer || '').toLowerCase().includes(osi_layer.toLowerCase()));
    }

    if (search) {
      const q = search.toLowerCase();
      cases = cases.filter(c =>
        (c.title || '').toLowerCase().includes(q) ||
        (c.symptom || '').toLowerCase().includes(q) ||
        (c.case_id || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: cases.length,
      cases
    });
  } catch (err) {
    console.error('Error fetching cases:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

// Get single case by ID
async function getCaseById(req, res) {
  try {
    const { id } = req.params;
    const cases = await getCases();
    const found = cases.find(c => c.case_id.toLowerCase() === id.toLowerCase());

    if (!found) {
      return res.status(404).json({ success: false, error: `Case ${id} not found` });
    }

    res.json({ success: true, case: found });
  } catch (err) {
    console.error('Error fetching case by ID:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  getAllCases,
  getCaseById
};
