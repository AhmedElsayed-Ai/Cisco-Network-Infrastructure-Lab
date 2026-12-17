# Cisco Network Infrastructure & Security Lab

**Ahmed Elsayed · triOS College · Academic Cisco Packet Tracer lab**

[Ahmed Elsayed — Personal Website & Technical Portfolio](https://ahmedelsayed-ai.github.io/AhmedElsayed-Ai/)

A three-part network infrastructure case study demonstrating IPv4 addressing, static routing, dynamic OSPF routing, VLAN segmentation, router-on-a-stick and extended access control lists. The portfolio emphasizes troubleshooting the forwarding path, not simply entering configuration commands.

## Project at a glance

| 3 Packet Tracer simulations | 6 router instances | 6 switch instances | 10 endpoints |
| :---: | :---: | :---: | :---: |
| 19 data links | 2 static routes | OSPF Area 0 | 3 extended ACLs |

Device counts are totals across three separate simulations, not a single enterprise deployment. All three original Packet Tracer 9.0 files were decoded and reviewed offline.

**Technologies:** Cisco IOS · Packet Tracer · IPv4 · Static Routing · OSPF · IEEE 802.1Q · VLANs · Inter-VLAN Routing · Extended ACLs · Network Troubleshooting

## Part 1 — Static routing and extended ACL

```mermaid
flowchart LR
    A["Host A / LAN 172.16.1.0/24"] --- SA["Switch A"]
    SA --- RA["Router A"]
    RA ---|"172.16.3.0/24 transit"| RB["Router B"]
    RB --- SB["Switch B"]
    SB --- B["Host B / LAN 172.16.2.0/24"]
```

### Saved IPv4 configuration

| Device / interface | Address or role |
| --- | --- |
| Router A G0/0 | 172.16.1.254/24 |
| Router A G0/1 | 172.16.3.1/24 |
| Router B G0/0 | 172.16.2.254/24 |
| Router B G0/1 | 172.16.3.254/24 |
| Router A static route | 172.16.2.0/24 via 172.16.3.254 |
| Router B static route | 172.16.1.0/24 via 172.16.3.1 |

The saved ACL 101 denies TCP destination ports 80 and 443 from 172.16.1.1 to 172.16.2.1, then permits other IP traffic. It is applied outbound on Router A G0/1.

### Troubleshooting focus

A working static route and a correct ACL rule are different acceptance criteria. Verify local addressing, connected networks and reciprocal routes first, then test ICMP and the intended application protocols separately. A failed HTTP request alone does not prove an ACL blocked it: the destination must also provide the service.

[Selected original static routing and ACL configuration](configs/part1-static-routing.ios)

## Part 2 — OSPF dynamic routing and network isolation

```mermaid
flowchart TD
    RA["Router A"] ---|"192.168.10.0/24"| RB["Router B"]
    RB ---|"192.168.20.0/24"| RC["Router C"]
    RA --- SA["Switch A"] --- HA["Host A / 192.168.1.0/24"]
    RB --- SB["Switch B"] --- HB["Host B / 192.168.2.0/24"]
    RC --- SC["Switch C"] --- HC["Host C / 192.168.3.0/24"]
```

### Saved addressing and routing

| Router | LAN gateway | Transit addresses |
| --- | --- | --- |
| Router A | 192.168.1.254/24 | 192.168.10.1/24 |
| Router B | 192.168.2.254/24 | 192.168.10.254/24 and 192.168.20.1/24 |
| Router C | 192.168.3.254/24 | 192.168.20.254/24 |

All three routers have OSPF process 1 configured, with the applicable connected networks advertised in Area 0. The physical topology is linear (A–B–C), not a full mesh.

ACL 110 on Router B includes two explicit deny rules between the 192.168.2.0/24 and 192.168.3.0/24 networks followed by permit ip any any. It is applied outbound on G0/1 and G0/2.

### Configuration review: asymmetric ACL placement

From the saved topology, the B-to-C forwarding path exits Router B G0/2 and encounters ACL 110. The C-to-B path enters G0/2 but exits G0/0, where this outbound ACL is not applied. Consequently, the presence of two reciprocal deny statements does not establish bidirectional enforcement.

This is an evidence-based configuration inference. No new simulation or packet test was performed; an actual fix has not been claimed. Validate neighbor states, routing tables, ACL counters and both traffic directions before changing the policy.

[Selected original OSPF and ACL configuration](configs/part2-ospf.ios)

## Part 3 — VLANs, router-on-a-stick and application-port policy

```mermaid
flowchart TD
    R["Router A / G0/0.1 and G0/0.2"] ---|"802.1Q / native VLAN 1"| S["Switch A / F0/6 trunk"]
    S --- V1["VLAN 1 / 10.1.1.0/24 / Hosts A, B, C"]
    S --- V2["VLAN 2 / 10.1.2.0/24 / Host D and Server E"]
```

| Component | Saved configuration |
| --- | --- |
| Switch A F0/4, F0/5, F0/7 | Access VLAN 2 (F0/5 has no recorded link) |
| Switch A F0/6 | Trunk |
| Router G0/0.1 | dot1Q 1 native; gateway 10.1.1.254/24 |
| Router G0/0.2 | dot1Q 2; gateway 10.1.2.254/24; ACL 120 inbound |
| Host A | 10.1.1.1 |
| Host D | 10.1.2.1 (PC) |
| Host E | 10.1.2.2 (server) |

ACL 120 contains TCP permit entries from Host A to 10.1.2.1 on destination ports 443 and 1433, a deny rule for other IP traffic to 10.1.2.1, and a final general permit.

### Configuration review: traffic direction and destination identity

The ACL is applied inbound on the VLAN 2 router subinterface. This inspects packets entering the router from VLAN 2 rather than packets leaving the router toward VLAN 2. The selected destination is Host D, not Server E. Confirm the intended destination, service availability and direction of the access policy before modifying it.

These findings demonstrate how to read a forwarding path and identify configuration inconsistencies. They do not prove a previously resolved incident, working SQL service, or successful HTTPS connectivity.

[Selected original VLAN and ACL configuration](configs/part3-vlan-acl.ios)

## Network troubleshooting methodology

| Layer / scenario | Diagnostic focus | Proposed acceptance test |
| --- | --- | --- |
| Physical and interface | Cabling, interface state, speed and link | Expected interfaces operational |
| IPv4 connectivity | Address, subnet, gateway, local route | Reach local gateway |
| Static routing | Next hop and reciprocal path | Verify both directions |
| OSPF | Neighbor status, area, advertised networks | Expected adjacency and routes |
| VLAN and trunk | Access ports, native VLAN, tagged frames | Correct same-VLAN and inter-VLAN flows |
| ACL filtering | Rule order, direction, endpoint and counters | Allowed and denied flows separately |
| Application connectivity | Destination listener and transport port | Authorized application response |

The original Packet Tracer command history includes strings such as:

```text
show ip interface brief
show ip route
show ip ospf neighbor
show vlan brief
show interfaces trunk
show access-lists
show running-config
ping 172.16.3.254
```

These are retained command strings, not successful output transcripts. Parts 1 and 2 share command history, so the presence of a string does not establish it was run in the current saved topology.

[Full troubleshooting runbook](docs/troubleshooting-runbook.md) · [Observed CLI command strings](evidence/observed-cli-commands.txt)

## Offline configuration inspection

[JavaScript inspection utility](scripts/inspect-ios-configs.mjs) · [Usage and six offline assertions](docs/offline-inspection.md). The new utility lists saved IOS configuration entries, not live device state.

## Repository structure and evidence

- [Part 1 — Static routing and ACL](configs/part1-static-routing.ios)
- [Part 2 — OSPF and ACL](configs/part2-ospf.ios)
- [Part 3 — VLAN and ACL](configs/part3-vlan-acl.ios)
- [Source inventory](docs/source-inventory.md)
- [Troubleshooting and acceptance plan](docs/troubleshooting-runbook.md)
- [Observed CLI command strings](evidence/observed-cli-commands.txt)

The diagrams are logical reconstructions of the saved links. The configuration excerpts preserve the original addressing, interface settings, routing statements and ACL placement; authentication-related lines are omitted. They are deliberately not complete deployment scripts.

## Skills demonstrated

Network infrastructure configuration, IPv4 addressing, static routing, OSPF configuration, VLAN and 802.1Q trunking, extended ACL analysis, forwarding-path troubleshooting, evidence interpretation and technical documentation.

## Evidence limitations

This is academic simulation work. No new Packet Tracer simulation, adjacency verification, connectivity test or configuration correction was performed during portfolio preparation. Original .pkt files and decoded full XML are withheld because they contain authentication-related settings. The public repository does not claim measured latency, throughput, packet loss, security-policy enforcement, or real-world network availability.

## Languages, tools and evidence status

**Languages and file formats:** Cisco IOS CLI configuration, JavaScript (offline analysis utility), Mermaid, Markdown.

Three saved Packet Tracer simulations are represented by selected original configuration excerpts and command-history strings. Six offline assertions passed against the published excerpts; no live simulator packet tests were performed. The JavaScript utility was added during review.
