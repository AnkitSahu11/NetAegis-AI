const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const ROOT_DIR = path.resolve(__dirname, '../../');
const CASES_FILE_PRIMARY = path.join(ROOT_DIR, 'dataset', 'cases.csv');
const CASES_FILE_FALLBACK = path.join(ROOT_DIR, 'cases.csv');

const RESPONSIBLE_AI_PRIMARY = path.join(ROOT_DIR, 'responsible_ai', 'responsible_ai_log.csv');
const RESPONSIBLE_AI_FALLBACK = path.join(ROOT_DIR, 'responsible_ai_log.csv');

const REVIEWS_FILE = path.join(__dirname, '../data/reviews.json');

// Ensure data folder exists
if (!fs.existsSync(path.join(__dirname, '../data'))) {
  fs.mkdirSync(path.join(__dirname, '../data'), { recursive: true });
}

// Read all cases from cases.csv
function getCases() {
  return new Promise((resolve, reject) => {
    const results = [];
    const filePath = fs.existsSync(CASES_FILE_PRIMARY) ? CASES_FILE_PRIMARY : (fs.existsSync(CASES_FILE_FALLBACK) ? CASES_FILE_FALLBACK : null);
    
    if (!filePath) {
      return resolve([]);
    }

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        // Normalize alias headers
        const normalized = {
          ...data,
          category: data.category || data.concept || 'General',
          concept: data.concept || data.category || 'General',
          topology_notes: data.topology_notes || data.topology_note || '',
          topology_note: data.topology_note || data.topology_notes || '',
          expected_root_cause: data.expected_root_cause || data.expected_fault || '',
          expected_fault: data.expected_fault || data.expected_root_cause || ''
        };
        results.push(normalized);
      })
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

// Read responsible AI logs
function getResponsibleAiLogs() {
  return new Promise((resolve, reject) => {
    const results = [];
    const filePath = fs.existsSync(RESPONSIBLE_AI_PRIMARY) ? RESPONSIBLE_AI_PRIMARY : (fs.existsSync(RESPONSIBLE_AI_FALLBACK) ? RESPONSIBLE_AI_FALLBACK : null);

    if (!filePath) {
      return resolve([]);
    }

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        // Normalize column aliases
        const normalized = {
          ...data,
          ai_diagnosis: data.ai_diagnosis || data.ai_answer || '',
          ai_answer: data.ai_answer || data.ai_diagnosis || '',
          human_decision: data.human_decision || data.final_decision || 'Edited',
          final_decision: data.final_decision || data.human_decision || 'Edited',
          corrected_diagnosis: data.corrected_diagnosis || data.human_correction || data.actual_answer || '',
          human_correction: data.human_correction || data.corrected_diagnosis || data.actual_answer || '',
          reason_for_correction: data.reason_for_correction || data.why_ai_was_wrong || '',
          why_ai_was_wrong: data.why_ai_was_wrong || data.reason_for_correction || '',
          evidence: data.evidence || data.evidence_that_exposed_the_error || '',
          evidence_that_exposed_the_error: data.evidence_that_exposed_the_error || data.evidence || '',
          final_resolution: data.final_resolution || 'Verified in lab'
        };
        results.push(normalized);
      })
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

// Read reviews from reviews.json
function getReviews() {
  try {
    if (!fs.existsSync(REVIEWS_FILE)) {
      // Seed default initial human review data based on responsible_ai_log with real evidence
      const defaultReviews = [
        {
          review_id: "REV-101",
          case_id: "CASE-001",
          decision: "Accepted",
          human_decision: "Accepted",
          ai_root_cause: "FastEthernet0/2 connected to host is assigned to default VLAN 1 instead of target VLAN 10 (Sales)",
          ai_diagnosis: "FastEthernet0/2 connected to host is assigned to default VLAN 1 instead of target VLAN 10 (Sales)",
          ai_confidence: "High",
          ai_evidence: [
            "Switch-1 'show vlan brief' shows Fa0/2 assigned to default VLAN 1",
            "Fa0/1 is assigned to VLAN 10 (Sales), isolating PC-1 and PC-2 into different broadcast domains",
            "show ip interface brief confirms Fa0/1 and Fa0/2 are up/up"
          ],
          next_command: "show interfaces FastEthernet0/2 switchport",
          suggested_fix: [
            "Switch-1(config)# interface FastEthernet0/2",
            "Switch-1(config-if)# switchport mode access",
            "Switch-1(config-if)# switchport access vlan 10",
            "Switch-1(config-if)# end"
          ],
          human_correction: "",
          corrected_diagnosis: "",
          reason: "Accurate diagnosis and valid Cisco IOS switchport access configuration commands.",
          reason_for_correction: "",
          reviewer_notes: "Verified in Packet Tracer lab; inter-VLAN ping restored.",
          final_resolution: "Switchport Fa0/2 reassigned to VLAN 10; ping test successful 5/5.",
          reviewer: "Senior NetOps Engineer",
          timestamp: "2026-08-28T10:15:00.000Z"
        },
        {
          review_id: "REV-102",
          case_id: "CASE-008",
          decision: "Edited",
          human_decision: "Edited",
          ai_root_cause: "AI diagnosed static routing failure due to unreachable gateway IP",
          ai_diagnosis: "AI diagnosed static routing failure due to unreachable gateway IP",
          ai_confidence: "Low",
          ai_evidence: [
            "show ip interface brief shows GigabitEthernet0/0.50 with IP 192.168.50.1",
            "Interface status column lists 'administratively down', protocol 'down'"
          ],
          next_command: "show running-config interface GigabitEthernet0/0.50",
          suggested_fix: [
            "R1(config)# interface GigabitEthernet0/0.50",
            "R1(config-subif)# no shutdown"
          ],
          human_correction: "Router sub-interface GigabitEthernet0/0.50 was administratively down; execute 'no shutdown'",
          corrected_diagnosis: "Router sub-interface GigabitEthernet0/0.50 was administratively down; execute 'no shutdown'",
          reason: "AI jumped to Layer 3 routing assumption without checking the Layer 1/2 interface status column in show ip interface brief.",
          reason_for_correction: "AI jumped to Layer 3 routing assumption without checking the Layer 1/2 interface status column in show ip interface brief.",
          reviewer_notes: "Corrected root cause to physical/admin status. Sub-interface enabled with 'no shutdown'.",
          final_resolution: "Executed 'no shutdown' on sub-interface Gi0/0.50; VLAN 50 default gateway ping operational.",
          reviewer: "Lab Lead Instructor",
          timestamp: "2026-08-28T14:30:00.000Z"
        },
        {
          review_id: "REV-103",
          case_id: "CASE-005",
          decision: "Accepted",
          human_decision: "Accepted",
          ai_root_cause: "PC-A default gateway is configured as 192.168.1.254 instead of Router R1 IP 192.168.1.1",
          ai_diagnosis: "PC-A default gateway is configured as 192.168.1.254 instead of Router R1 IP 192.168.1.1",
          ai_confidence: "High",
          ai_evidence: [
            "PC-A ipconfig shows Default Gateway 192.168.1.254 with failed ping request timed out",
            "Router R1 active gateway interface is configured with IP 192.168.1.1/24"
          ],
          next_command: "show ip interface brief",
          suggested_fix: [
            "On Host: Change IPv4 Default Gateway to 192.168.1.1",
            "Execute 'ping 192.168.1.1' from PC command prompt"
          ],
          human_correction: "",
          corrected_diagnosis: "",
          reason: "Exact match with host IP configuration mismatch.",
          reason_for_correction: "",
          reviewer_notes: "Host static configuration corrected.",
          final_resolution: "PC-A default gateway updated to 192.168.1.1; outbound routing restored.",
          reviewer: "Network Support Engineer",
          timestamp: "2026-08-28T18:45:00.000Z"
        },
        {
          review_id: "REV-104",
          case_id: "CASE-021",
          decision: "Edited",
          human_decision: "Edited",
          ai_root_cause: "AI diagnosed Web server application crash or port 80 offline",
          ai_diagnosis: "AI diagnosed Web server application crash or port 80 offline",
          ai_confidence: "Medium",
          ai_evidence: [
            "show access-lists 100 shows rule 10 permitting only TCP port 80 with 24 matches",
            "show ip interface GigabitEthernet0/0 shows Inbound access list is 100",
            "Implicit deny all drops HTTPS port 443 and ICMP echo"
          ],
          next_command: "show access-lists 100",
          suggested_fix: [
            "R1(config)# ip access-list extended 100",
            "R1(config-ext-nacl)# 20 permit tcp host 10.0.1.10 host 10.0.2.100 eq 443",
            "R1(config-ext-nacl)# 30 permit icmp 10.0.1.0 0.0.0.255 10.0.2.0 0.0.0.255"
          ],
          human_correction: "Extended ACL 100 had an implicit deny all dropping HTTPS and ICMP ping packets",
          corrected_diagnosis: "Extended ACL 100 had an implicit deny all dropping HTTPS and ICMP ping packets",
          reason: "AI ignored Cisco extended ACL implicit deny behavior and blamed server crash.",
          reason_for_correction: "AI ignored Cisco extended ACL implicit deny behavior and blamed server crash.",
          reviewer_notes: "Added permit rules for HTTPS and ICMP before implicit deny.",
          final_resolution: "Permit statements for TCP 443 and ICMP added to ACL 100; secure web access and diagnostics operational.",
          reviewer: "CCNP Security Specialist",
          timestamp: "2026-08-29T08:20:00.000Z"
        },
        {
          review_id: "REV-105",
          case_id: "CASE-017",
          decision: "Accepted",
          human_decision: "Accepted",
          ai_root_cause: "R1 routing table has no static route or default route to reach destination subnet 10.2.2.0/24",
          ai_diagnosis: "R1 routing table has no static route or default route to reach destination subnet 10.2.2.0/24",
          ai_confidence: "High",
          ai_evidence: [
            "R1 'show ip route' contains only connected subnets 10.1.1.0/24 and 172.16.1.0/30",
            "'Gateway of last resort is not set' on Router R1",
            "Ping to 10.2.2.1 fails with '% Network not reachable'"
          ],
          next_command: "show ip route",
          suggested_fix: [
            "R1(config)# ip route 10.2.2.0 255.255.255.0 172.16.1.2",
            "R1# show ip route static"
          ],
          human_correction: "",
          corrected_diagnosis: "",
          reason: "Correctly identified missing static route in FIB table.",
          reason_for_correction: "",
          reviewer_notes: "Static route added across Serial WAN link.",
          final_resolution: "Static route configured; end-to-end ping between Site-A and Site-B succeeded.",
          reviewer: "Routing & Switching Lead",
          timestamp: "2026-08-29T12:10:00.000Z"
        },
        {
          review_id: "REV-106",
          case_id: "CASE-022",
          decision: "Rejected",
          human_decision: "Rejected",
          ai_root_cause: "AI diagnosed upstream ISP gateway failure and advised escalating a circuit ticket to the WAN service provider.",
          ai_diagnosis: "AI diagnosed upstream ISP gateway failure and advised escalating a circuit ticket to the WAN service provider.",
          ai_confidence: "Medium",
          ai_evidence: [
            "show ip interface GigabitEthernet0/0 shows Inbound access list is BLOCK-TELNET",
            "show access-lists BLOCK-TELNET shows rule 10 deny tcp any any eq telnet, rule 20 permit ip any any with 0 matches",
            "All return Internet packets dropped inbound on external WAN interface"
          ],
          next_command: "show running-config interface GigabitEthernet0/0",
          suggested_fix: [
            "R1(config)# interface GigabitEthernet0/0",
            "R1(config-if)# no ip access-group BLOCK-TELNET in",
            "R1(config)# interface GigabitEthernet0/1",
            "R1(config-if)# ip access-group BLOCK-TELNET in"
          ],
          human_correction: "ACL BLOCK-TELNET was mistakenly applied inbound on the external WAN interface Gi0/0, blocking returning traffic from the Internet.",
          corrected_diagnosis: "ACL BLOCK-TELNET was mistakenly applied inbound on the external WAN interface Gi0/0, blocking returning traffic from the Internet.",
          reason: "Rejected AI advice to escalate to ISP. The fault is an internal misconfiguration where the Telnet blocking ACL was applied to the wrong interface (WAN inbound instead of LAN inbound).",
          reason_for_correction: "Rejected AI advice to escalate to ISP. The fault is an internal misconfiguration where the Telnet blocking ACL was applied to the wrong interface (WAN inbound instead of LAN inbound).",
          reviewer_notes: "AI hallucinated provider circuit failure without checking interface access-group bindings. Escalating would have caused prolonged outage.",
          final_resolution: "Removed ACL from WAN interface Gi0/0 and reapplied inbound on LAN interface Gi0/1. Outbound Internet access restored immediately.",
          reviewer: "Principal Network Security Engineer",
          timestamp: "2026-08-29T15:40:00.000Z"
        }
      ];
      fs.writeFileSync(REVIEWS_FILE, JSON.stringify(defaultReviews, null, 2), 'utf-8');
      return defaultReviews;
    }
    const raw = fs.readFileSync(REVIEWS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading reviews:', err);
    return [];
  }
}

// Save a review
function saveReview(reviewData) {
  const reviews = getReviews();
  const decision = reviewData.human_decision || reviewData.decision || 'Accepted';
  const newReview = {
    review_id: reviewData.review_id || `REV-${Date.now().toString().slice(-6)}`,
    case_id: reviewData.case_id || 'CUSTOM-CASE',
    decision: decision,
    human_decision: decision,
    ai_root_cause: reviewData.ai_diagnosis || reviewData.ai_root_cause || '',
    ai_diagnosis: reviewData.ai_diagnosis || reviewData.ai_root_cause || '',
    ai_confidence: reviewData.ai_confidence || 'Medium',
    ai_evidence: Array.isArray(reviewData.ai_evidence) ? reviewData.ai_evidence : [],
    human_correction: reviewData.corrected_diagnosis || reviewData.human_correction || '',
    corrected_diagnosis: reviewData.corrected_diagnosis || reviewData.human_correction || '',
    reason: reviewData.reason_for_correction || reviewData.reason || '',
    reason_for_correction: reviewData.reason_for_correction || reviewData.reason || '',
    reviewer_notes: reviewData.reviewer_notes || reviewData.reason_for_correction || reviewData.reason || '',
    final_resolution: reviewData.final_resolution || (decision === 'Accepted' ? 'Verified in lab' : decision === 'Edited' ? 'Manual fix applied and verified' : 'Rejected unsafe diagnosis and documented'),
    next_command: reviewData.next_command || '',
    suggested_fix: Array.isArray(reviewData.suggested_fix) ? reviewData.suggested_fix : [],
    reviewer: reviewData.reviewer || 'Certified Network Engineer',
    timestamp: reviewData.timestamp || new Date().toISOString()
  };
  reviews.unshift(newReview);
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2), 'utf-8');
  return newReview;
}

module.exports = {
  getCases,
  getResponsibleAiLogs,
  getReviews,
  saveReview
};
