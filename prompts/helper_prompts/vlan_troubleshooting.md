# NetAegis AI - VLAN & Trunking Diagnostic Guide

When diagnosing Layer 2 switching failures:
1. **Access Switchport Assignment**: Verify `show vlan brief` to ensure host ports are mapped to the intended VLAN ID, not default VLAN 1.
2. **Trunk Port Mode**: Confirm interconnecting switch links are operating in trunk mode (`switchport mode trunk`) and not stuck in access mode due to DTP auto negotiation.
3. **Allowed VLAN List**: Verify `show interfaces trunk` to ensure required user/voice VLANs are not pruned from the trunk allowed list.
4. **Native VLAN Alignment**: Ensure both endpoints of an 802.1Q trunk agree on the native VLAN (commonly VLAN 1 or dedicated management VLAN) to prevent CDP native VLAN mismatch errors and BPDU leakage.
