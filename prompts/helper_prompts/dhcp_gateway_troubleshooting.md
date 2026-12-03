# NetAegis AI - DHCP & Default Gateway Diagnostic Guide

When diagnosing host address assignment and gateway reachability:
1. **Subnet Membership**: Ensure the client IP and configured default gateway share the exact same network prefix and subnet mask.
2. **DHCP Scope Exclusions**: Check that static router interfaces and server IPs within the DHCP pool range are explicitly listed under `ip dhcp excluded-address`.
3. **DHCP Relay**: If clients and the DHCP server reside in different VLANs, ensure `ip helper-address <server-ip>` is configured on the router client-facing sub-interface.
4. **Interface Operational Status**: Ensure the gateway interface or 802.1Q sub-interface is `up/up` and not in `administratively down` state.
