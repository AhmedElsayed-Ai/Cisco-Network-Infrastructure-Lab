# Offline configuration inspection

Run from a clone with Node.js 18 or later:

```sh
node scripts/inspect-ios-configs.mjs
```

This JavaScript utility was added during the portfolio review. Its pure parser was exercised against the exact three published IOS excerpts: six assertions passed (two static routes, ACL 101 outbound, three OSPF process declarations, seven OSPF network statements, two outbound ACL 110 bindings, and ACL 120 inbound on G0/0.2). The Node command-line wrapper has not been run in Packet Tracer and this script is not a full IOS parser. It neither validates connectivity nor changes devices. The original configuration language remains Cisco IOS CLI.

See [configuration-path troubleshooting](troubleshooting-runbook.md) for interpretation of ACL direction.
