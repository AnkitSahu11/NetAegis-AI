# NetAegis AI - Dynamic & Static Routing Diagnostic Guide

When analyzing Layer 3 routing anomalies:
1. **Gateway of Last Resort**: Check `show ip route` to confirm a default static route (`ip route 0.0.0.0 0.0.0.0 <next-hop>`) exists for unclassified internet traffic.
2. **OSPF Adjacencies**: Verify matching Area IDs, Hello/Dead timers, subnet masks on transit links, and that all transit interfaces are declared under `network` statements or interface commands.
3. **Recursive Next-Hop**: Ensure static route next-hop IP addresses are directly reachable in the ARP/routing table.
4. **Interface Status**: Verify that routing peer transit interfaces are not shut down.
