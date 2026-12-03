const { getReviews, saveReview, getResponsibleAiLogs } = require('../services/csvService');

// Get all human reviews
async function getAllReviews(req, res) {
  try {
    const reviews = getReviews();
    res.json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (err) {
    console.error('Error fetching reviews:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

// Submit a new human review (Accepted, Edited, Rejected)
async function submitReview(req, res) {
  try {
    const {
      case_id,
      decision,
      human_decision,
      ai_root_cause,
      ai_diagnosis,
      ai_confidence,
      ai_evidence,
      human_correction,
      corrected_diagnosis,
      reason,
      reason_for_correction,
      reviewer_notes,
      final_resolution,
      reviewer,
      next_command,
      suggested_fix
    } = req.body;

    const finalDecision = human_decision || decision;

    if (!finalDecision || !['Accepted', 'Edited', 'Rejected'].includes(finalDecision)) {
      return res.status(400).json({
        success: false,
        error: "Decision must be one of: 'Accepted', 'Edited', or 'Rejected'"
      });
    }

    const finalCorrection = corrected_diagnosis || human_correction || '';
    const finalReason = reason_for_correction || reason || reviewer_notes || '';

    if (finalDecision === 'Edited' && !finalCorrection && !finalReason) {
      return res.status(400).json({
        success: false,
        error: "Edited decision requires a human_correction or reason."
      });
    }

    if (finalDecision === 'Rejected' && !finalReason) {
      return res.status(400).json({
        success: false,
        error: "Rejected decision requires a rejection reason."
      });
    }

    const saved = saveReview({
      case_id,
      decision: finalDecision,
      human_decision: finalDecision,
      ai_root_cause: ai_diagnosis || ai_root_cause || '',
      ai_diagnosis: ai_diagnosis || ai_root_cause || '',
      ai_confidence: ai_confidence || 'Medium',
      ai_evidence: Array.isArray(ai_evidence) ? ai_evidence : [],
      human_correction: finalCorrection,
      corrected_diagnosis: finalCorrection,
      reason: finalReason,
      reason_for_correction: finalReason,
      reviewer_notes: reviewer_notes || finalReason,
      final_resolution: final_resolution || (finalDecision === 'Accepted' ? 'Verified in lab' : finalDecision === 'Edited' ? 'Corrected fix applied and verified' : 'Rejected unsafe diagnosis and documented'),
      reviewer: reviewer || 'Certified Network Engineer',
      next_command: next_command || '',
      suggested_fix: suggested_fix || []
    });

    res.json({
      success: true,
      review: saved,
      message: `Diagnosis successfully marked as ${finalDecision}`
    });
  } catch (err) {
    console.error('Error saving review:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

// Get responsible AI audit logs
async function getResponsibleAiData(req, res) {
  try {
    const logs = await getResponsibleAiLogs();
    res.json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (err) {
    console.error('Error fetching responsible AI logs:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  getAllReviews,
  submitReview,
  getResponsibleAiData
};
