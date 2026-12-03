# NetAegis AI – 5 to 10 Minute Official Demonstration Guide

This guide provides a comprehensive, step-by-step presentation script to demonstrate **NetAegis AI** in 5 to 10 minutes, satisfying all 13 official demonstration evaluation criteria.

---

## Demonstration Overview & Schedule (5–10 Minutes)

| Timeline | Stage | Key Actions |
| :--- | :--- | :--- |
| **0:00 - 1:00** | **Step 1: Open NetAegis AI** | Open the NetAegis AI web application at `http://localhost:5173` (or `http://localhost:5000`). Introduce NetAegis AI as an enterprise-grade Cisco network diagnostic and verification platform. |
| **1:00 - 2:00** | **Steps 2–5: Select & Inspect Case** | Navigate to `Case Library`. Select `CASE-001` (Logistics VLAN mismatch) or `CASE-005` (Gateway subnet boundary error). Highlight symptom, topology notes, and show-command outputs. |
| **2:00 - 3:30** | **Step 8: Run Rule Checker** | Execute the **Python Deterministic Rule Checker**. Show how deterministic mathematical checks run in under 2ms independently of the LLM with zero hallucination. |
| **3:30 - 5:00** | **Steps 6–7: Run AI Diagnosis** | Run AI diagnosis. Showcase the structured output: Root Cause, Calibrated Confidence, Quoted Evidence citations, OSI Layer, Next Discovery Command, and Cisco IOS Fix Steps. |
| **5:00 - 6:30** | **Steps 9–10: Human Review Workflow** | Open Human Review Modal. Demonstrate `Accepted`, `Edited`, and `Rejected` decisions. Show reviewer notes and explain why no diagnosis is committed without human approval. |
| **6:30 - 7:30** | **Step 11: Responsible AI Audit Log** | Open `Responsible AI`. Showcase documented real-world cases where human reviewers caught AI errors (premature layer escalation, implicit ACL ignore, inverted NAT roles). |
| **7:30 - 8:30** | **Step 12: Dashboard Statistics** | Navigate to `Overview`. Show 32 cases across 8 categories, severity distribution, and dynamically calculated AI-vs-human agreement rate. |
| **8:30 - 9:30** | **Step 13: Final Verification & CLI** | Open the Cisco CLI terminal simulator. Apply suggested configuration commands and demonstrate simulated ICMP ping verification (5/5 packets restored). |

---

## Detailed Step-by-Step Demonstration Script

### Step 1: Open NetAegis AI
- **Action**: Open your browser to `http://localhost:5173`.
- **Narration**: *"Welcome to NetAegis AI, an intelligent Cisco network diagnostics and verification platform for Packet Tracer labs and CCNA/CCNP environments. NetAegis AI uniquely pairs deterministic Python rule validation with structured generative AI reasoning and strict human-in-the-loop oversight."*

---

### Step 2: Select a Broken Troubleshooting Case
- **Action**: Click the **Case Library** tab in the sidebar.
- **Narration**: *"Our case repository contains 32 realistic Cisco Packet Tracer lab cases across all 8 required networking domains: VLAN, Default Gateway, DHCP, DNS, Routing, ACL, NAT, and Wireless. Let's select CASE-001: Access Switchport Assigned to Default VLAN 1."*
- **Action**: Click on **CASE-001** and then click **Troubleshoot**.

---

### Step 3: Show Reported Symptom
- **Action**: Point to the **Observed Symptom** card on the Troubleshooter Workbench.
- **Narration**: *"Notice the user-facing problem statement: 'Workstation WS-101 in Logistics cannot reach the internal Logistics Database Server (192.168.20.100). Ping returns Destination Host Unreachable.' Direct ping fails."*

---

### Step 4: Show Topology Note
- **Action**: Point to the **Topology & Port Notes** input or switch to the **Topology View** tab.
- **Narration**: *"The topology details indicate: WS-101 is connected to Switch-SW1 port FastEthernet0/5. Database server is on FastEthernet0/11 (VLAN 20). Gateway Core-R1 is connected on Trunk Gi0/1."*

---

### Step 5: Show Command Output / Evidence
- **Action**: Scroll to the **Network Evidence (Cisco Show Outputs)** box.
- **Narration**: *"Here is the ground truth evidence captured from Cisco IOS: 'show vlan brief' shows VLAN 1 (default) active on Fa0/5, while VLAN 20 (Logistics) is on Fa0/11 and Fa0/12. 'show ip interface brief' confirms port Fa0/5 is operationally up/up."*

---

### Step 6: Run AI Diagnosis
- **Action**: Click the **AI Reasoning** (or **Run Full Pipeline**) button.
- **Narration**: *"NetAegis AI analyzes the symptom, topology, and show outputs using our RFC-8259 structured diagnostic prompt system."*

---

### Step 7: Explain the AI Output
- **Action**: Walk through the AI Diagnosis Card:
  1. **Root Cause**: *"Switchport FastEthernet0/5 connecting WS-101 is assigned to default VLAN 1 instead of Logistics VLAN 20."*
  2. **Confidence Score**: *"High Confidence — calibrated by direct show-command confirmation."*
  3. **Quoted Evidence**: *"Points directly to '1 default active Fa0/1, Fa0/2, Fa0/5' and '20 Logistics active Fa0/11'."*
  4. **OSI Layer**: *"Layer 2 (Data Link Layer)."*
  5. **Next Discovery Command**: *"`Switch-SW1# show interfaces FastEthernet0/5 switchport`"*
  6. **Fix Steps**: *"`interface FastEthernet0/5`, `switchport mode access`, `switchport access vlan 20`."*

---

### Step 8: Run Deterministic Rule Checker
- **Action**: Click **Python Checks** button.
- **Narration**: *"Notice that our deterministic Python rule checker ran in 1.45 milliseconds. It evaluates mathematical IP parsing, subnet containment, gateway reachability, interface up/down states, VLAN consistency, and routing tables with zero hallucination."*

---

### Step 9: Open Human Review Modal
- **Action**: Click the **Human Review** button on the AI card.
- **Narration**: *"In NetAegis AI, no recommendation is applied without certified engineer oversight. The reviewer can choose Accepted, Edited, or Rejected."*

---

### Step 10: Submit Review & Recalculate
- **Action**: Select **Accepted** (or demonstrate **Edited** / **Rejected**), enter Reviewer Name: *"Senior NetOps Engineer"*, and click **Submit Review**.
- **Narration**: *"The review is instantly saved to backend storage, and dashboard telemetry recalculates dynamically."*

---

### Step 11: Responsible AI Audit Log
- **Action**: Click the **Responsible AI** tab in the sidebar.
- **Narration**: *"Here we document 6 real-world cases where human reviewers caught AI model errors: premature Layer 3 routing escalation when a sub-interface was down (CASE-008), missing implicit ACL deny rules (CASE-021), and inverted NAT roles (CASE-025)."*

---

### Step 12: View Analytics & Dashboard
- **Action**: Click the **Overview** tab.
- **Narration**: *"The dashboard aggregates live metrics: 32 total cases across 8 domains, dynamic AI-vs-human agreement rate, severity breakdown, and live review activity feed."*

---

### Step 13: Final Verification & CLI Terminal
- **Action**: Return to the **Troubleshoot** page and switch to the **Cisco CLI Simulator** tab.
- **Action**: Click **Apply Fix & Verify Ping**.
- **Narration**: *"The terminal simulates the Cisco IOS configuration commands and executes ICMP ping verification. We see: 'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms'. The network is fully restored."*
