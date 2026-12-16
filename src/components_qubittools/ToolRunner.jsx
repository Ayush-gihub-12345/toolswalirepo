"use client";

import dynamic from "next/dynamic";

const Loading = () => <p className="text-muted py-10 text-center text-sm" role="status">Loading the tool…</p>;
const pick = (loader, name) => dynamic(() => loader().then((m) => m[name]), { ssr: false, loading: Loading });
const pdf = () => import("./pdf-tools.jsx");
const img = () => import("./image-tools.jsx");
const txt = () => import("./text-tools.jsx");
const utl = () => import("./util-tools.jsx");
const shr = () => import("./share-tools.jsx");
const sht = () => import("./short-tools.jsx");
const net = () => import("./net-tools.jsx");

const TOOLS = {
  "merge-pdf": pick(pdf, "MergePdf"),
  "split-pdf": pick(pdf, "SplitPdf"),
  "compress-pdf": pick(pdf, "CompressPdf"),
  "rotate-pdf": pick(pdf, "RotatePdf"),
  "remove-pages": pick(pdf, "RemovePages"),
  "number-pages": pick(pdf, "NumberPages"),
  "watermark-pdf": pick(pdf, "WatermarkPdf"),
  "jpg-to-pdf": pick(pdf, "ImagesToPdf"),
  "pdf-to-jpg": pick(pdf, "PdfToJpg"),
  "compress-image": pick(img, "CompressImage"),
  "resize-image": pick(img, "ResizeImage"),
  "convert-image": pick(img, "ConvertImage"),
  "rotate-image": pick(img, "RotateImage"),
  "word-counter": pick(txt, "WordCounter"),
  "case-converter": pick(txt, "CaseConverter"),
  "line-tools": pick(txt, "LineTools"),
  "json-formatter": pick(utl, "JsonFormatter"),
  base64: pick(utl, "Base64Tool"),
  "qr-code": pick(utl, "QrCode"),
  "password-generator": pick(utl, "PasswordGenerator"),
  "send-files": pick(shr, "SendFiles"),
  "url-shortener": pick(sht, "UrlShortener"),
  "speed-test": pick(net, "SpeedTest"),
  "my-ip": pick(net, "MyIp"),
  "ping-test": pick(net, "PingTest"),
  "network-info": pick(net, "NetworkInfo"),
  "subnet-calculator": pick(net, "SubnetCalculator"),
  "ip-converter": pick(net, "IpConverter"),
  "mac-address": pick(net, "MacTool"),
  "dns-lookup": pick(net, "DnsLookup"),
  "port-lookup": pick(net, "PortLookup"),
  "http-status": pick(net, "HttpStatus"),
  "url-parser": pick(net, "UrlParser"),
  "transfer-time": pick(net, "TransferTime"),
  "connection-test": pick(net, "ConnectionTest"),
  "user-agent": pick(net, "UserAgent"),
  "ip-range-cidr": pick(net, "IpRangeCidr"),
};

export const TOOL_IDS = Object.keys(TOOLS);

export default function ToolRunner({ id, tone }) {
  const Tool = TOOLS[id];
  if (!Tool) return null;
  return <div style={{ "--tool": tone }}><Tool /></div>;
}
