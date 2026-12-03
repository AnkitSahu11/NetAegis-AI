# NetAegis AI - Access Control List (ACL) Diagnostic Guide

When troubleshooting Cisco IOS Standard and Extended ACLs:
1. **Rule Sequence & Placement**: Standard ACLs (1-99) filter on source IP only; place as close to destination as possible. Extended ACLs (100-199) filter on source, destination, protocol, and port; place as close to traffic source as possible.
2. **Implicit Deny**: Remember that every Cisco ACL ends with an invisible `deny ip any any`. If a protocol is not explicitly permitted, it is dropped.
3. **Directionality**: Verify whether the access-group is applied `in` or `out` relative to the router interface forwarding plane.
4. **Wildcard Mask Inversion**: Verify that wildcard masks invert subnet bits (e.g. /24 mask `255.255.255.0` corresponds to wildcard `0.0.0.255`).
