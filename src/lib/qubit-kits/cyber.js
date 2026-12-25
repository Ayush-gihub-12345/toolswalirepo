// Defensive security reference: ports, Windows event IDs, weakness and risk lists, web security headers and address blocks.
import { rows } from "./make.js";

// port | protocol | service | advice code: c close to the internet, e replace with an encrypted one, ok fine when patched
export const PORTS = rows(`
7|TCP/UDP|Echo|c
9|UDP|Discard and Wake-on-LAN|c
13|TCP|Daytime|c
17|TCP|Quote of the Day|c
19|UDP|Character Generator (CHARGEN)|c
20|TCP|FTP data|e
21|TCP|FTP control|e
22|TCP|SSH|ok
23|TCP|Telnet|e
25|TCP|SMTP mail transfer|ok
37|TCP/UDP|Time protocol|c
43|TCP|WHOIS|ok
49|TCP|TACACS+|c
53|TCP/UDP|DNS|ok
67|UDP|DHCP server|c
68|UDP|DHCP client|c
69|UDP|TFTP|c
70|TCP|Gopher|c
79|TCP|Finger|c
80|TCP|HTTP|e
88|TCP/UDP|Kerberos|c
102|TCP|Siemens S7 (ISO-TSAP)|c
110|TCP|POP3|e
111|TCP/UDP|ONC RPC portmapper|c
113|TCP|Ident|c
119|TCP|NNTP news|e
123|UDP|NTP time|ok
135|TCP|Microsoft RPC endpoint mapper|c
137|UDP|NetBIOS name service|c
138|UDP|NetBIOS datagram service|c
139|TCP|NetBIOS session service|c
143|TCP|IMAP|e
161|UDP|SNMP|c
162|UDP|SNMP traps|c
179|TCP|BGP|c
194|TCP|IRC|c
201|TCP|AppleTalk|c
264|TCP|Border Gateway Multicast Protocol|c
389|TCP/UDP|LDAP|c
427|TCP/UDP|Service Location Protocol|c
443|TCP/UDP|HTTPS and HTTP/3|ok
445|TCP|SMB file sharing|c
464|TCP/UDP|Kerberos password change|c
465|TCP|SMTP submission over TLS|ok
500|UDP|IPsec IKE|ok
502|TCP|Modbus|c
512|TCP|rexec|e
513|TCP|rlogin|e
514|UDP|Syslog|c
515|TCP|Line Printer Daemon|c
520|UDP|RIP routing|c
540|TCP|UUCP|c
546|UDP|DHCPv6 client|c
547|UDP|DHCPv6 server|c
548|TCP|Apple Filing Protocol|c
554|TCP/UDP|RTSP streaming|c
563|TCP|NNTP over TLS|ok
587|TCP|SMTP mail submission|ok
593|TCP|Microsoft RPC over HTTP|c
623|UDP|IPMI remote management|c
631|TCP/UDP|Internet Printing Protocol|c
636|TCP|LDAP over TLS|c
646|TCP/UDP|MPLS Label Distribution|c
853|TCP|DNS over TLS|ok
860|TCP|iSCSI|c
873|TCP|rsync|c
902|TCP|VMware server console|c
989|TCP|FTPS data|ok
990|TCP|FTPS control|ok
992|TCP|Telnet over TLS|ok
993|TCP|IMAP over TLS|ok
995|TCP|POP3 over TLS|ok
1080|TCP|SOCKS proxy|c
1099|TCP|Java RMI registry|c
1194|UDP|OpenVPN|ok
1214|TCP|Kazaa file sharing|c
1241|TCP|Nessus scanner|c
1311|TCP|Dell OpenManage|c
1414|TCP|IBM MQ|c
1433|TCP|Microsoft SQL Server|c
1434|UDP|SQL Server Browser|c
1521|TCP|Oracle database listener|c
1701|UDP|L2TP tunnel|ok
1720|TCP|H.323 call setup|c
1723|TCP|PPTP VPN|e
1812|UDP|RADIUS authentication|c
1813|UDP|RADIUS accounting|c
1883|TCP|MQTT|e
1900|UDP|SSDP and UPnP discovery|c
1935|TCP|RTMP live video|ok
2049|TCP/UDP|NFS file sharing|c
2082|TCP|cPanel|e
2083|TCP|cPanel over TLS|ok
2086|TCP|WHM|e
2087|TCP|WHM over TLS|ok
2181|TCP|Apache ZooKeeper|c
2222|TCP|Alternative SSH|ok
2375|TCP|Docker API without TLS|c
2376|TCP|Docker API with TLS|c
2379|TCP|etcd client|c
2380|TCP|etcd peer|c
2483|TCP|Oracle database|c
2484|TCP|Oracle database over TLS|c
3000|TCP|Development web servers and Grafana|c
3128|TCP|Squid web proxy|c
3260|TCP|iSCSI target|c
3268|TCP|Active Directory global catalog|c
3269|TCP|Global catalog over TLS|c
3306|TCP|MySQL and MariaDB|c
3389|TCP/UDP|Remote Desktop (RDP)|c
3478|UDP|STUN and TURN|ok
3690|TCP|Subversion|ok
4000|TCP|Development servers and remote desktop apps|c
4369|TCP|Erlang port mapper|c
4443|TCP|Alternative HTTPS|ok
4444|TCP|Common test and malware listener port|c
4500|UDP|IPsec NAT traversal|ok
4789|UDP|VXLAN overlay network|c
4848|TCP|GlassFish admin|c
5000|TCP|Development servers and UPnP|c
5001|TCP|iperf and NAS web access|c
5044|TCP|Logstash Beats input|c
5060|TCP/UDP|SIP internet calling|c
5061|TCP|SIP over TLS|ok
5222|TCP|XMPP client|ok
5269|TCP|XMPP server|ok
5353|UDP|Multicast DNS|c
5355|UDP|LLMNR name resolution|c
5432|TCP|PostgreSQL|c
5555|TCP|Android Debug Bridge|c
5601|TCP|Kibana|c
5671|TCP|AMQP over TLS|ok
5672|TCP|AMQP message queue|c
5683|UDP|CoAP for small devices|c
5900|TCP|VNC remote screen|c
5938|TCP/UDP|TeamViewer|ok
5984|TCP|CouchDB|c
5985|TCP|Windows Remote Management over HTTP|c
5986|TCP|Windows Remote Management over HTTPS|c
6000|TCP|X11 display|c
6379|TCP|Redis|c
6443|TCP|Kubernetes API server|c
6514|TCP|Syslog over TLS|ok
6660|TCP|IRC (alternative)|c
6667|TCP|IRC (common)|c
6881|TCP/UDP|BitTorrent|c
7000|TCP|Cassandra node traffic|c
7001|TCP|WebLogic server|c
7474|TCP|Neo4j browser|c
8000|TCP|Alternative HTTP and development servers|c
8008|TCP|Alternative HTTP|c
8009|TCP|Apache JServ Protocol|c
8080|TCP|HTTP proxy and alternative web|c
8081|TCP|Alternative web and admin consoles|c
8086|TCP|InfluxDB|c
8088|TCP|Hadoop resource manager|c
8123|TCP|ClickHouse HTTP and Home Assistant|c
8140|TCP|Puppet server|c
8200|TCP|HashiCorp Vault|c
8291|TCP|MikroTik WinBox|c
8333|TCP|Bitcoin node|ok
8443|TCP|Alternative HTTPS and admin panels|ok
8500|TCP|Consul HTTP API|c
8883|TCP|MQTT over TLS|ok
8888|TCP|Jupyter Notebook and alternative web|c
9000|TCP|SonarQube, PHP-FPM and others|c
9042|TCP|Cassandra CQL clients|c
9090|TCP|Prometheus and admin consoles|c
9092|TCP|Apache Kafka|c
9100|TCP|Raw printing (JetDirect)|c
9200|TCP|Elasticsearch HTTP|c
9300|TCP|Elasticsearch node traffic|c
9418|TCP|Git protocol|ok
9999|TCP|Assorted admin and debug services|c
10000|TCP|Webmin|c
10050|TCP|Zabbix agent|c
10051|TCP|Zabbix server|c
10250|TCP|Kubelet API|c
11211|TCP/UDP|Memcached|c
15672|TCP|RabbitMQ management|c
19132|UDP|Minecraft Bedrock server|ok
20000|TCP/UDP|DNP3 industrial control|c
25565|TCP|Minecraft Java server|ok
27015|TCP/UDP|Source engine game server|ok
27017|TCP|MongoDB|c
32400|TCP|Plex media server|ok
44818|TCP/UDP|EtherNet/IP industrial control|c
47808|UDP|BACnet building control|c
50000|TCP|SAP and DB2 services|c
51820|UDP|WireGuard VPN|ok
`).map(([port, proto, service, advice]) => ({ port: Number(port), proto, service, advice }));
export const ADVICE = {
  c: "Do not expose this to the internet. Allow it only from the computers that need it, or reach it through a VPN.",
  e: "The traffic, sometimes including passwords, is not encrypted. Move to the encrypted version and close this port.",
  ok: "Commonly open to the internet. Keep the software patched, require strong sign-in and watch the logs.",
};
/** Commands that show what is listening on a port, and that block it, on your own computer. */
export function portCommands({ port, proto }) {
  const kinds = proto.split("/");
  return [
    ["Windows: what is listening", kinds.map((k) => (k === "TCP" ? `Get-NetTCPConnection -LocalPort ${port} -State Listen` : `Get-NetUDPEndpoint -LocalPort ${port}`)).join("\n")],
    ["Linux: what is listening", `sudo ss -lnp${kinds.includes("TCP") ? "t" : ""}${kinds.includes("UDP") ? "u" : ""} 'sport = :${port}'`],
    ["Windows firewall: block incoming", kinds.map((k) => `New-NetFirewallRule -DisplayName "Block ${k} ${port}" -Direction Inbound -Protocol ${k} -LocalPort ${port} -Action Block`).join("\n")],
    ["Linux (ufw): block incoming", kinds.map((k) => `sudo ufw deny ${port}/${k.toLowerCase()}`).join("\n")],
  ];
}

// Windows security event id | what happened | what to look for
export const EVENTS = rows(`
1102|The audit log was cleared|Clearing the log is rare in normal work. Check who did it and why.
4608|Windows is starting up|Compare with planned restarts.
4609|Windows is shutting down|Compare with planned shutdowns.
4616|The system time was changed|A changed clock can hide when things happened.
4624|An account signed in successfully|Check the logon type: 3 is over the network, 10 is Remote Desktop.
4625|An account failed to sign in|Many in a short time can mean password guessing.
4634|An account was signed out|Pair with 4624 to see how long a session lasted.
4647|A user started signing out|The person chose to sign out.
4648|Sign-in was tried with explicit credentials|Seen with Run As, and when someone moves between machines.
4656|A handle to an object was requested|Needs object auditing to be on.
4657|A registry value was changed|Watch autorun and service keys.
4658|A handle to an object was closed|Follows 4656 or 4663.
4660|An object was deleted|Pair with 4663 to see which file.
4663|An attempt was made to access an object|Watch sensitive folders.
4672|Special privileges were assigned to a new sign-in|An administrator level sign-in. Expect it for admins only.
4673|A privileged service was called|Unusual callers are worth a look.
4674|An operation was tried on a privileged object|Check the account and program.
4688|A new process was created|Turn on command line logging to see what was run.
4689|A process ended|Pair with 4688.
4697|A service was installed|New services are a common way to stay on a machine.
4698|A scheduled task was created|Check what it runs and when.
4699|A scheduled task was deleted|Tasks removed soon after creation are suspicious.
4700|A scheduled task was enabled|Check the task's action.
4701|A scheduled task was disabled|Check whether a security task was stopped.
4702|A scheduled task was updated|Compare the new action with the old.
4719|The system audit policy was changed|Someone may be turning logging off.
4720|A user account was created|Confirm it was requested.
4722|A user account was enabled|Watch old or unused accounts.
4723|A user tried to change their own password|Failures may mean someone else is trying.
4724|An attempt was made to reset an account's password|Confirm with help desk records.
4725|A user account was disabled|Confirm it was planned.
4726|A user account was deleted|Confirm it was planned.
4727|A global security group was created|Check the purpose of new groups.
4728|A member was added to a global security group|Watch Domain Admins closely.
4729|A member was removed from a global security group|Confirm it was planned.
4730|A global security group was deleted|Confirm it was planned.
4731|A local security group was created|Check the purpose.
4732|A member was added to a local security group|Watch the local Administrators group.
4733|A member was removed from a local security group|Confirm it was planned.
4734|A local security group was deleted|Confirm it was planned.
4735|A local security group was changed|Check what changed.
4737|A global security group was changed|Check what changed.
4738|A user account was changed|Look for changes to flags such as password never expires.
4740|A user account was locked out|Find the computer that sent the bad passwords.
4741|A computer account was created|Unexpected computers may be attackers joining the domain.
4742|A computer account was changed|Check what changed.
4743|A computer account was deleted|Confirm it was planned.
4756|A member was added to a universal security group|Watch Enterprise Admins.
4757|A member was removed from a universal security group|Confirm it was planned.
4767|A user account was unlocked|Confirm who asked.
4768|A Kerberos ticket granting ticket was requested|Failures show bad user names or times.
4769|A Kerberos service ticket was requested|Many RC4 requests can point to Kerberoasting.
4771|Kerberos pre-authentication failed|Often a wrong password.
4776|A domain controller checked a password (NTLM)|Failures show which computer tried.
4778|A session was reconnected to a window station|Common with Remote Desktop.
4779|A session was disconnected from a window station|Common with Remote Desktop.
4798|A user's local group membership was listed|Attackers list groups while looking around.
4799|A security group's membership was listed|Watch unusual programs doing this.
4800|The workstation was locked|Useful for presence on shared machines.
4801|The workstation was unlocked|Pair with 4800.
4946|A rule was added to the Windows Firewall exception list|Check the program and port it opens.
4947|A rule was changed in the Windows Firewall exception list|Check what was widened.
4948|A rule was deleted from the Windows Firewall exception list|Check whether a block was removed.
4964|Special groups were assigned to a new sign-in|Alerts for groups you chose to watch.
5140|A network share object was accessed|Watch admin shares such as C$.
5142|A network share object was added|New shares can leak files.
5145|A network share object was checked for access|Detailed share auditing.
5156|The Filtering Platform allowed a connection|Very noisy; filter before alerting.
5157|The Filtering Platform blocked a connection|Shows what the firewall stopped.
7045|A new service was installed (System log)|Check the file path of the service.
`).map(([id, what, look]) => ({ id: Number(id), what, look }));

// CWE id | weakness | how to prevent it
export const CWES = rows(`
787|Out-of-bounds write|Use memory-safe languages or bounds-checked functions, and test with sanitizers.
79|Cross-site scripting|Escape output for where it goes, and add a Content-Security-Policy.
89|SQL injection|Use parameterised queries. Never build SQL by joining strings.
416|Use after free|Use smart pointers or a memory-safe language, and run address sanitizers.
78|OS command injection|Avoid the shell; pass arguments as a list.
20|Improper input validation|Check type, length and range on the server against an allow list.
125|Out-of-bounds read|Check every index and length before reading.
22|Path traversal|Resolve the full path and check it stays inside the allowed folder.
352|Cross-site request forgery|Use anti-CSRF tokens and SameSite cookies.
434|Unrestricted upload of dangerous file types|Check type by content, rename files and store them where nothing runs.
862|Missing authorization|Check permission on every request on the server.
476|NULL pointer dereference|Check pointers and use types that cannot be empty.
287|Improper authentication|Use a tested sign-in library and multi-factor authentication.
190|Integer overflow or wraparound|Check arithmetic limits, especially before allocating memory.
502|Deserialization of untrusted data|Use plain data formats such as JSON and validate the shape.
77|Command injection|Never put user text into a command string.
119|Buffer errors in memory operations|Use safe libraries and compiler protections.
798|Use of hard-coded credentials|Keep secrets in a secrets manager, not in code.
918|Server-side request forgery|Allow only listed destinations and block internal addresses.
306|Missing authentication for a critical function|Require sign-in for every sensitive action.
362|Race condition|Use locks or atomic operations around shared state.
269|Improper privilege management|Give each account only what it needs.
94|Code injection|Do not evaluate text as code.
863|Incorrect authorization|Test that one user cannot reach another's data.
276|Incorrect default permissions|Set tight permissions at install time.
`).map(([id, name, fix]) => ({ id: Number(id), name, fix }));

// list | code | risk | how to reduce it
export const OWASP = rows(`
web|A01|Broken access control|Deny by default and check ownership of every record on the server.
web|A02|Cryptographic failures|Encrypt data in transit and at rest with current algorithms.
web|A03|Injection|Use parameterised interfaces and validate input.
web|A04|Insecure design|Threat model early and design limits into the feature.
web|A05|Security misconfiguration|Harden defaults, remove unused features and automate the setup.
web|A06|Vulnerable and outdated components|Keep an inventory of dependencies and update them.
web|A07|Identification and authentication failures|Use multi-factor sign-in and limit guessing.
web|A08|Software and data integrity failures|Verify signatures and protect the build pipeline.
web|A09|Security logging and monitoring failures|Log sign-ins and failures, and alert on them.
web|A10|Server-side request forgery|Allow list outgoing requests.
api|API1|Broken object level authorization|Check that the caller owns the object in every request.
api|API2|Broken authentication|Protect tokens, expire them and limit attempts.
api|API3|Broken object property level authorization|Return and accept only the fields the caller may see or change.
api|API4|Unrestricted resource consumption|Set limits on rate, size and cost.
api|API5|Broken function level authorization|Check the role for every operation, especially admin ones.
api|API6|Unrestricted access to sensitive business flows|Detect and slow automated abuse of purchases, bookings and sign-ups.
api|API7|Server side request forgery|Validate and restrict any URL the API fetches.
api|API8|Security misconfiguration|Harden every layer and turn off verbose errors.
api|API9|Improper inventory management|Know every API version and host, and retire old ones.
api|API10|Unsafe consumption of APIs|Treat data from other services as untrusted.
`).map(([list, code, name, fix]) => ({ list, code, name, fix }));

// header | what it does | a sensible value
export const HEADERS = rows(`
Strict-Transport-Security|Tells the browser to use HTTPS only for this site.|max-age=31536000; includeSubDomains
Content-Security-Policy|Limits where scripts, styles and frames may come from.|default-src 'self'; object-src 'none'; frame-ancestors 'none'
X-Content-Type-Options|Stops the browser guessing a file's type.|nosniff
X-Frame-Options|Stops other sites putting the page in a frame.|DENY
Referrer-Policy|Controls how much of the address is passed to other sites.|strict-origin-when-cross-origin
Permissions-Policy|Turns browser features such as the camera on or off.|camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy|Keeps other windows from reaching into the page.|same-origin
Cross-Origin-Embedder-Policy|Requires embedded files to allow being embedded.|require-corp
Cross-Origin-Resource-Policy|Says who may load a file.|same-origin
Cache-Control|Keeps private pages out of shared caches.|no-store
Set-Cookie|Protects session cookies with flags.|id=abc; Secure; HttpOnly; SameSite=Lax; Path=/
Access-Control-Allow-Origin|Lets a named other site read responses.|https://app.example.com
X-Permitted-Cross-Domain-Policies|Blocks old plug-in cross-domain files.|none
Clear-Site-Data|Wipes cookies and storage at sign-out.|"cache", "cookies", "storage"
`).map(([name, does, value]) => ({ name, does, value }));

export const ip4 = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
export function cidr(bits) {
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0, total = 2 ** (32 - bits);
  return { mask: ip4(mask), wildcard: ip4(~mask >>> 0), total, hosts: bits >= 31 ? total : total - 2, in24: bits >= 24 ? 2 ** (bits - 24) : 0 };
}
