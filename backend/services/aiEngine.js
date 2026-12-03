const axios = require('axios');
const fs = require('fs');
const path = require('path');

const PROMPT_FILE = path.resolve(__dirname, '../../prompts/diagnose_prompt.md');

// Load base prompt template
function getBasePrompt() {
  try {
    if (fs.existsSync(PROMPT_FILE)) {
      return fs.readFileSync(PROMPT_FILE, 'utf-8');
    }
  } catch (e) {
    console.warn('Could not read diagnose_prompt.md:', e.message);
  }
  return 'You are NetAegis AI, an expert Cisco networking troubleshooter.';
}

/**
 * Deterministic Mock AI Diagnostic Engine for offline / demonstration mode
 * Provides evidence-backed diagnoses across all 32 Packet Tracer lab cases
 */
function runMockDiagnosis(payload, ruleFindings = null) {
  const caseId = (payload.case_id || '').toUpperCase().trim();
  const symptom = (payload.symptom || '').toLowerCase();
  const show = (payload.show_outputs || payload.show_output || '');
  const showLower = show.toLowerCase();
  const topology = (payload.topology_notes || payload.topology || '').toLowerCase();
  const fullText = `${caseId} ${symptom} ${showLower} ${topology}`;

  // Helper to extract evidence lines from show output
  const extractEvidence = (keywords, defaultEvidence) => {
    if (!show || show.trim().length === 0) {
      return ["More show command evidence is required to confirm root cause; current evidence is insufficient."];
    }
    const lines = show.split('\n').map(l => l.trim()).filter(Boolean);
    const matched = [];
    for (const kw of keywords) {
      const found = lines.find(l => l.toLowerCase().includes(kw.toLowerCase()));
      if (found && !matched.includes(found)) {
        matched.push(found);
      }
    }
    if (matched.length > 0) {
      return matched.map(m => `show output: "${m}"`);
    }
    return defaultEvidence;
  };

  // Check if show output is essentially empty or missing
  if (!show || show.trim().length === 0 || show.trim() === 'No show outputs provided') {
    return {
      root_cause: "Insufficient show-command evidence provided to definitively diagnose the network fault",
      confidence: "Low",
      evidence: [
        "No show command output or device configuration was supplied for diagnostic analysis.",
        "Executing show verification commands (e.g., 'show ip interface brief', 'show ip route', 'show vlan brief') is required to gather diagnostic proof."
      ],
      osi_layer: "Layer 3 (Network)",
      concept: "General Troubleshooting",
      next_command: "show ip interface brief",
      fix_steps: [
        "Run 'show ip interface brief' to inspect interface status and IP assignments",
        "Run 'show ip route' to check routing table reachability"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-001: Access Switchport Assigned to Incorrect Access VLAN
  if (caseId === 'CASE-001' || (fullText.includes('fa0/5') && fullText.includes('vlan 20') && fullText.includes('logistics'))) {
    return {
      root_cause: "Switchport FastEthernet0/5 connecting WS-101 is assigned to default VLAN 1 instead of Logistics VLAN 20",
      confidence: "High",
      evidence: extractEvidence(
        ['Fa0/5', '1    default', '20   Logistics', 'FastEthernet0/5'],
        [
          "Switch-SW1 'show vlan brief' shows Fa0/5 under default VLAN 1",
          "Logistics VLAN 20 is active on Fa0/11 and Fa0/12, isolating WS-101 from the file server",
          "show ip interface brief confirms FastEthernet0/5 is up/up"
        ]
      ),
      osi_layer: "Layer 2 (Data Link)",
      concept: "VLAN",
      next_command: "show interfaces FastEthernet0/5 switchport",
      fix_steps: [
        "Switch-SW1(config)# interface FastEthernet0/5",
        "Switch-SW1(config-if)# switchport mode access",
        "Switch-SW1(config-if)# switchport access vlan 20",
        "Switch-SW1(config-if)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-002: 802.1Q Trunk Native VLAN Discrepancy
  if (caseId === 'CASE-002' || (fullText.includes('native vlan mismatch') || (fullText.includes('native') && fullText.includes('trunk')))) {
    return {
      root_cause: "Native VLAN on SW-Access1 (VLAN 20) does not match SW-Dist1 (VLAN 1) causing untagged frame forwarding errors",
      confidence: "High",
      evidence: extractEvidence(
        ['Native vlan', 'NATIVE_VLAN_MISMATCH', 'Gi0/1'],
        [
          "SW-Access1 'show interfaces trunk' shows Native vlan 20 on Gi0/1",
          "SW-Dist1 'show interfaces trunk' shows Native vlan 1 on Gi0/1",
          "%CDP-4-NATIVE_VLAN_MISMATCH syslog alert logged on Gi0/1"
        ]
      ),
      osi_layer: "Layer 2 (Data Link)",
      concept: "VLAN",
      next_command: "show running-config interface GigabitEthernet0/1",
      fix_steps: [
        "SW-Dist1(config)# interface GigabitEthernet0/1",
        "SW-Dist1(config-if)# switchport trunk native vlan 20",
        "SW-Dist1(config-if)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-003: Trunk Allowed VLAN Pruning Omitting Voice Subnet
  if (caseId === 'CASE-003' || (fullText.includes('vlans allowed on trunk') && fullText.includes('voice'))) {
    return {
      root_cause: "VLAN 50 (Voice-Traffic) is omitted from the allowed VLAN list on Core-SW1 trunk interface Gi0/24",
      confidence: "High",
      evidence: extractEvidence(
        ['Vlans allowed on trunk', '10,20,30', '50   Voice-Traffic'],
        [
          "Core-SW1 'show interfaces trunk' allowed VLAN list is '10,20,30', pruning VLAN 50",
          "Branch-SW2 has active Voice ports on VLAN 50 that cannot cross the trunk uplink"
        ]
      ),
      osi_layer: "Layer 2 (Data Link)",
      concept: "VLAN",
      next_command: "show running-config interface GigabitEthernet0/24",
      fix_steps: [
        "Core-SW1(config)# interface GigabitEthernet0/24",
        "Core-SW1(config-if)# switchport trunk allowed vlan add 50",
        "Core-SW1(config-if)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-004: Dynamic Trunking Protocol Negotiation Failure on Uplink
  if (caseId === 'CASE-004' || (fullText.includes('dynamic auto') && fullText.includes('static access'))) {
    return {
      root_cause: "Both switchports are configured as 'dynamic auto', preventing DTP trunk negotiation and defaulting to access mode",
      confidence: "High",
      evidence: extractEvidence(
        ['Administrative Mode: dynamic auto', 'Operational Mode: static access'],
        [
          "Floor-SW1 Gi0/1 Administrative Mode is dynamic auto (Operational Mode: static access)",
          "Core-SW2 Gi0/1 Administrative Mode is dynamic auto, so neither side initiates DTP trunking"
        ]
      ),
      osi_layer: "Layer 2 (Data Link)",
      concept: "VLAN",
      next_command: "show interfaces GigabitEthernet0/1 switchport",
      fix_steps: [
        "Floor-SW1(config)# interface GigabitEthernet0/1",
        "Floor-SW1(config-if)# switchport mode trunk",
        "Floor-SW1(config-if)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-005: Workstation Configured with IP Outside Default Gateway Subnet
  if (caseId === 'CASE-005' || (fullText.includes('192.168.10.45') && fullText.includes('192.168.20.1'))) {
    return {
      root_cause: "Host PC-A has an IP address in 192.168.10.0/24 but its configured gateway 192.168.20.1 belongs to a different subnet",
      confidence: "High",
      evidence: extractEvidence(
        ['192.168.10.45', '255.255.255.0', '192.168.20.1'],
        [
          "PC-A ipconfig shows IP 192.168.10.45 with /24 mask (network 192.168.10.0)",
          "Default Gateway is set to 192.168.20.1, which is outside the local broadcast domain"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Default Gateway",
      next_command: "ipconfig /all",
      fix_steps: [
        "Configure PC-A static IP to 192.168.20.45 with subnet mask 255.255.255.0 and default gateway 192.168.20.1"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-006: Typo in Host Static Default Gateway IP Address
  if (caseId === 'CASE-006' || (fullText.includes('10.0.5.50') && fullText.includes('10.0.5.10') && fullText.includes('srv-01'))) {
    return {
      root_cause: "SRV-01 is configured with incorrect default gateway IP 10.0.5.10 instead of actual gateway 10.0.5.1",
      confidence: "High",
      evidence: extractEvidence(
        ['10.0.5.50', '10.0.5.10', '10.0.5.1'],
        [
          "SRV-01 ipconfig sets Default Gateway to 10.0.5.10",
          "Router R1 show ip interface brief confirms LAN gateway IP is 10.0.5.1"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Default Gateway",
      next_command: "show ip interface GigabitEthernet0/1",
      fix_steps: [
        "Set default gateway on SRV-01 to 10.0.5.1"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-007: Wrong Subnet Mask on Router Sub-Interface Gateway
  if (caseId === 'CASE-007' || (fullText.includes('255.255.255.128') && fullText.includes('172.16.1.180'))) {
    return {
      root_cause: "Router sub-interface Gi0/0.10 is configured with /25 mask (255.255.255.128) excluding hosts above .127 from the gateway subnet",
      confidence: "High",
      evidence: extractEvidence(
        ['172.16.1.180', '255.255.255.128', 'encapsulation dot1Q 10'],
        [
          "PC-1 is configured with IP 172.16.1.180/24",
          "Router R1 Gi0/0.10 is configured with 'ip address 172.16.1.1 255.255.255.128', limiting the subnet to 172.16.1.0-127"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Default Gateway",
      next_command: "show ip interface GigabitEthernet0/0.10",
      fix_steps: [
        "R1(config)# interface GigabitEthernet0/0.10",
        "R1(config-subif)# ip address 172.16.1.1 255.255.255.0",
        "R1(config-subif)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-008: Router Gateway Sub-Interface Administratively Down
  if (caseId === 'CASE-008' || (fullText.includes('gigabitethernet0/0.40') && fullText.includes('administratively down'))) {
    return {
      root_cause: "Router sub-interface GigabitEthernet0/0.40 is administratively shutdown on Router R2",
      confidence: "High",
      evidence: extractEvidence(
        ['GigabitEthernet0/0.40', 'administratively down'],
        [
          "show ip interface brief lists GigabitEthernet0/0.40 status as 'administratively down down'",
          "Host PC-Finance ping to 192.168.40.1 returned destination host unreachable"
        ]
      ),
      osi_layer: "Layer 1 (Physical)",
      concept: "Default Gateway",
      next_command: "show running-config interface GigabitEthernet0/0.40",
      fix_steps: [
        "R2(config)# interface GigabitEthernet0/0.40",
        "R2(config-subif)# no shutdown",
        "R2(config-subif)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-009: DHCP Server Pool Exhaustion Due to Undersized Subnet Range
  if (caseId === 'CASE-009' || (fullText.includes('sales-pool') && fullText.includes('total addresses') && fullText.includes('leased addresses'))) {
    return {
      root_cause: "The DHCP scope SALES-POOL (/28) is completely exhausted with all 14 host addresses leased out",
      confidence: "High",
      evidence: extractEvidence(
        ['Total addresses    : 14', 'Leased addresses   : 14', 'SALES-POOL'],
        [
          "show ip dhcp pool SALES-POOL shows Total addresses: 14 and Leased addresses: 14",
          "Connecting clients receive APIPA 169.254.x.x addresses because no free leases remain"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "DHCP",
      next_command: "show ip dhcp pool",
      fix_steps: [
        "R1(config)# ip dhcp pool SALES-POOL",
        "R1(dhcp-config)# network 192.168.15.0 255.255.255.0",
        "R1(dhcp-config)# default-router 192.168.15.1",
        "R1(dhcp-config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-010: DHCP Relay Helper-Address Missing on Distribution Router
  if (caseId === 'CASE-010' || (fullText.includes('helper-address') || (fullText.includes('192.168.50.1') && fullText.includes('10.1.1.10')))) {
    return {
      root_cause: "The router sub-interface lacks the 'ip helper-address 10.1.1.10' command to forward broadcast DHCP requests across subnets",
      confidence: "High",
      evidence: extractEvidence(
        ['GigabitEthernet0/0.50', '192.168.50.1'],
        [
          "Client-1 DHCP renewal fails with 'No DHCP server could be contacted'",
          "show running-config interface Gi0/0.50 lacks 'ip helper-address 10.1.1.10'"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "DHCP",
      next_command: "show ip interface GigabitEthernet0/0.50",
      fix_steps: [
        "R1(config)# interface GigabitEthernet0/0.50",
        "R1(config-subif)# ip helper-address 10.1.1.10",
        "R1(config-subif)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-011: Duplicate IP Conflict Between Static Gateway and DHCP Pool Allocation
  if (caseId === 'CASE-011' || (fullText.includes('show ip dhcp conflict') || (fullText.includes('192.168.1.1') && fullText.includes('conflict')))) {
    return {
      root_cause: "The router gateway IP 192.168.1.1 was not excluded from the DHCP pool allocation range, causing address conflict",
      confidence: "High",
      evidence: extractEvidence(
        ['192.168.1.1', 'Ping', 'ip dhcp pool LAN-POOL'],
        [
          "show ip dhcp conflict logs 192.168.1.1 detected by Ping conflict",
          "running-config defines LAN-POOL for 192.168.1.0/24 without 'ip dhcp excluded-address 192.168.1.1'"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "DHCP",
      next_command: "show ip dhcp conflict",
      fix_steps: [
        "R1(config)# ip dhcp excluded-address 192.168.1.1 192.168.1.20",
        "R1(config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-012: DHCP Pool Default-Router Option Missing in Server Configuration
  if (caseId === 'CASE-012' || (fullText.includes('dev-pool') && fullText.includes('default gateway.................: 0.0.0.0'))) {
    return {
      root_cause: "The DHCP pool definition DEV-POOL is missing the 'default-router 192.168.30.1' configuration parameter",
      confidence: "High",
      evidence: extractEvidence(
        ['Default Gateway.................: 0.0.0.0', 'ip dhcp pool DEV-POOL'],
        [
          "PC-30 ipconfig shows Default Gateway is 0.0.0.0",
          "Router R2 'show running-config | section ip dhcp pool' includes network and dns-server but omits default-router"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "DHCP",
      next_command: "show running-config | section ip dhcp pool",
      fix_steps: [
        "R2(config)# ip dhcp pool DEV-POOL",
        "R2(dhcp-config)# default-router 192.168.30.1",
        "R2(dhcp-config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-013: Client Configured with Non-Existent DNS Server IP Address
  if (caseId === 'CASE-013' || (fullText.includes('192.168.1.250') && fullText.includes('nslookup'))) {
    return {
      root_cause: "The workstation is statically configured with an unreachable or nonexistent DNS server IP 192.168.1.250",
      confidence: "High",
      evidence: extractEvidence(
        ['192.168.1.250', "Can't find server address", 'timed out'],
        [
          "nslookup www.cisco.com failed with 'Can't find server address for 192.168.1.250'",
          "Direct IP ping reachability is intact while DNS lookup times out"
        ]
      ),
      osi_layer: "Layer 7 (Application)",
      concept: "DNS",
      next_command: "ipconfig /all",
      fix_steps: [
        "Update DNS server configuration on PC-Client to valid DNS IP 192.168.1.2 or 8.8.8.8"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-014: DNS UDP Port 53 Blocked by Inbound Router Access List
  if (caseId === 'CASE-014' || (fullText.includes('access list 101') && fullText.includes('domain'))) {
    return {
      root_cause: "Access-list 101 omits a permit rule for DNS UDP port 53 traffic, triggering the implicit deny for DNS lookups",
      confidence: "High",
      evidence: extractEvidence(
        ['access list 101', 'deny ip any any', 'permit tcp'],
        [
          "show access-lists 101 shows permits for www (80), 443, and icmp, but no rule for UDP port 53",
          "Line 40 'deny ip any any' records 142 matches blocking DNS lookups"
        ]
      ),
      osi_layer: "Layer 4 (Transport)",
      concept: "DNS",
      next_command: "show access-lists 101",
      fix_steps: [
        "R1(config)# ip access-list extended 101",
        "R1(config-ext-nacl)# 25 permit udp 192.168.0.0 0.0.255.255 any eq domain",
        "R1(config-ext-nacl)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-015: Missing DNS Domain-Lookup Enabled on Cisco IOS Router
  if (caseId === 'CASE-015' || fullText.includes('no ip domain-lookup')) {
    return {
      root_cause: "DNS domain-lookup is globally disabled on the router via 'no ip domain-lookup'",
      confidence: "High",
      evidence: extractEvidence(
        ['no ip domain-lookup', 'Unrecognized host or address'],
        [
          "Core-R1 ping lab-server.internal failed with 'Unrecognized host or address'",
          "show running-config shows 'no ip domain-lookup' is active"
        ]
      ),
      osi_layer: "Layer 7 (Application)",
      concept: "DNS",
      next_command: "show running-config | include ip domain",
      fix_steps: [
        "Core-R1(config)# ip domain-lookup",
        "Core-R1(config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-016: Incorrect DNS Host Record Pointer in Local DNS Server
  if (caseId === 'CASE-016' || (fullText.includes('intranet.company.local') && fullText.includes('10.0.0.99'))) {
    return {
      root_cause: "DNS A-record for intranet.company.local points to decommissioned IP 10.0.0.99 instead of active server 10.0.0.10",
      confidence: "High",
      evidence: extractEvidence(
        ['10.0.0.99', '10.0.0.10', 'intranet.company.local'],
        [
          "nslookup intranet.company.local resolves to 10.0.0.99",
          "Ping to actual server 10.0.0.10 is successful with 0% loss"
        ]
      ),
      osi_layer: "Layer 7 (Application)",
      concept: "DNS",
      next_command: "nslookup intranet.company.local",
      fix_steps: [
        "Update the A-record for intranet.company.local on DNS Server 10.0.0.2 to IP 10.0.0.10"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-017: Missing Default Static Route on Edge Gateway Router
  if (caseId === 'CASE-017' || (fullText.includes('gateway of last resort is not set') && fullText.includes('203.0.113.1'))) {
    return {
      root_cause: "Router R1 has no default gateway of last resort (ip route 0.0.0.0 0.0.0.0), causing packets to unknown destinations to be discarded",
      confidence: "High",
      evidence: extractEvidence(
        ['Gateway of last resort is not set', '203.0.113.0/30', '192.168.10.0/24'],
        [
          "show ip route displays 'Gateway of last resort is not set'",
          "Routing table only contains directly connected routes 192.168.10.0/24 and 203.0.113.0/30"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Routing",
      next_command: "show ip route",
      fix_steps: [
        "R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1",
        "R1(config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-018: OSPF Network Statement Omitted for Transit WAN Link
  if (caseId === 'CASE-018' || (fullText.includes('ospf neighbor') && fullText.includes('10.0.0.0 0.0.0.3'))) {
    return {
      root_cause: "Router R1 is missing the OSPF network statement for the transit link 10.0.0.0/30 under process ospf 1",
      confidence: "High",
      evidence: extractEvidence(
        ['[No OSPF neighbors listed]', 'router ospf 1', '192.168.1.0'],
        [
          "R1 'show ip ospf neighbor' lists no active adjacencies",
          "R1 running-config under router ospf 1 only includes network 192.168.1.0 and omits transit link 10.0.0.0"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Routing",
      next_command: "show ip ospf interface",
      fix_steps: [
        "R1(config)# router ospf 1",
        "R1(config-router)# network 10.0.0.0 0.0.0.3 area 0",
        "R1(config-router)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-019: OSPF Area ID Mismatch Between Neighboring Routers
  if (caseId === 'CASE-019' || (fullText.includes('invalid area id') || (fullText.includes('area 0') && fullText.includes('area 10')))) {
    return {
      root_cause: "Area ID mismatch on the link (Core-R1 is in Area 0 while Branch-R2 is configured in Area 10)",
      confidence: "High",
      evidence: extractEvidence(
        ['Area 0', 'Area 10', 'OSPF-4-ERRRCV'],
        [
          "Core-R1 Gi0/1 reports Area 0",
          "Branch-R2 Gi0/1 reports Area 10 with %OSPF-4-ERRRCV invalid area ID syslog alert"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Routing",
      next_command: "show ip ospf interface GigabitEthernet0/1",
      fix_steps: [
        "Branch-R2(config)# router ospf 1",
        "Branch-R2(config-router)# no network 172.16.0.0 0.0.0.3 area 10",
        "Branch-R2(config-router)# network 172.16.0.0 0.0.0.3 area 0",
        "Branch-R2(config-router)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-020: Static Route Pointed to Incorrect Next-Hop IP Address
  if (caseId === 'CASE-020' || (fullText.includes('192.168.80.0') && fullText.includes('10.10.10.6'))) {
    return {
      root_cause: "Static route for 192.168.80.0/24 points to incorrect next-hop 10.10.10.6 instead of Branch-R2 IP 10.10.10.2",
      confidence: "High",
      evidence: extractEvidence(
        ['192.168.80.0/24', '10.10.10.6', '10.10.10.1'],
        [
          "HQ-R1 'show ip route static' lists 192.168.80.0/24 via 10.10.10.6",
          "Gi0/1 WAN interface is 10.10.10.1/30 where the valid next-hop peer is 10.10.10.2"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Routing",
      next_command: "show running-config | include ip route",
      fix_steps: [
        "HQ-R1(config)# no ip route 192.168.80.0 255.255.255.0 10.10.10.6",
        "HQ-R1(config)# ip route 192.168.80.0 255.255.255.0 10.10.10.2",
        "HQ-R1(config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-021: Standard ACL Placed in Inbound Direction on Wrong Interface
  if (caseId === 'CASE-021' || (fullText.includes('access-group 10 in') && fullText.includes('192.168.10.10'))) {
    return {
      root_cause: "Standard ACL 10 was placed inbound on LAN interface Gi0/0 filtering all traffic before it can reach local router resources",
      confidence: "High",
      evidence: extractEvidence(
        ['Standard IP access list 10', 'deny   192.168.10.10', 'ip access-group 10 in'],
        [
          "ACL 10 denies 192.168.10.10 with 54 matches",
          "Applied 'ip access-group 10 in' on LAN Gi0/0, inadvertently isolating the host from local LAN services"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "ACL",
      next_command: "show running-config interface GigabitEthernet0/0",
      fix_steps: [
        "R1(config)# interface GigabitEthernet0/0",
        "R1(config-if)# no ip access-group 10 in",
        "R1(config)# interface GigabitEthernet0/1",
        "R1(config-if)# ip access-group 10 out",
        "R1(config-if)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-022: Implicit Deny in Extended Access List Blocking Web HTTPS Traffic
  if (caseId === 'CASE-022' || (fullText.includes('access list 110') && fullText.includes('172.16.5.100'))) {
    return {
      root_cause: "Extended ACL 110 only permits HTTP (port 80) and ICMP, leaving HTTPS (port 443) dropped by the implicit deny rule",
      confidence: "High",
      evidence: extractEvidence(
        ['access list 110', 'permit tcp', 'eq www'],
        [
          "show access-lists 110 permits only port 80 (www) and icmp to 172.16.5.100",
          "HTTPS (port 443) traffic hits implicit deny at the end of the ACL"
        ]
      ),
      osi_layer: "Layer 4 (Transport)",
      concept: "ACL",
      next_command: "show access-lists 110",
      fix_steps: [
        "R1(config)# ip access-list extended 110",
        "R1(config-ext-nacl)# 15 permit tcp 192.168.1.0 0.0.0.255 host 172.16.5.100 eq 443",
        "R1(config-ext-nacl)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-023: ACL Inverted Wildcard Mask Misconfiguration
  if (caseId === 'CASE-023' || (fullText.includes('sec_filter') && fullText.includes('0.0.0.0'))) {
    return {
      root_cause: "The wildcard mask was entered as 0.0.0.0 (host match) instead of 0.0.0.255 for the /24 subnet",
      confidence: "High",
      evidence: extractEvidence(
        ['SEC_FILTER', 'permit ip 192.168.10.0 0.0.0.0', 'deny ip any any'],
        [
          "ACL SEC_FILTER rule 10 permits '192.168.10.0 0.0.0.0', matching only the unusable subnet ID",
          "All active host traffic in 192.168.10.0/24 falls through to rule 20 deny (120 matches)"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "ACL",
      next_command: "show access-lists SEC_FILTER",
      fix_steps: [
        "R1(config)# ip access-list extended SEC_FILTER",
        "R1(config-ext-nacl)# no 10",
        "R1(config-ext-nacl)# 10 permit ip 192.168.10.0 0.0.0.255 any",
        "R1(config-ext-nacl)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-024: Missing 'Established' Keyword on Inbound Firewall ACL
  if (caseId === 'CASE-024' || (fullText.includes('access list 105') && fullText.includes('established'))) {
    return {
      root_cause: "Inbound ACL 105 denies return TCP traffic because it lacks the 'established' flag for initiated connections",
      confidence: "High",
      evidence: extractEvidence(
        ['access list 105', 'deny ip any any', 'GigabitEthernet0/1'],
        [
          "Inbound ACL 105 on WAN Gi0/1 lacks 'permit tcp any ... established'",
          "Outbound SYN requests succeed but return SYN-ACK packets are dropped (245 deny matches)"
        ]
      ),
      osi_layer: "Layer 4 (Transport)",
      concept: "ACL",
      next_command: "show access-lists 105",
      fix_steps: [
        "R1(config)# ip access-list extended 105",
        "R1(config-ext-nacl)# no 10",
        "R1(config-ext-nacl)# 10 permit tcp any 192.168.0.0 0.0.255.255 established",
        "R1(config-ext-nacl)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-025: Inverted NAT Inside and Outside Interface Roles
  if (caseId === 'CASE-025' || (fullText.includes('ip nat outside') && fullText.includes('gigabitethernet0/0') && fullText.includes('ip nat inside') && fullText.includes('gigabitethernet0/1'))) {
    return {
      root_cause: "The NAT interface roles are reversed: LAN Gi0/0 is configured with 'ip nat outside' and WAN Gi0/1 with 'ip nat inside'",
      confidence: "High",
      evidence: extractEvidence(
        ['ip nat outside', 'ip nat inside', 'GigabitEthernet0/0', 'GigabitEthernet0/1'],
        [
          "show running-config interface Gi0/0 shows 'ip nat outside' on LAN",
          "show running-config interface Gi0/1 shows 'ip nat inside' on WAN, preventing translation creation"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "NAT",
      next_command: "show running-config | include ip nat",
      fix_steps: [
        "R1(config)# interface GigabitEthernet0/0",
        "R1(config-if)# no ip nat outside",
        "R1(config-if)# ip nat inside",
        "R1(config)# interface GigabitEthernet0/1",
        "R1(config-if)# no ip nat inside",
        "R1(config-if)# ip nat outside",
        "R1(config-if)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-026: NAT ACL Mismatch Omitting LAN Subnet Range
  if (caseId === 'CASE-026' || (fullText.includes('standard ip access list 1') && fullText.includes('192.168.20.0'))) {
    return {
      root_cause: "Standard ACL 1 referenced by the NAT statement only includes 192.168.10.0/24 and omits subnet 192.168.20.0/24",
      confidence: "High",
      evidence: extractEvidence(
        ['Standard IP access list 1', '192.168.10.0', 'ip nat inside source list 1'],
        [
          "show access-lists 1 only permits 192.168.10.0 0.0.0.255",
          "Subnet 192.168.20.0/24 is excluded from NAT translation eligibility"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "NAT",
      next_command: "show access-lists 1",
      fix_steps: [
        "R1(config)# access-list 1 permit 192.168.20.0 0.0.0.255",
        "R1(config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-027: Static NAT Translation Mapping to Incorrect Private Host IP
  if (caseId === 'CASE-027' || (fullText.includes('203.0.113.20') && fullText.includes('192.168.5.88'))) {
    return {
      root_cause: "Static NAT mapping points to incorrect private host IP 192.168.5.88 instead of actual server IP 192.168.5.10",
      confidence: "High",
      evidence: extractEvidence(
        ['203.0.113.20', '192.168.5.88', '192.168.5.10'],
        [
          "show ip nat translations maps 203.0.113.20 to Inside local 192.168.5.88",
          "DMZ switch MAC table confirms Web Server active IP is 192.168.5.10"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "NAT",
      next_command: "show running-config | include ip nat inside source static",
      fix_steps: [
        "R1(config)# no ip nat inside source static 192.168.5.88 203.0.113.20",
        "R1(config)# ip nat inside source static 192.168.5.10 203.0.113.20",
        "R1(config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-028: NAT Overload Statement Missing the 'overload' Parameter
  if (caseId === 'CASE-028' || (fullText.includes('ip nat inside source list 1 interface') && !fullText.includes('overload'))) {
    return {
      root_cause: "The dynamic NAT command omitted the 'overload' keyword, binding the single public IP exclusively to the first host in dynamic NAT mode",
      confidence: "High",
      evidence: extractEvidence(
        ['ip nat inside source list 1 interface', '203.0.113.2', '192.168.1.15'],
        [
          "show running-config shows 'ip nat inside source list 1 interface GigabitEthernet0/1' without 'overload'",
          "show ip nat translations shows public IP 203.0.113.2 locked to single host 192.168.1.15"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "NAT",
      next_command: "show ip nat translations",
      fix_steps: [
        "R1(config)# no ip nat inside source list 1 interface GigabitEthernet0/1",
        "R1(config)# ip nat inside source list 1 interface GigabitEthernet0/1 overload",
        "R1(config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-029: WPA2 Pre-Shared Key Passphrase Mismatch on Wireless Client
  if (caseId === 'CASE-029' || (fullText.includes('corporate-secure') && fullText.includes('netshield2025!'))) {
    return {
      root_cause: "Client workstation has outdated Wi-Fi PSK passphrase 'NetShield2025!' mismatched with AP PSK 'NetShield2026!'",
      confidence: "High",
      evidence: extractEvidence(
        ['NetShield2026!', 'NetShield2025!', 'Corporate-Secure'],
        [
          "AP configuration specifies PSK 'NetShield2026!' under SSID Corporate-Secure",
          "Host profile is configured with mismatched key 'NetShield2025!'"
        ]
      ),
      osi_layer: "Layer 2 (Data Link)",
      concept: "Wireless",
      next_command: "show dot11 associations",
      fix_steps: [
        "Update the client wireless network security profile PSK to 'NetShield2026!'"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-030: AP Switchport Configured in Access Mode Dropping Tagged Guest VLAN
  if (caseId === 'CASE-030' || (fullText.includes('fa0/10') && fullText.includes('guest-wifi') && fullText.includes('static access'))) {
    return {
      root_cause: "Switchport Fa0/10 connected to the multi-SSID Access Point is in static access mode instead of 802.1Q trunk mode, dropping VLAN 80 tagged frames",
      confidence: "High",
      evidence: extractEvidence(
        ['Operational Mode: static access', 'Access Mode VLAN: 10', '80   Guest-WiFi'],
        [
          "Switch-SW1 Fa0/10 switchport Operational Mode is static access (VLAN 10)",
          "Tagged frames from Guest-WiFi SSID on VLAN 80 are discarded at the switchport ingress"
        ]
      ),
      osi_layer: "Layer 2 (Data Link)",
      concept: "Wireless",
      next_command: "show interfaces FastEthernet0/10 switchport",
      fix_steps: [
        "Switch-SW1(config)# interface FastEthernet0/10",
        "Switch-SW1(config-if)# switchport mode trunk",
        "Switch-SW1(config-if)# switchport trunk native vlan 10",
        "Switch-SW1(config-if)# switchport trunk allowed vlan 10,80",
        "Switch-SW1(config-if)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-031: DHCP Scope Undefined for Wireless Client Subnet
  if (caseId === 'CASE-031' || (fullText.includes('warehouse-wifi') && fullText.includes('172.20.60.0'))) {
    return {
      root_cause: "No DHCP pool is defined on Router R1 for the Wireless VLAN 60 subnet (172.20.60.0/24)",
      confidence: "High",
      evidence: extractEvidence(
        ['GigabitEthernet0/0.60', '172.20.60.1', 'No DHCP pool defined'],
        [
          "show ip dhcp pool contains LAN-POOL and MGMT-POOL but no pool for 172.20.60.0/24",
          "Laptops authenticating to Warehouse-WiFi receive 169.254.x.x link-local addresses"
        ]
      ),
      osi_layer: "Layer 3 (Network)",
      concept: "Wireless",
      next_command: "show ip dhcp pool",
      fix_steps: [
        "R1(config)# ip dhcp pool WAREHOUSE-WIFI",
        "R1(dhcp-config)# network 172.20.60.0 255.255.255.0",
        "R1(dhcp-config)# default-router 172.20.60.1",
        "R1(dhcp-config)# dns-server 8.8.8.8",
        "R1(dhcp-config)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // CASE-032: Guest Wireless Client Isolation ACL Missing on Gateway Sub-Interface
  if (caseId === 'CASE-032' || (fullText.includes('gigabitethernet0/0.70') && fullText.includes('guest-isolation'))) {
    return {
      root_cause: "Sub-interface Gi0/0.70 has no inbound ACL isolating guest wireless traffic from internal corporate RFC1918 subnets",
      confidence: "High",
      evidence: extractEvidence(
        ['GigabitEthernet0/0.70', '192.168.70.1', '[No access-lists'],
        [
          "show running-config interface Gi0/0.70 has no ip access-group applied",
          "show access-lists confirms no isolation filters exist for Guest VLAN 70"
        ]
      ),
      osi_layer: "Layer 4 (Transport)",
      concept: "Wireless",
      next_command: "show access-lists",
      fix_steps: [
        "R1(config)# ip access-list extended GUEST-ISOLATION",
        "R1(config-ext-nacl)# permit udp any any eq domain",
        "R1(config-ext-nacl)# permit udp any any eq bootps",
        "R1(config-ext-nacl)# deny ip 192.168.70.0 0.0.0.255 10.0.0.0 0.255.255.255",
        "R1(config-ext-nacl)# deny ip 192.168.70.0 0.0.0.255 192.168.0.0 0.0.255.255",
        "R1(config-ext-nacl)# permit ip 192.168.70.0 0.0.0.255 any",
        "R1(config)# interface GigabitEthernet0/0.70",
        "R1(config-subif)# ip access-group GUEST-ISOLATION in",
        "R1(config-subif)# end"
      ],
      engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
      is_simulated: true
    };
  }

  // Generic fallback if none matched specifically
  return {
    root_cause: "Network configuration discrepancy detected based on supplied evidence",
    confidence: "Medium",
    evidence: [
      show ? `Analyzed show output (${show.slice(0, 100)}...)` : "General network symptoms evaluated",
      "Deterministic verification recommended before applying changes"
    ],
    osi_layer: "Layer 3 (Network)",
    concept: "General",
    next_command: "show ip interface brief",
    fix_steps: [
      "Verify interface connectivity with 'show ip interface brief'",
      "Verify routing table with 'show ip route'"
    ],
    engine: "NetAegis AI Diagnostic Engine (Simulated Demo Mode)",
    is_simulated: true
  };
}

/**
 * Call Google Gemini LLM
 */
async function diagnoseWithGemini(systemPrompt, userPrompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          { text: `${systemPrompt}\n\nUser Case Data:\n${userPrompt}` }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json"
    }
  };

  const res = await axios.post(url, payload, { timeout: 15000 });
  const rawText = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("Empty response from Gemini API");
  return JSON.parse(rawText);
}

/**
 * Call OpenAI LLM
 */
async function diagnoseWithOpenAI(systemPrompt, userPrompt, apiKey) {
  const url = "https://api.openai.com/v1/chat/completions";
  const payload = {
    model: "gpt-4o-mini",
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]
  };

  const res = await axios.post(url, payload, {
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    timeout: 15000
  });

  const content = res.data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty response from OpenAI API");
  return JSON.parse(content);
}

/**
 * Main diagnosis coordinator
 */
async function diagnoseIssue(payload, ruleFindings = null) {
  const systemPrompt = getBasePrompt();
  const userPrompt = `
Case ID: ${payload.case_id || 'CUSTOM'}
Title: ${payload.title || 'Ad-hoc Case'}
Symptom: ${payload.symptom || 'Not specified'}
Topology: ${payload.topology_notes || payload.topology || 'Standard Lab'}
Show Outputs:
${payload.show_outputs || payload.show_output || 'No show outputs provided'}

Deterministic Rule Checker Findings:
${JSON.stringify(ruleFindings || {}, null, 2)}
`;

  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (geminiKey) {
    try {
      const parsed = await diagnoseWithGemini(systemPrompt, userPrompt, geminiKey);
      return { ...parsed, engine: "Google Gemini 1.5 Flash (Live LLM)", is_simulated: false };
    } catch (e) {
      console.warn("Gemini API call failed, falling back to simulated engine:", e.message);
    }
  }

  if (openaiKey) {
    try {
      const parsed = await diagnoseWithOpenAI(systemPrompt, userPrompt, openaiKey);
      return { ...parsed, engine: "OpenAI GPT-4o-mini (Live LLM)", is_simulated: false };
    } catch (e) {
      console.warn("OpenAI API call failed, falling back to simulated engine:", e.message);
    }
  }

  // Fallback to high-fidelity mock engine
  return runMockDiagnosis(payload, ruleFindings);
}

module.exports = {
  diagnoseIssue,
  diagnoseCase: diagnoseIssue,
  runMockDiagnosis,
  getBasePrompt
};
