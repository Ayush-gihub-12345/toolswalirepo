// The tools on QubitTools (qubittools.bookqubit.com), laid out like iLovePDF. Every tool runs in the visitor's browser:
// files are never uploaded. `icon` is a name from components/Icon, `tone` the card colour.
export const TOOL_CATEGORIES = [
  { id: "pdf", label: "PDF", about: "Merge, split, compress and edit PDFs" },
  { id: "image", label: "Image", about: "Compress, resize and convert pictures" },
  { id: "text", label: "Text", about: "Count, clean and convert text" },
  { id: "utility", label: "Utilities", about: "JSON, Base64, QR codes and passwords" },
  { id: "share", label: "Share", about: "Send files and links without an account" },
  { id: "network", label: "Network", about: "Speed, IP, DNS and subnet tools" },
];

export const QUBIT_TOOLS = [
  { id: "merge-pdf", cat: "pdf", name: "Merge PDF", about: "Combine PDFs in the order you want.", icon: "layers", tone: "#e5484d", keywords: "join combine" },
  { id: "split-pdf", cat: "pdf", name: "Split PDF", about: "Pull out pages, or split into one file per page.", icon: "layers", tone: "#f26a1b", keywords: "extract pages separate" },
  { id: "compress-pdf", cat: "pdf", name: "Compress PDF", about: "Shrink a PDF to a size you can email.", icon: "zap", tone: "#0e9f6e", keywords: "reduce size smaller" },
  { id: "rotate-pdf", cat: "pdf", name: "Rotate PDF", about: "Turn all or some pages the right way up.", icon: "refresh", tone: "#8b5cf6", keywords: "turn flip" },
  { id: "remove-pages", cat: "pdf", name: "Remove pages", about: "Delete the pages you do not need.", icon: "x", tone: "#dc2626", keywords: "delete" },
  { id: "number-pages", cat: "pdf", name: "Add page numbers", about: "Number every page, your way.", icon: "hash", tone: "#2563eb", keywords: "pagination footer" },
  { id: "watermark-pdf", cat: "pdf", name: "Watermark PDF", about: "Stamp text across every page.", icon: "penSquare", tone: "#0891b2", keywords: "stamp confidential draft" },
  { id: "jpg-to-pdf", cat: "pdf", name: "Image to PDF", about: "Put JPG, PNG or WebP pictures into one PDF.", icon: "palette", tone: "#d97706", keywords: "jpg png picture photo" },
  { id: "pdf-to-jpg", cat: "pdf", name: "PDF to JPG", about: "Save every page as a sharp image.", icon: "eye", tone: "#c026d3", keywords: "image picture convert" },
  { id: "compress-image", cat: "image", name: "Compress image", about: "Smaller JPG, PNG and WebP, same look.", icon: "zap", tone: "#16a34a", keywords: "reduce size optimize" },
  { id: "resize-image", cat: "image", name: "Resize image", about: "Set exact pixels, or scale by percent.", icon: "grid", tone: "#e5484d", keywords: "scale dimensions" },
  { id: "convert-image", cat: "image", name: "Convert image", about: "Switch between JPG, PNG and WebP.", icon: "switch", tone: "#7c3aed", keywords: "format jpeg webp png" },
  { id: "rotate-image", cat: "image", name: "Rotate and flip image", about: "Rotate by 90° steps, or mirror a picture.", icon: "refresh", tone: "#ea580c", keywords: "mirror turn" },
  { id: "word-counter", cat: "text", name: "Word counter", about: "Words, characters, sentences and reading time.", icon: "feather", tone: "#6366f1", keywords: "count characters length" },
  { id: "case-converter", cat: "text", name: "Case converter", about: "UPPER, Title, camelCase, snake_case and more.", icon: "languages", tone: "#f59e0b", keywords: "uppercase lowercase" },
  { id: "line-tools", cat: "text", name: "Sort and dedupe lines", about: "Sort, reverse and remove duplicate lines.", icon: "list", tone: "#0ea5e9", keywords: "duplicates unique alphabetical" },
  { id: "json-formatter", cat: "utility", name: "JSON formatter", about: "Beautify, minify and validate JSON.", icon: "gauge", tone: "#10b981", keywords: "pretty print validate" },
  { id: "base64", cat: "utility", name: "Base64 and URL encoder", about: "Encode and decode Base64 or URL text.", icon: "switch", tone: "#8b5cf6", keywords: "decode encode percent" },
  { id: "qr-code", cat: "utility", name: "QR code generator", about: "Make a QR code for a link or text.", icon: "grid", tone: "#111827", keywords: "link url scan" },
  { id: "send-files", cat: "share", name: "Send files (device to device)", about: "Send files to another device with a 6-digit code. No account, and files are never stored.", icon: "share", tone: "#0ea5e9", keywords: "send anywhere transfer share p2p webrtc airdrop", privacy: "Your files go straight from device to device and are never stored here. This site only holds an encrypted connection note for ten minutes, keyed by your code." },
  { id: "url-shortener", cat: "share", name: "URL shortener", about: "Make short links that live in your browser. No server, no account.", icon: "external", tone: "#0ea5e9", keywords: "short link shorten url bitly tinyurl redirect", privacy: "Your links stay in this browser. Nothing is uploaded." },
  { id: "speed-test", cat: "network", name: "Speed test", about: "Check your download, upload and delay, like fast.com.", icon: "gauge", tone: "#16a34a", keywords: "fast.com speedtest internet bandwidth mbps broadband wifi", privacy: "Uses Cloudflare's speed servers for a few seconds, so it uses some of your data. Nothing about you is stored." },
  { id: "my-ip", cat: "network", name: "What is my IP", about: "See your public IP address and approximate location.", icon: "globe", tone: "#0ea5e9", keywords: "ip address location isp vpn", privacy: "This page shows your own IP address back to you. It is not stored." },
  { id: "ping-test", cat: "network", name: "Ping test", about: "Measure delay, jitter and lost packets to a server.", icon: "clock", tone: "#f59e0b", keywords: "latency lag jitter packet loss gaming", privacy: "The test sends tiny requests to this site or to Cloudflare. Nothing is stored." },
  { id: "network-info", cat: "network", name: "Network info", about: "Online status, connection type and what your browser knows.", icon: "info", tone: "#6366f1", keywords: "online offline wifi 4g effective type downlink" },
  { id: "subnet-calculator", cat: "network", name: "Subnet calculator", about: "Network, broadcast, hosts and masks from an IP and prefix.", icon: "grid", tone: "#8b5cf6", keywords: "cidr netmask ipv4 hosts wildcard split" },
  { id: "ip-converter", cat: "network", name: "IP address converter", about: "Switch between dotted, number, hex, binary and IPv6.", icon: "gitCompare", tone: "#e5484d", keywords: "ipv4 ipv6 decimal hex binary reverse dns expand compress" },
  { id: "mac-address", cat: "network", name: "MAC address formatter", about: "Reformat a MAC address, read its flags, or make a random one.", icon: "hash", tone: "#0891b2", keywords: "mac oui ethernet hardware address format" },
  { id: "dns-lookup", cat: "network", name: "DNS lookup", about: "Look up A, MX, TXT, NS and other records for a domain.", icon: "search", tone: "#2563eb", keywords: "dns records mx txt nameserver domain dig nslookup", privacy: "The domain you type is sent to this site and on to Cloudflare's public DNS resolver. It is not stored." },
  { id: "port-lookup", cat: "network", name: "Port number lookup", about: "Find what a network port is used for.", icon: "list", tone: "#d97706", keywords: "tcp udp port ssh http database service" },
  { id: "http-status", cat: "network", name: "HTTP status codes", about: "What 404, 301, 500 and the rest of the codes mean.", icon: "flag", tone: "#dc2626", keywords: "http error 404 500 redirect response code status" },
  { id: "url-parser", cat: "network", name: "URL parser", about: "Split a web address into parts and edit its query.", icon: "external", tone: "#7c3aed", keywords: "url query string parameters host path fragment" },
  { id: "transfer-time", cat: "network", name: "Download time calculator", about: "How long a file takes at a given speed.", icon: "clock", tone: "#059669", keywords: "file size download upload mbps bandwidth estimate" },
  { id: "connection-test", cat: "network", name: "Connection test", about: "Can your network connect device to device? Checks STUN and relay.", icon: "target", tone: "#0ea5e9", keywords: "webrtc stun turn nat p2p firewall video call", privacy: "The test contacts public STUN servers and this site's relay to see how your network connects. No files or messages are sent." },
  { id: "user-agent", cat: "network", name: "User agent reader", about: "Read your browser, system and device details.", icon: "user", tone: "#16a34a", keywords: "browser os device ua screen" },
  { id: "ip-range-cidr", cat: "network", name: "IP range to CIDR", about: "Turn a first and last address into CIDR blocks.", icon: "compass", tone: "#c026d3", keywords: "cidr range block ipv4 summarize aggregate" },
  { id: "password-generator", cat: "utility", name: "Password generator", about: "Strong random passwords, made on your device.", icon: "shieldCheck", tone: "#059669", keywords: "random secure" },
];

export const toolById = (id) => QUBIT_TOOLS.find((t) => t.id === id) || null;
export const toolsIn = (cat) => (cat ? QUBIT_TOOLS.filter((t) => t.cat === cat) : QUBIT_TOOLS);
export const searchTools = (q) => {
  const s = String(q || "").trim().toLowerCase();
  if (!s) return QUBIT_TOOLS;
  return QUBIT_TOOLS.filter((t) => `${t.name} ${t.about} ${t.keywords} ${t.cat}`.toLowerCase().includes(s));
};
