// Portfolio extension — offline inspection of published excerpts, not a simulator.
// It lists saved routes, OSPF statements and ACL attachment points. It cannot
// verify runtime state, adjacency, traffic filtering or complete configuration.
import { readFileSync } from "node:fs";

function inspectIos(text) {
  const lines = text.split(/\r?\n/).map(s => s.trim());
  const result = { staticRoutes: [], ospfNetworks: [], ospfProcesses: [], interfaces: [], aclRules: [], aclBindings: [] };
  let iface = "";
  for (const line of lines) {
    if (!line || line.startsWith("!")) { if (line.startsWith("!")) iface = ""; continue; }
    if (line.startsWith("interface ")) {
      iface = line.slice("interface ".length);
      result.interfaces.push(iface);
    } else if (line.startsWith("ip route ")) { result.staticRoutes.push(line); iface = ""; }
    else if (line.startsWith("router ospf ")) { result.ospfProcesses.push(line); iface = ""; }
    else if (/^network \S+ \S+ area \S+$/.test(line)) result.ospfNetworks.push(line);
    else if (line.startsWith("access-list ")) { result.aclRules.push(line); iface = ""; }
    else if (line.startsWith("ip access-group ")) {
      const [, , id, direction] = line.split(/\s+/);
      result.aclBindings.push({ interface: iface || "(not identified)", id, direction });
    }
  }
  return result;
}

const paths = [
  "configs/part1-static-routing.ios",
  "configs/part2-ospf.ios",
  "configs/part3-vlan-acl.ios"
];
for (const path of paths) {
  const data = readFileSync(new URL("../" + path, import.meta.url), "utf8");
  console.log(path, JSON.stringify(inspectIos(data), null, 2));
}
