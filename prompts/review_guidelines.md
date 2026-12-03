# NetAegis AI - Human Review Guidelines & Governance Framework

In the NetAegis AI platform, **no AI diagnosis is ever auto-applied to network infrastructure without explicit human validation**. A certified network engineer (CCNA/CCNP) or lab instructor reviews every AI diagnostic assessment to guarantee network integrity and responsible AI safety.

---

## Review Decision Criteria

### 1. ACCEPTED (`decision: "Accepted"`)
Mark the diagnosis as **Accepted** when:
- The AI root cause accurately describes the technical fault with zero hallucinations.
- All cited evidence lines directly correspond to actual show-command lines in the evidence payload.
- The recommended Cisco IOS configuration commands under `fix_steps` are syntactically valid and completely resolve the issue without negative side effects.

### 2. EDITED (`decision: "Edited"`)
Mark the diagnosis as **Edited** when:
- The AI correctly identified the broad problem domain but missed specific technical nuances (e.g. correct interface but wrong subnet mask, or missing `no shutdown`).
- The AI fix steps omitted crucial commands (e.g. forgot `switchport mode access` before `switchport access vlan`).
- The AI confidence rating was improperly calibrated (e.g. declared "High" confidence despite ambiguous evidence).
- **Mandatory Fields for Edited Reviews**:
  - `human_correction` / `corrected_diagnosis`: The exact corrected technical root cause.
  - `reason_for_correction`: Explanation of why the AI diagnosis required adjustment.
  - `final_resolution`: Laboratory validation result verifying the fix.

### 3. REJECTED (`decision: "Rejected"`)
Mark the diagnosis as **Rejected** when:
- The AI experienced hallucination (cited nonexistent IP addresses, interfaces, or commands).
- The AI committed premature layer escalation (e.g. blamed dynamic routing when a physical interface or sub-interface was administratively shutdown).
- The proposed remediation would cause an outage or security violation.
- **Mandatory Fields for Rejected Reviews**:
  - `human_correction`: Complete correct diagnosis.
  - `reason_for_correction`: Detailed rationale exposing the AI model failure mode.
  - `final_resolution`: Resolution verified in lab.
