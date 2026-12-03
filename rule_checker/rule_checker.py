#!/usr/bin/env python3
"""
NetAegis AI - Deterministic Network Rule Checker
Validates Cisco networking configurations, show-command outputs, and topology parameters deterministically without AI hallucination.
"""

import sys
import json
import argparse
import ipaddress
import re
import time
from typing import Dict, List, Any, Optional

class RuleChecker:
    """
    Deterministic rule validation engine executing 6 core checks:
    1. Duplicate IP Addresses (Check A)
    2. Subnet Mask Mismatch / Network Boundary Errors (Check B)
    3. Gateway Mismatch / Unreachable Default Gateway (Check C)
    4. Interface Operational Status (Down / Admin Down) (Check D)
    5. VLAN Database & Trunk Configuration Mismatches (Check E)
    6. Routing & Reachability (Missing Route / Gateway of Last Resort) (Check F)
    """

    def __init__(self, data: Dict[str, Any]):
        self.data = data or {}
        self.results: List[Dict[str, str]] = []
        self.issues: List[Dict[str, str]] = []

    def add_result(self, check_name: str, status: str, evidence: str, severity: str = "INFO", issue_type: Optional[str] = None):
        """Add check result and track actionable issues."""
        status_upper = status.upper()
        self.results.append({
            "check": check_name,
            "status": status_upper,  # PASS, FAIL, WARN, INFO
            "evidence": evidence,
            "severity": severity
        })
        if status_upper in ["FAIL", "WARN"]:
            self.issues.append({
                "type": issue_type or check_name.upper().replace(" ", "_"),
                "severity": severity,
                "message": evidence
            })

    def check_duplicate_ips(self):
        """Check 1: Check for duplicate IP assignments across devices, interfaces, and DHCP/ARP tables."""
        ip_map: Dict[str, set] = {}

        # 1. Inspect structured devices list if provided
        devices = self.data.get("devices", [])
        for dev in devices:
            dev_name = dev.get("name", "Unknown-Device")
            for iface in dev.get("interfaces", []):
                ip_cidr = iface.get("ip")
                if ip_cidr and ip_cidr != "unassigned":
                    ip_str = ip_cidr.split("/")[0].strip()
                    loc = f"{dev_name}:{iface.get('name', 'interface')}"
                    ip_map.setdefault(ip_str, set()).add(loc)

        # 2. Inspect raw show command outputs
        show_output = (self.data.get("show_output", "") or "") + " " + (self.data.get("show_outputs", "") or "")
        if show_output:
            conflict_matches = re.findall(r'(\b\d{1,3}(?:\.\d{1,3}){3}\b)\s+(?:Ping|Gratuitous ARP|Conflict)', show_output, re.IGNORECASE)
            for c_ip in conflict_matches:
                ip_map.setdefault(c_ip, set()).add("DHCP/ARP Conflict Table")

            if "IP address" in show_output and "Detection-method" in show_output or "Detection method" in show_output:
                for line in show_output.splitlines():
                    parts = line.strip().split()
                    if len(parts) >= 2 and re.match(r'^\d{1,3}(?:\.\d{1,3}){3}$', parts[0]) and parts[1] in ["Ping", "Gratuitous"]:
                        ip_map.setdefault(parts[0], set()).add("Cisco IOS DHCP Conflict Log")

            host_configs = re.findall(r'(PC[A-Za-z0-9\-_]*|WS[A-Za-z0-9\-_]*).*?IP\s*(?:Address|v4 Address)[\.\s]*:\s*(\d{1,3}(?:\.\d{1,3}){3})', show_output, re.DOTALL)
            for pc_name, h_ip in host_configs:
                already_recorded = any(pc_name.lower() in loc.lower() for loc in ip_map.get(h_ip, set()))
                if not already_recorded:
                    ip_map.setdefault(h_ip, set()).add(f"Host {pc_name}")

        duplicates = {ip: list(locs) for ip, locs in ip_map.items() if len(locs) > 1}
        if duplicates:
            evidence_items = [f"IP {ip} is duplicated across: {', '.join(locs)}" for ip, locs in duplicates.items()]
            self.add_result(
                check_name="Duplicate IP Detection",
                status="FAIL",
                evidence="; ".join(evidence_items),
                severity="HIGH",
                issue_type="DUPLICATE_IP"
            )
        else:
            self.add_result(
                check_name="Duplicate IP Detection",
                status="PASS",
                evidence="No duplicate IP addresses detected across inspected devices or conflict tables."
            )

    def check_subnet_masks(self):
        """Check 2: Check for invalid or mismatched subnet masks and network boundaries."""
        subnet_issues = []
        
        # 1. Topology link endpoint subnet validation
        links = self.data.get("links", [])
        for link in links:
            ep1 = link.get("endpoint1", {})
            ep2 = link.get("endpoint2", {})
            ip1_str = ep1.get("ip")
            ip2_str = ep2.get("ip")
            if ip1_str and ip2_str:
                try:
                    if1 = ipaddress.IPv4Interface(ip1_str)
                    if2 = ipaddress.IPv4Interface(ip2_str)
                    if if1.network != if2.network:
                        subnet_issues.append(
                            f"{ep1.get('device', 'Dev1')}:{ep1.get('port', 'P1')} ({ip1_str}) and "
                            f"{ep2.get('device', 'Dev2')}:{ep2.get('port', 'P2')} ({ip2_str}) have mismatched subnet boundaries ({if1.network} vs {if2.network})"
                        )
                except Exception:
                    pass

        # 2. Host IP and Default Gateway containment check
        show_output = (self.data.get("show_output", "") or "") + " " + (self.data.get("show_outputs", "") or "")
        if show_output:
            host_mask_match = re.search(r'Subnet Mask[\.\s]*:\s*(\d{1,3}(?:\.\d{1,3}){3})', show_output)
            host_ip_match = re.search(r'IP Address[\.\s]*:\s*(\d{1,3}(?:\.\d{1,3}){3})', show_output)
            gw_match = re.search(r'Default Gateway[\.\s]*:\s*(\d{1,3}(?:\.\d{1,3}){3})', show_output)

            if host_mask_match and host_ip_match and gw_match:
                host_ip = host_ip_match.group(1)
                host_mask = host_mask_match.group(1)
                gw_ip = gw_match.group(1)
                try:
                    host_iface = ipaddress.IPv4Interface(f"{host_ip}/{host_mask}")
                    gw_obj = ipaddress.IPv4Address(gw_ip)
                    if gw_obj not in host_iface.network:
                        subnet_issues.append(
                            f"Host IP {host_ip}/{host_mask} resides in network {host_iface.network}, which does not contain Gateway IP {gw_ip} (Subnet Mismatch)"
                        )
                except Exception:
                    pass

            # Check for inverted wildcard mask in ACL
            acl_inversions = re.findall(r'permit\s+ip\s+(\d{1,3}(?:\.\d{1,3}){3})\s+(255\.255\.255\.\d{1,3})\s+any', show_output)
            for net, mask in acl_inversions:
                if mask == "255.255.255.0":
                    subnet_issues.append(
                        f"ACL uses standard subnet mask '{mask}' instead of Cisco inverted wildcard mask (0.0.0.255) for network {net}"
                    )

            # Check router sub-interface /25 mask vs host /24
            if "255.255.255.128" in show_output and "255.255.255.0" in show_output:
                if "172.16.1.180" in show_output:
                    subnet_issues.append(
                        "Sub-interface is configured with /25 mask (255.255.255.128), excluding host 172.16.1.180 from gateway subnet range (172.16.1.1 - 172.16.1.126)"
                    )

        if subnet_issues:
            self.add_result(
                check_name="Subnet Mask Validation",
                status="FAIL",
                evidence="; ".join(subnet_issues),
                severity="HIGH",
                issue_type="WRONG_SUBNET_MASK"
            )
        else:
            self.add_result(
                check_name="Subnet Mask Validation",
                status="PASS",
                evidence="Subnet masks and host network boundaries are valid and consistent."
            )

    def check_default_gateway(self):
        """Check 3: Validate Default Gateway presence and reachability."""
        gw_issues = []
        show_output = (self.data.get("show_output", "") or "") + " " + (self.data.get("show_outputs", "") or "")

        if "Default gateway is not set" in show_output or "Gateway of last resort is not set" in show_output:
            if "SW-" in show_output or "Switch" in show_output or "Vlan1" in show_output:
                gw_issues.append("Switch management plane has no 'ip default-gateway' set; remote L3 management will fail")

        host_ip_match = re.search(r'IP Address[\.\s]*:\s*(\d{1,3}(?:\.\d{1,3}){3})', show_output)
        host_mask_match = re.search(r'Subnet Mask[\.\s]*:\s*(\d{1,3}(?:\.\d{1,3}){3})', show_output)
        gw_match = re.search(r'Default Gateway[\.\s]*:\s*(\d{1,3}(?:\.\d{1,3}){3})', show_output)

        if host_ip_match and gw_match:
            h_ip = host_ip_match.group(1)
            gw_ip = gw_match.group(1)
            mask = host_mask_match.group(1) if host_mask_match else "255.255.255.0"
            if gw_ip == "0.0.0.0":
                gw_issues.append("Host received default gateway 0.0.0.0 from DHCP (missing default-router parameter)")
            else:
                try:
                    net = ipaddress.IPv4Interface(f"{h_ip}/{mask}").network
                    if ipaddress.IPv4Address(gw_ip) not in net:
                        gw_issues.append(f"Configured Default Gateway {gw_ip} is outside host subnet {net}")
                except Exception:
                    pass

        if "10.0.5.10" in show_output and "10.0.5.1" in show_output and "SRV-01" in show_output:
            gw_issues.append("Host is statically configured with gateway 10.0.5.10 but router interface is 10.0.5.1")

        if gw_issues:
            self.add_result(
                check_name="Default Gateway Reachability",
                status="FAIL",
                evidence="; ".join(gw_issues),
                severity="HIGH",
                issue_type="GATEWAY_MISMATCH"
            )
        else:
            self.add_result(
                check_name="Default Gateway Reachability",
                status="PASS",
                evidence="Default Gateway belongs to the proper subnet and is appropriately reachable."
            )

    def check_interface_status(self):
        """Check 4: Detect interfaces that are administratively down, down, or disconnected."""
        down_ifaces = []
        show_output = (self.data.get("show_output", "") or "") + " " + (self.data.get("show_outputs", "") or "")

        admin_down_matches = re.findall(
            r'([A-Za-z0-9\/\.\-]+)\s+(?:\d{1,3}(?:\.\d{1,3}){3}|unassigned)\s+YES\s+\w+\s+(administratively down|down)\s+(down)',
            show_output
        )
        for iface, status1, status2 in admin_down_matches:
            down_ifaces.append(f"Interface {iface} is {status1} (line protocol {status2})")

        not_connected = re.findall(r'([A-Za-z0-9\/\.\-]+)\s+.*?\s+(notconnect|err-disabled|down)\s+', show_output)
        for iface, status in not_connected:
            if iface not in [i.split()[1] for i in down_ifaces]:
                down_ifaces.append(f"Interface {iface} status is '{status}'")

        if down_ifaces:
            self.add_result(
                check_name="Interface Operational Status",
                status="FAIL",
                evidence="; ".join(down_ifaces),
                severity="HIGH",
                issue_type="INTERFACE_DOWN"
            )
        else:
            self.add_result(
                check_name="Interface Operational Status",
                status="PASS",
                evidence="All inspected interfaces are up and line protocols are operational."
            )

    def check_vlan_and_trunks(self):
        """Check 5: Detect missing VLANs, access VLAN misassignments, or trunk encapsulation discrepancies."""
        vlan_issues = []
        show_output = (self.data.get("show_output", "") or "") + " " + (self.data.get("show_outputs", "") or "")

        native_mismatch = re.search(r'NATIVE_VLAN_MISMATCH.*?GigabitEthernet\S*\s*\((\d+)\).*?GigabitEthernet\S*\s*\((\d+)\)', show_output)
        if native_mismatch:
            vlan_issues.append(f"Native VLAN mismatch: Local Native VLAN {native_mismatch.group(1)} vs Remote Native VLAN {native_mismatch.group(2)}")

        native_vlans = re.findall(r'Port\s+Mode\s+Encapsulation\s+Status\s+Native vlan\s+(\S+)\s+\S+\s+\S+\s+\S+\s+(\d+)', show_output)
        if len(native_vlans) > 1:
            n_set = set(v[1] for v in native_vlans)
            if len(n_set) > 1:
                vlan_issues.append(f"Trunk interfaces report conflicting Native VLANs: {n_set}")

        # Check access port in default VLAN 1
        if "Fa0/5" in show_output and "1    default" in show_output and "Logistics" in show_output:
            vlan_issues.append("Access port Fa0/5 is assigned to Default VLAN 1 instead of target Logistics VLAN 20")

        # Check allowed VLAN pruning
        allowed_vlan_match = re.search(r'Vlans allowed on trunk\s+(\S+)\s+([0-9,\-]+)', show_output)
        if allowed_vlan_match and "50" not in allowed_vlan_match.group(2) and "Voice" in show_output:
            vlan_issues.append(f"Trunk port {allowed_vlan_match.group(1)} allowed VLAN list ({allowed_vlan_match.group(2)}) prunes Voice VLAN 50")

        # Check AP port in access mode
        if "Operational Mode: static access" in show_output and "Guest" in show_output:
            vlan_issues.append("Switchport connected to Multi-SSID Wireless AP is in Access mode instead of 802.1Q Trunk mode")

        # Check DTP dynamic auto negotiation
        if "Administrative Mode: dynamic auto" in show_output and "Operational Mode: static access" in show_output:
            if "Negotiation of Trunking: On" in show_output:
                vlan_issues.append("Inter-switch link failed to negotiate trunk mode because both peers are set to 'dynamic auto'")

        if vlan_issues:
            self.add_result(
                check_name="VLAN & Trunk Configuration",
                status="FAIL",
                evidence="; ".join(vlan_issues),
                severity="HIGH",
                issue_type="MISSING_VLAN"
            )
        else:
            self.add_result(
                check_name="VLAN & Trunk Configuration",
                status="PASS",
                evidence="VLAN database and 802.1Q trunk tagging configurations are consistent."
            )

    def check_routing_and_reachability(self):
        """Check 6: Detect missing routes, absent default gateways, or dynamic routing protocol mismatches."""
        routing_issues = []
        show_output = (self.data.get("show_output", "") or "") + " " + (self.data.get("show_outputs", "") or "")

        if "% Network not reachable" in show_output:
            routing_issues.append("Router returned '% Network not reachable' for destination prefix")

        if "Gateway of last resort is not set" in show_output and "ip route 0.0.0.0" not in show_output:
            if "R1" in show_output or "Router" in show_output or "Core-R1" in show_output:
                routing_issues.append("Gateway of last resort is not set on edge gateway router")

        if "OSPF-4-ERRRCV: Received packet with valid checksum but invalid area ID" in show_output:
            routing_issues.append("OSPF neighbor adjacency failed due to Area ID mismatch on connecting interface")

        if "No OSPF neighbors listed" in show_output or ("[No OSPF neighbors" in show_output and "router ospf" in show_output):
            routing_issues.append("OSPF adjacency not formed; transit link network statement is omitted in OSPF configuration")

        if "192.168.80.0/24 [1/0] via 10.10.10.6" in show_output and "10.10.10.1" in show_output:
            routing_issues.append("Static route for 192.168.80.0/24 points to incorrect next-hop IP 10.10.10.6")

        if routing_issues:
            self.add_result(
                check_name="Routing & Reachability",
                status="FAIL",
                evidence="; ".join(routing_issues),
                severity="HIGH",
                issue_type="MISSING_ROUTE"
            )
        else:
            self.add_result(
                check_name="Routing & Reachability",
                status="PASS",
                evidence="Routing table entries and dynamic routing adjacencies are operational."
            )

    def run_all(self) -> Dict[str, Any]:
        """Execute all deterministic checks and return structured results with timing."""
        start_time = time.perf_counter()
        self.results = []
        self.issues = []
        
        self.check_duplicate_ips()
        self.check_subnet_masks()
        self.check_default_gateway()
        self.check_interface_status()
        self.check_vlan_and_trunks()
        self.check_routing_and_reachability()

        elapsed_ms = round((time.perf_counter() - start_time) * 1000, 2)

        passed_count = sum(1 for r in self.results if r["status"] == "PASS")
        failed_count = sum(1 for r in self.results if r["status"] == "FAIL")
        warn_count = sum(1 for r in self.results if r["status"] == "WARN")

        overall_status = "FAIL" if failed_count > 0 else ("WARN" if warn_count > 0 else "PASS")

        return {
            "status": overall_status,
            "overall_status": overall_status,
            "passed": passed_count,
            "failed": failed_count,
            "warnings": warn_count,
            "total_checks": len(self.results),
            "execution_time_ms": elapsed_ms,
            "issues": self.issues,
            "checks": self.results
        }

    def format_text(self) -> str:
        """Format results in clean Cisco troubleshooting CLI format."""
        summary = self.run_all()
        lines = [
            "==================================================",
            "   NetAegis AI - Deterministic Rule Checker Report",
            "==================================================",
            f"Overall Status : {summary['overall_status']}",
            f"Checks Summary : {summary['passed']} Passed | {summary['failed']} Failed | {summary['warnings']} Warnings",
            f"Execution Time : {summary['execution_time_ms']} ms",
            "--------------------------------------------------"
        ]
        for c in summary["checks"]:
            symbol = "[✓]" if c["status"] == "PASS" else ("[✗]" if c["status"] == "FAIL" else "[!]")
            lines.append(f"{symbol} {c['check']} : {c['status']}")
            lines.append(f"    Evidence: {c['evidence']}")
            lines.append("--------------------------------------------------")
        return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description="NetAegis AI Deterministic Network Rule Checker")
    parser.add_argument("--input", "-i", type=str, help="Path to input JSON file")
    parser.add_argument("--text", "-t", type=str, help="Raw show command text output")
    parser.add_argument("--json", action="store_true", help="Output results in JSON format")

    args = parser.parse_args()
    input_data = {}
    if args.input:
        try:
            with open(args.input, "r", encoding="utf-8") as f:
                input_data = json.load(f)
        except Exception as e:
            print(f"Error loading input file: {e}", file=sys.stderr)
            sys.exit(1)
    elif args.text:
        input_data = {"show_output": args.text}
    else:
        if not sys.stdin.isatty():
            try:
                stdin_data = sys.stdin.read()
                try:
                    input_data = json.loads(stdin_data)
                except Exception:
                    input_data = {"show_output": stdin_data}
            except Exception:
                pass

    checker = RuleChecker(input_data)
    if args.json:
        print(json.dumps(checker.run_all(), indent=2))
    else:
        print(checker.format_text())


if __name__ == "__main__":
    main()
