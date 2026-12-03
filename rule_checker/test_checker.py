#!/usr/bin/env python3
"""
Unit tests for NetAegis AI Deterministic Rule Checker
Validates all 6 core deterministic rules across diverse Cisco Packet Tracer topologies.
"""

import unittest
from rule_checker.rule_checker import RuleChecker

class TestRuleChecker(unittest.TestCase):

    def test_duplicate_ip_detected(self):
        """Test Check 1: Duplicate IP detection across two different devices"""
        data = {
            "devices": [
                {"name": "WS-101", "interfaces": [{"name": "Fa0", "ip": "192.168.1.10/24"}]},
                {"name": "WS-102", "interfaces": [{"name": "Fa0", "ip": "192.168.1.10/24"}]}
            ]
        }
        checker = RuleChecker(data)
        res = checker.run_all()
        dup_check = next(c for c in res["checks"] if c["check"] == "Duplicate IP Detection")
        self.assertEqual(dup_check["status"], "FAIL")
        self.assertIn("192.168.1.10", dup_check["evidence"])
        self.assertTrue(any(i["type"] == "DUPLICATE_IP" for i in res["issues"]))

    def test_subnet_mask_mismatch(self):
        """Test Check 2: Subnet mask mismatch on host ipconfig"""
        data = {
            "show_output": """
            PC-A> ipconfig
            IP Address......................: 192.168.10.45
            Subnet Mask.....................: 255.255.255.0
            Default Gateway.................: 192.168.20.1
            """
        }
        checker = RuleChecker(data)
        res = checker.run_all()
        subnet_check = next(c for c in res["checks"] if c["check"] == "Subnet Mask Validation")
        self.assertEqual(subnet_check["status"], "FAIL")
        self.assertTrue(any(i["type"] == "WRONG_SUBNET_MASK" for i in res["issues"]))

    def test_default_gateway_unreachable(self):
        """Test Check 3: Gateway outside host subnet"""
        data = {
            "show_output": """
            SRV-01> ipconfig
            IP Address......................: 10.0.5.50
            Subnet Mask.....................: 255.255.255.0
            Default Gateway.................: 10.0.5.10
            R1# show ip interface brief
            GigabitEthernet0/1     10.0.5.1        YES manual up up
            """
        }
        checker = RuleChecker(data)
        res = checker.run_all()
        gw_check = next(c for c in res["checks"] if c["check"] == "Default Gateway Reachability")
        self.assertEqual(gw_check["status"], "FAIL")
        self.assertTrue(any(i["type"] == "GATEWAY_MISMATCH" for i in res["issues"]))

    def test_interface_administratively_down(self):
        """Test Check 4: Sub-interface in administratively down state"""
        data = {
            "show_output": """
            R2# show ip interface brief
            Interface              IP-Address      OK? Method Status                Protocol
            GigabitEthernet0/0.40  192.168.40.1    YES manual administratively down down
            """
        }
        checker = RuleChecker(data)
        res = checker.run_all()
        iface_check = next(c for c in res["checks"] if c["check"] == "Interface Operational Status")
        self.assertEqual(iface_check["status"], "FAIL")
        self.assertIn("GigabitEthernet0/0.40", iface_check["evidence"])
        self.assertTrue(any(i["type"] == "INTERFACE_DOWN" for i in res["issues"]))

    def test_native_vlan_mismatch(self):
        """Test Check 5: Native VLAN mismatch CDP syslog"""
        data = {
            "show_output": """
            %CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (20), with SW-Dist1 GigabitEthernet0/1 (1)
            """
        }
        checker = RuleChecker(data)
        res = checker.run_all()
        vlan_check = next(c for c in res["checks"] if c["check"] == "VLAN & Trunk Configuration")
        self.assertEqual(vlan_check["status"], "FAIL")
        self.assertTrue(any(i["type"] == "MISSING_VLAN" for i in res["issues"]))

    def test_missing_route(self):
        """Test Check 6: Destination network unreachable in routing table"""
        data = {
            "show_output": """
            R1# show ip route
            Gateway of last resort is not set
            C 192.168.10.0/24 is directly connected, GigabitEthernet0/0
            R1# ping 8.8.8.8
            % Network not reachable
            """
        }
        checker = RuleChecker(data)
        res = checker.run_all()
        route_check = next(c for c in res["checks"] if c["check"] == "Routing & Reachability")
        self.assertEqual(route_check["status"], "FAIL")
        self.assertTrue(any(i["type"] == "MISSING_ROUTE" for i in res["issues"]))


if __name__ == "__main__":
    unittest.main()
