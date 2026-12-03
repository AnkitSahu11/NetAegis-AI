# NetAegis AI – Intelligent Cisco Network Diagnostics & Verification Platform

[![Status](https://img.shields.io/badge/Status-Complete-emerald)](#)
[![Python](https://img.shields.io/badge/Python-3.10%2B-blue)](#)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](#)
[![React](https://img.shields.io/badge/React-18%2B-indigo)](#)
[![License](https://img.shields.io/badge/License-MIT-purple)](#)

**NetAegis AI** is an enterprise-grade network diagnostics and verification platform purpose-built for Cisco Packet Tracer labs, CCNA/CCNP candidates, and Network Operations Centers (NOC). It combines pure Python deterministic rule checking with structured LLM diagnostic reasoning and mandatory human-in-the-loop oversight.

---

## 1. Key System Capabilities

- **32 Realistic Troubleshooting Scenarios (`dataset/cases.csv`)**: Covers all 8 core networking fault domains (VLAN, Default Gateway, DHCP, DNS, Routing, ACL, NAT, Wireless) with verified Cisco IOS show outputs (4 cases per domain).
- **Deterministic Python Rule Checker (`rule_checker/`)**: Performs autonomous mathematical and syntactic checks for duplicate IPs, subnet mask mismatches, default gateway reachability, interface down states, native VLAN mismatches, and unreachable routes with 0% hallucination in under 2.0 ms.
- **Evidence-Backed AI Prompt Library (`prompts/`)**: Returns structured RFC-8259 JSON containing likely root cause, calibrated confidence (High/Medium/Low), quoted verbatim evidence lines, target OSI layer, next discovery commands, and Cisco IOS fix steps.
- **Mandatory Human Review Board (`HumanReviewModal.jsx` / `HumanReviewPage.jsx`)**: Enforces certified engineer validation (`Accepted`, `Edited`, `Rejected`) before any network configuration changes can be committed.
- **Responsible AI Audit Center (`responsible_ai/responsible_ai_log.csv`)**: Documents 6 real-world failure mode cases where human reviewers caught and corrected AI model errors (premature layer escalation, implicit ACL ignore, inverted NAT roles).
- **Dynamic Operations Overview (`OverviewPage.jsx`)**: Live telemetry tracking total cases, 8-domain category distributions, severity levels, and dynamically calculated AI-vs-human agreement rates.
- **Packet Tracer CLI Fix Simulator (`CliTerminal.jsx`)**: Simulates Cisco IOS configuration mode changes and post-remediation ICMP ping verification.
- **Comprehensive Project Summary (`docs/Project_Summary.docx` & `docs/Project_Summary.pdf`)**: Complete 17-section technical report with student information placeholders.

---

## 2. System Architecture & Workflow

```text
User / Cisco Packet Tracer Lab
               │
               ▼
[Symptom + Topology Notes + Show-Command Outputs]
               │
               ├───────────────────────────────────────────┐
               ▼                                           ▼
 [Deterministic Python Rule Checker]           [AI Diagnostic Engine]
 (Duplicate IP, Subnet, Gateway,               (Gemini / OpenAI / Simulation)
  Interface Down, VLAN, Route)                 (RFC-8259 Structured JSON)
               │                                           │
               └─────────────────────┬─────────────────────┘
                                     ▼
                      [Evidence Comparison UI]
               (Side-by-side Deterministic vs AI)
                                     │
                                     ▼
                     [Human Review & Oversight]
                  (Accepted / Edited / Rejected)
                                     │
                                     ▼
                    [Cisco CLI Fix & Verification]
                    (Simulated ICMP Ping Echo Test)
                                     │
                                     ▼
                [Dashboard Metrics & Responsible AI Log]
```

---

## 3. Project Directory Structure

```text
Cisco/
├── backend/
│   ├── controllers/            # Express request handlers (cases, checker, diagnose, reviews, stats)
│   ├── data/
│   │   └── reviews.json        # Persistent human review database
│   ├── services/
│   │   ├── aiEngine.js         # Gemini, OpenAI, & offline simulation engine
│   │   ├── csvService.js       # Dataset & audit log parsing
│   │   └── fixVerifier.js      # CLI syntax simulator & ICMP verification
│   ├── package.json
│   └── server.js               # Express API entry point (Port 5000)
├── dataset/
│   └── cases.csv               # 32 benchmark Cisco Packet Tracer cases (8 domains)
├── docs/
│   ├── DEMO_GUIDE.md           # 5–10 minute presentation script
│   ├── Project_Summary.docx    # Word project summary with student placeholders
│   └── Project_Summary.pdf     # PDF project summary with student placeholders
├── evidence/                   # 6 high-resolution visual evidence artifacts
│   ├── ai_diagnosis_example.png
│   ├── dashboard.png
│   ├── human_review_accepted.png
│   ├── human_review_edited.png
│   ├── human_review_rejected.png
│   ├── README.md
│   └── rule_checker_output.png
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components (Sidebar, Header, Cards, Modals, Terminal)
│   │   ├── pages/              # 10 comprehensive page views (Overview, Troubleshoot, Cases, etc.)
│   │   ├── services/api.js     # API client
│   │   ├── App.jsx             # Main application router
│   │   └── index.css           # Midnight Slate & Electric Indigo design system
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── prompts/
│   ├── diagnose_prompt.md      # System prompt with RFC-8259 schema & 3 worked examples
│   ├── review_guidelines.md    # Human review criteria
│   └── helper_prompts/         # Domain-specific troubleshooting prompts
├── responsible_ai/
│   └── responsible_ai_log.csv  # 6 documented AI failure mode cases
├── rule_checker/
│   ├── README.md
│   ├── rule_checker.py         # Pure Python deterministic check engine
│   ├── sample_input.json
│   ├── sample_output.json
│   └── test_checker.py         # 6 automated Python unit tests
├── generate_docs.py            # Generates Project_Summary.docx and .pdf
├── generate_evidence.py        # Generates all 6 evidence PNGs
├── package.json
├── README.md
└── test_e2e.js                 # End-to-end API test suite
```

---

## 4. Quick Start & Execution Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: 3.10 or higher

### Installation

1. **Install Backend Dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies**:
   ```bash
   cd ../frontend
   npm install
   ```

### Running Locally

1. **Start Backend API Server** (runs on `http://localhost:5000`):
   ```bash
   cd backend
   npm start
   ```

2. **Start Frontend Development Server** (runs on `http://localhost:5173`):
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open the Application**: Navigate to `http://localhost:5173` in your browser.

---

## 5. Automated Verification & Testing

### 1. Deterministic Python Unit Tests
Run the 6 unit tests covering all deterministic rule checks:
```bash
python -m unittest rule_checker/test_checker.py
```
*Expected Result: `Ran 6 tests in 0.023s ... OK`*

### 2. End-to-End API Integration Suite
Validate all backend endpoints, dataset integrity, and review calculation:
```bash
node test_e2e.js
```
*Expected Result: `ALL END-TO-END TESTS PASSED (100% Success)`*

---

## 6. Academic Student Information

In `docs/Project_Summary.docx`, `docs/Project_Summary.pdf`, and the Settings page, the following editable placeholders are pre-configured:
```text
Student Name: [NEW STUDENT NAME]
College Name: [NEW COLLEGE NAME]
AICTE ID: [NEW AICTE ID]
Project Title: [NEW PROJECT TITLE]
Stream/Branch: [NEW STREAM/BRANCH]
```
