const { getCases, getReviews, getResponsibleAiLogs } = require('../services/csvService');

// Compute dashboard statistics
async function getDashboardStats(req, res) {
  try {
    const cases = await getCases();
    const reviews = getReviews();
    const responsibleLogs = await getResponsibleAiLogs();

    // 1. Total Cases
    const totalCases = cases.length;

    // 2. Cases by Issue Type / Category
    const categoriesMap = {
      'VLAN': 0,
      'Default Gateway': 0,
      'DHCP': 0,
      'DNS': 0,
      'Routing': 0,
      'ACL': 0,
      'NAT': 0,
      'Wireless': 0
    };

    cases.forEach(c => {
      const cat = c.category || 'Other';
      if (categoriesMap[cat] !== undefined) {
        categoriesMap[cat]++;
      } else {
        categoriesMap[cat] = (categoriesMap[cat] || 0) + 1;
      }
    });

    // 3. Cases by Severity
    const severityMap = {
      'Low': 0,
      'Medium': 0,
      'High': 0,
      'Critical': 0
    };

    cases.forEach(c => {
      const sev = c.severity || 'Medium';
      severityMap[sev] = (severityMap[sev] || 0) + 1;
    });

    // 4. Cases by OSI Layer
    const osiMap = {
      'Layer 1': 0,
      'Layer 2': 0,
      'Layer 3': 0,
      'Layer 4': 0,
      'Layer 7': 0
    };

    cases.forEach(c => {
      const layer = c.osi_layer || '';
      if (layer.includes('1')) osiMap['Layer 1']++;
      else if (layer.includes('2')) osiMap['Layer 2']++;
      else if (layer.includes('3')) osiMap['Layer 3']++;
      else if (layer.includes('4')) osiMap['Layer 4']++;
      else if (layer.includes('7')) osiMap['Layer 7']++;
    });

    // 5. AI Agreement Metrics
    let acceptedCount = 0;
    let editedCount = 0;
    let rejectedCount = 0;

    reviews.forEach(r => {
      const dec = r.human_decision || r.decision;
      if (dec === 'Accepted') acceptedCount++;
      else if (dec === 'Edited') editedCount++;
      else if (dec === 'Rejected') rejectedCount++;
    });

    const totalReviews = reviews.length;
    const disagreementCount = editedCount + rejectedCount;
    const aiAgreementRate = totalReviews > 0
      ? Number(((acceptedCount / totalReviews) * 100).toFixed(1))
      : 0;

    res.json({
      success: true,
      stats: {
        total_cases: totalCases,
        categories: categoriesMap,
        severity: severityMap,
        osi_layers: osiMap,
        reviews_summary: {
          total_reviews: totalReviews,
          accepted: acceptedCount,
          edited: editedCount,
          rejected: rejectedCount,
          disagreement_count: disagreementCount,
          corrections_count: disagreementCount,
          ai_agreement_rate: aiAgreementRate
        },
        responsible_ai_count: responsibleLogs.length,
        recent_reviews: reviews.slice(0, 5)
      }
    });
  } catch (err) {
    console.error('Error generating dashboard stats:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  getDashboardStats
};
