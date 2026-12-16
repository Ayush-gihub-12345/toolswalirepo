// Reference lists for the network tools. Compact "a|b|c" rows are turned into objects once.
const rows = (text, keys) => text.trim().split("\n").map((l) => Object.fromEntries(l.split("|").map((v, i) => [keys[i], v.trim()])));

// port | protocol | service | what it is for
export const PORTS = rows(`
20|TCP|FTP data|File transfer (data channel)
21|TCP|FTP|File transfer (control)
22|TCP|SSH|Secure remote login, SFTP and SCP
23|TCP|Telnet|Unencrypted remote login (avoid)
25|TCP|SMTP|Sending email between servers
53|TCP/UDP|DNS|Domain name lookups
67|UDP|DHCP server|Gives devices their IP address
68|UDP|DHCP client|Receives the IP address from DHCP
69|UDP|TFTP|Simple file transfer, network boot
80|TCP|HTTP|Web pages (not encrypted)
110|TCP|POP3|Downloading email
119|TCP|NNTP|Usenet news
123|UDP|NTP|Clock synchronisation
135|TCP|MS RPC|Windows remote procedure calls
137|UDP|NetBIOS name|Windows name service
139|TCP|NetBIOS session|Older Windows file sharing
143|TCP|IMAP|Reading email on the server
161|UDP|SNMP|Network device monitoring
162|UDP|SNMP trap|Alerts from network devices
179|TCP|BGP|Routing between networks
389|TCP/UDP|LDAP|Directory services
443|TCP/UDP|HTTPS|Encrypted web (UDP is HTTP/3 over QUIC)
445|TCP|SMB|Windows file sharing
465|TCP|SMTPS|Email sending over TLS
500|UDP|IKE|IPsec VPN key exchange
514|UDP|Syslog|System log messages
515|TCP|LPD|Network printing
520|UDP|RIP|Routing information protocol
543|TCP|Kerberos login|Remote login with Kerberos
546|UDP|DHCPv6 client|IPv6 address assignment
547|UDP|DHCPv6 server|IPv6 address assignment
548|TCP|AFP|Apple file sharing
554|TCP/UDP|RTSP|Streaming video, IP cameras
587|TCP|SMTP submission|Sending email from a mail app
631|TCP/UDP|IPP / CUPS|Internet printing
636|TCP|LDAPS|LDAP over TLS
873|TCP|rsync|File synchronisation
989|TCP|FTPS data|FTP over TLS (data)
990|TCP|FTPS|FTP over TLS (control)
993|TCP|IMAPS|Email reading over TLS
995|TCP|POP3S|Email download over TLS
1080|TCP|SOCKS|Proxy
1194|UDP|OpenVPN|VPN
1433|TCP|SQL Server|Microsoft SQL Server database
1521|TCP|Oracle DB|Oracle database
1701|UDP|L2TP|VPN tunnelling
1723|TCP|PPTP|Old VPN protocol
1812|UDP|RADIUS|Network login and Wi-Fi authentication
1883|TCP|MQTT|Internet-of-things messages
1900|UDP|SSDP / UPnP|Finding devices on the local network
2049|TCP/UDP|NFS|Unix network file sharing
2082|TCP|cPanel|Hosting control panel
2181|TCP|ZooKeeper|Cluster coordination
2375|TCP|Docker|Docker API (unencrypted, keep closed)
2376|TCP|Docker TLS|Docker API over TLS
3000|TCP|Dev servers|Common port for Node, React and Rails dev servers
3306|TCP|MySQL|MySQL / MariaDB database
3389|TCP|RDP|Windows Remote Desktop
3478|UDP|STUN / TURN|WebRTC connection help
4000|TCP|Dev servers|Common development port
4443|TCP|Alt HTTPS|Alternative HTTPS
5000|TCP|Dev servers|Flask and other dev servers
5060|TCP/UDP|SIP|Voice over IP calls
5061|TCP|SIPS|SIP over TLS
5173|TCP|Vite|Vite dev server
5222|TCP|XMPP|Chat protocol
5353|UDP|mDNS|Local name discovery (Bonjour)
5432|TCP|PostgreSQL|PostgreSQL database
5672|TCP|AMQP|RabbitMQ messaging
5900|TCP|VNC|Remote desktop
5985|TCP|WinRM HTTP|Windows remote management
5986|TCP|WinRM HTTPS|Windows remote management over TLS
6379|TCP|Redis|Redis database and cache
6443|TCP|Kubernetes API|Kubernetes control plane
6667|TCP|IRC|Internet relay chat
8000|TCP|Alt HTTP|Common dev and web port
8080|TCP|HTTP alt|Proxies and alternative web servers
8443|TCP|HTTPS alt|Alternative HTTPS
8883|TCP|MQTT TLS|MQTT over TLS
9000|TCP|Misc web|PHP-FPM, SonarQube and others
9090|TCP|Prometheus|Monitoring
9092|TCP|Kafka|Kafka broker
9200|TCP|Elasticsearch|Search engine API
9418|TCP|Git|Git protocol
10000|TCP|Webmin|Server administration
11211|TCP/UDP|Memcached|Cache server
25565|TCP|Minecraft|Minecraft server
27017|TCP|MongoDB|MongoDB database
51820|UDP|WireGuard|VPN
`, ["port", "proto", "name", "about"]).map((r) => ({ ...r, port: Number(r.port) }));

// code | name | what it means
export const HTTP_STATUS = rows(`
100|Continue|The server got the start of the request; keep sending the rest.
101|Switching Protocols|The server agrees to switch protocol, for example to WebSocket.
102|Processing|The server is still working on a long request.
103|Early Hints|Hints about files to preload while the real answer is prepared.
200|OK|The request worked.
201|Created|The request worked and something new was created.
202|Accepted|The request was accepted but is not finished yet.
203|Non-Authoritative Information|The answer was changed by a proxy on the way.
204|No Content|It worked and there is nothing to send back.
205|Reset Content|It worked; the page should clear its form.
206|Partial Content|Only the part of the file you asked for (a range) was sent.
300|Multiple Choices|There are several possible answers; pick one.
301|Moved Permanently|The address changed for good. Update bookmarks and links.
302|Found|The address is temporarily somewhere else.
303|See Other|Get the result from another address with GET.
304|Not Modified|Your cached copy is still current.
307|Temporary Redirect|Temporarily somewhere else; repeat the same method there.
308|Permanent Redirect|Moved for good; repeat the same method there.
400|Bad Request|The server could not understand the request.
401|Unauthorized|You need to sign in or send valid credentials.
402|Payment Required|Reserved for payments; used by some APIs.
403|Forbidden|The server understood you but will not allow it.
404|Not Found|Nothing exists at this address.
405|Method Not Allowed|This address does not accept that method (GET, POST...).
406|Not Acceptable|The server cannot produce a format you accept.
407|Proxy Authentication Required|The proxy needs you to sign in first.
408|Request Timeout|The server waited too long for the request.
409|Conflict|The request clashes with the current state, such as an edit conflict.
410|Gone|It used to exist and has been removed for good.
411|Length Required|The request needs a Content-Length header.
412|Precondition Failed|A condition in your request headers was not met.
413|Content Too Large|The request body is bigger than the server allows.
414|URI Too Long|The address is too long for the server.
415|Unsupported Media Type|The server does not accept that file or data type.
416|Range Not Satisfiable|The requested byte range is outside the file.
417|Expectation Failed|The server cannot meet the Expect header.
418|I'm a teapot|A joke status from 1998; the server refuses to brew coffee.
421|Misdirected Request|The request went to a server that cannot answer it.
422|Unprocessable Content|The data is well formed but fails validation.
423|Locked|The resource is locked.
425|Too Early|The server will not risk replaying an early request.
426|Upgrade Required|Switch to a newer protocol and try again.
428|Precondition Required|The request must be conditional.
429|Too Many Requests|You are sending requests too fast; slow down.
431|Request Header Fields Too Large|The headers are too big.
451|Unavailable For Legal Reasons|Blocked because of a legal demand.
500|Internal Server Error|The server hit an unexpected problem.
501|Not Implemented|The server does not support this feature or method.
502|Bad Gateway|A gateway or proxy got a bad answer from the server behind it.
503|Service Unavailable|The server is overloaded or down for maintenance.
504|Gateway Timeout|A gateway or proxy waited too long for the server behind it.
505|HTTP Version Not Supported|The server does not support that HTTP version.
507|Insufficient Storage|The server has no room to store the request.
508|Loop Detected|The server found an endless loop.
511|Network Authentication Required|Sign in to the network first, as on a hotel or airport Wi-Fi.
520|Unknown Error (Cloudflare)|Cloudflare got an empty or unexpected answer from the origin server.
521|Web Server Is Down (Cloudflare)|The origin server refused Cloudflare's connection.
522|Connection Timed Out (Cloudflare)|Cloudflare could not connect to the origin in time.
523|Origin Is Unreachable (Cloudflare)|Cloudflare cannot reach the origin server.
524|A Timeout Occurred (Cloudflare)|The origin did not answer in time.
525|SSL Handshake Failed (Cloudflare)|Cloudflare could not make a secure connection to the origin.
526|Invalid SSL Certificate (Cloudflare)|The origin's certificate is not valid.
`, ["code", "name", "about"]).map((r) => ({ ...r, code: Number(r.code) }));
