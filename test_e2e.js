/**
 * NetAegis AI - Complete E2E Integration and API Test Suite
 */

async function runE2ETests() {
  console.log('======================================================');
  console.log('       NetAegis AI - Automated E2E Test Suite         ');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // 1. Health Check
    const healthRes = await fetch('http://localhost:5000/api/health').then(r => r.json());
    assert(healthRes.status === 'online' && (healthRes.system || '').includes('NetAegis AI'), '1. Backend Health Check', JSON.stringify(healthRes));

    // 2. Cases Catalog
    const casesRes = await fetch('http://localhost:5000/api/cases').then(r => r.json());
    assert(casesRes.success && casesRes.count >= 30, `2. Cases Catalog (Count: ${casesRes.count} >= 30)`, `Found ${casesRes.count}`);

    // 3. Verify 8 categories
    const categories = new Set(casesRes.cases.map(c => c.category));
    const requiredCats = ['VLAN', 'Default Gateway', 'DHCP', 'DNS', 'Routing', 'ACL', 'NAT', 'Wireless'];
    const hasAllCats = requiredCats.every(cat => categories.has(cat));
    assert(hasAllCats, `3. All 8 Required Categories Present: [${requiredCats.join(', ')}]`, `Categories: ${Array.from(categories)}`);

    // 4. Individual Case Query
    const caseOne = await fetch('http://localhost:5000/api/cases/CASE-001').then(r => r.json());
    assert(caseOne.success && caseOne.case.case_id === 'CASE-001', '4. Fetch Individual Case CASE-001', JSON.stringify(caseOne));

    // 5. Deterministic Python Rule Checker
    const checkerPayload = {
      symptom: 'WS-101 in Logistics cannot reach Logistics server',
      show_output: `
      WS-101> ipconfig
      IP Address......................: 192.168.20.15
      Subnet Mask.....................: 255.255.255.128
      Default Gateway.................: 192.168.20.254
      R1# show ip interface brief
      GigabitEthernet0/0.20  192.168.20.254  YES manual up up
      `
    };
    const checkerRes = await fetch('http://localhost:5000/api/checker/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(checkerPayload)
    }).then(r => r.json());
    assert(checkerRes.success && checkerRes.data.overall_status === 'FAIL', '5. Python Rule Checker Subnet Mismatch Detection', JSON.stringify(checkerRes));

    // 6. Integrated AI Diagnosis Pipeline
    const diagnosePayload = {
      case_id: 'CASE-001',
      symptom: 'Workstation WS-101 in Logistics cannot reach the internal Logistics Database Server (192.168.20.100).',
      topology_notes: 'WS-101 is connected to Switch-SW1 port FastEthernet0/5.',
      show_outputs: `
      Switch-SW1# show vlan brief
      1    default                          active    Fa0/1, Fa0/2, Fa0/5, Fa0/6
      20   Logistics                        active    Fa0/11, Fa0/12
      Switch-SW1# show ip interface brief
      FastEthernet0/5        unassigned      YES unset  up  up
      FastEthernet0/11       unassigned      YES unset  up  up
      `
    };
    const diagnoseRes = await fetch('http://localhost:5000/api/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(diagnosePayload)
    }).then(r => r.json());
    assert(
      diagnoseRes.success && 
      diagnoseRes.ai_diagnosis && 
      diagnoseRes.ai_diagnosis.root_cause.includes('VLAN'),
      '6. AI Diagnosis Pipeline (Structured JSON & VLAN Root Cause)',
      JSON.stringify(diagnoseRes.ai_diagnosis)
    );

    // 7. Human Review Submission (Accepted)
    const reviewPayload = {
      case_id: 'CASE-001',
      decision: 'Accepted',
      ai_root_cause: diagnoseRes.ai_diagnosis.root_cause,
      ai_confidence: diagnoseRes.ai_diagnosis.confidence,
      ai_evidence: diagnoseRes.ai_diagnosis.evidence,
      next_command: diagnoseRes.ai_diagnosis.next_command,
      suggested_fix: diagnoseRes.ai_diagnosis.fix_steps,
      reason: 'Verified and confirmed during automated E2E test run',
      reviewer: 'Senior NetOps Lead'
    };
    const reviewRes = await fetch('http://localhost:5000/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewPayload)
    }).then(r => r.json());
    assert(
      reviewRes.success && 
      reviewRes.review.decision === 'Accepted' &&
      Array.isArray(reviewRes.review.ai_evidence) &&
      reviewRes.review.ai_evidence.length > 0,
      '7. Human Review Submission & Persistence (with non-empty AI Evidence)',
      JSON.stringify(reviewRes)
    );

    // 8. Responsible AI Failure Logs
    const respAiRes = await fetch('http://localhost:5000/api/responsible-ai').then(r => r.json());
    assert(respAiRes.success && respAiRes.count >= 5, `8. Responsible AI Audit Records (Count: ${respAiRes.count} >= 5)`, `Found ${respAiRes.count}`);

    // 9. Dashboard Statistics & Agreement Rate Calculation
    const statsRes = await fetch('http://localhost:5000/api/stats').then(r => r.json());
    assert(
      statsRes.success && 
      typeof statsRes.stats.reviews_summary.ai_agreement_rate === 'number',
      `9. Dashboard Statistics (Agreement Rate: ${statsRes.stats.reviews_summary.ai_agreement_rate}%)`,
      JSON.stringify(statsRes.stats.reviews_summary)
    );

    // 10. Cisco CLI Fix Verification Simulator
    const fixRes = await fetch('http://localhost:5000/api/verify-fix', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        case_id: 'CASE-001',
        commands: [
          'interface FastEthernet0/5',
          'switchport mode access',
          'switchport access vlan 20'
        ]
      })
    }).then(r => r.json());
    assert(fixRes.success && fixRes.restored === true, '10. Cisco CLI Fix Applicator & ICMP Ping Verification Simulator', JSON.stringify(fixRes));

  } catch (error) {
    console.error('Fatal E2E error:', error);
    failed++;
  }

  console.log('\n======================================================');
  console.log(` E2E Test Results: ${passed} PASSED, ${failed} FAILED `);
  console.log('======================================================');

  if (failed > 0) process.exit(1);
}

runE2ETests();
