# Network troubleshooting and acceptance plan

The saved configurations were reviewed offline. These scenarios describe observed configuration and proposed diagnostic steps, not newly executed tests or resolved support tickets.

## Static routing
Check host addresses and default gateways, interface status, directly connected networks and reciprocal static routes. The saved Part 1 routes use the transit network 172.16.3.0/24. Test both directions with ICMP and traceroute in Packet Tracer. ICMP success alone does not establish HTTP/HTTPS filtering. Verify ACL 101 counters and use a functioning authorized application endpoint before drawing application-layer conclusions.

## OSPF
Part 2 uses process 1, area 0, two transit networks and three LANs. Check interface status, masks, OSPF neighbors, area consistency and learned routes. Expected adjacencies are A–B and B–C; no direct A–C link exists. Validate with show ip ospf neighbor and show ip route. Saved OSPF statements are not proof of FULL adjacency.

## ACL 110 direction
Router-B applies ACL 110 outbound on G0/1 and G0/2. The B-to-C path exits G0/2 and matches the first deny. The C-to-B path enters G0/2 but exits G0/0 toward B's LAN; neither of the two outbound filters is on that path. The second deny statement therefore does not by itself establish reciprocal isolation. This is a configuration-path inference, not a packet test. Verify both directions separately, check counters and design a lab-only correction with the intended policy in mind.

## VLAN and trunk
Part 3 uses Switch.A F0/6 trunk, VLAN 1 native and VLAN 2 tagged on Router.A. Confirm VLAN membership, trunk state, native VLAN agreement and router subinterfaces. Host A/B/C use the VLAN 1 subnet, Host D and Host E use VLAN 2. F0/5 is configured for VLAN 2 but no link is recorded there. Test local same-VLAN communication, then gateway reachability and approved inter-VLAN traffic.

## ACL 120 direction and endpoint identity
ACL 120 is inbound on G0/0.2, so it inspects traffic entering the router from VLAN 2, not VLAN 1 traffic routed out toward VLAN 2. The permit entries reference Host A as source and 10.1.2.1 as destination. The saved IP inventory identifies 10.1.2.1 as Host D (PC); Host E is the server at 10.1.2.2. Validate the intended destination before proposing changes. The ACL is stateless; test request and response paths and do not claim HTTPS or SQL access based solely on port rules. No TCP/1433 listener was verified.

## Verification sequence
1. Confirm topology and physical/interface state.
2. Validate endpoint addressing and default gateway.
3. Verify VLANs/trunks and routing.
4. Trace the traffic direction through the relevant ACL and inspect counters.
5. Test permitted and prohibited flows using suitable lab endpoints.
6. Save corrected configurations only after validation and record actual output.

No corrected configuration was applied, no live simulation was run, and no application reachability or packet-loss result is claimed.
