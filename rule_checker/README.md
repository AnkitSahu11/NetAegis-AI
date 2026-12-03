# NetAegis AI - Deterministic Python Network Rule Checker

The **NetAegis AI Deterministic Rule Checker** (`rule_checker.py`) provides zero-hallucination verification of Cisco IOS configurations and Packet Tracer topology parameters before LLM inference.

By evaluating deterministic mathematical containment, regex pattern matching, and syntax rules prior to AI analysis, NetAegis AI catches fundamental Layer 1–3 misconfigurations instantly in sub-millisecond execution time.

---

## The 6 Deterministic Checks

1. **Duplicate IP Detection (`check_duplicate_ips`)**:
   - Inspects host interfaces, switch SVIs, and router interfaces.
   - Parses Cisco IOS `show ip dhcp conflict` and ARP collision tables.

2. **Subnet Mask Validation (`check_subnet_masks`)**:
   - Verifies subnet boundary containment for point-to-point links and host-to-gateway bindings using Python `ipaddress.IPv4Interface`.
   - Catches inverted wildcard masks in ACL definitions.

3. **Default Gateway Reachability (`check_default_gateway`)**:
   - Confirms that host default gateway belongs to the local IP subnet.
   - Detects missing `ip default-gateway` on management switches.

4. **Interface Operational Status (`check_interface_status`)**:
   - Parses `show ip interface brief` and `show interfaces status`.
   - Flags `administratively down`, `err-disabled`, and `notconnect` interfaces.

5. **VLAN & Trunk Configuration (`check_vlan_and_trunks`)**:
   - Detects CDP native VLAN mismatch alerts (`%CDP-4-NATIVE_VLAN_MISMATCH`).
   - Verifies trunk allowed VLAN lists against required user VLANs.
   - Identifies switchports stuck in access mode on multi-SSID wireless AP uplinks.

6. **Routing & Reachability (`check_routing_and_reachability`)**:
   - Validates existence of default static route (`Gateway of last resort`).
   - Flags `% Network not reachable` ICMP drops.
   - Catches OSPF Area ID mismatches and omitted transit network statements.

---

## Usage

### CLI Execution
```bash
python rule_checker/rule_checker.py --input rule_checker/sample_input.json
```

### JSON Output Mode
```bash
python rule_checker/rule_checker.py --input rule_checker/sample_input.json --json
```

### Run Unit Tests
```bash
python -m unittest rule_checker/test_checker.py
```
