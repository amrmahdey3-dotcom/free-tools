/* subnet-v1.js — extracted verbatim from apps publish 19 (round 31, commit 20b0780f),
   source: ~/workspace/apps/publish/nettools.html (lines 3098-3167).
   Standalone: no dependencies beyond these functions. subnetInfo(ipStr, prefix)
   returns {network, broadcast, mask, wildcard, first, last, hosts, cls, type}
   or {error} on invalid input. hosts is a locale-formatted string ('62'). */
'use strict';
function ipToInt(ip) {
  var parts = ip.split('.');
  if (parts.length !== 4) return null;
  var n = 0;
  for (var i = 0; i < 4; i++) {
    if (!/^\d{1,3}$/.test(parts[i])) return null;
    var o = parseInt(parts[i], 10);
    if (o < 0 || o > 255) return null;
    n = n * 256 + o;
  }
  return n >>> 0;
}
function intToIp(n) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}
function maskFromPrefix(p) {
  if (p === 0) return 0;
  return (~0 << (32 - p)) >>> 0;
}
function ipClass(firstOctet) {
  if (firstOctet <= 126) return 'A';
  if (firstOctet === 127) return 'A (loopback)';
  if (firstOctet <= 191) return 'B';
  if (firstOctet <= 223) return 'C';
  if (firstOctet <= 239) return 'D (multicast)';
  return 'E (experimental)';
}
function ipType(n) {
  var a = (n >>> 24) & 255, b = (n >>> 16) & 255;
  if (a === 10) return 'Private (RFC 1918)';
  if (a === 172 && b >= 16 && b <= 31) return 'Private (RFC 1918)';
  if (a === 192 && b === 168) return 'Private (RFC 1918)';
  if (a === 127) return 'Loopback';
  if (a === 169 && b === 254) return 'Link-local (APIPA)';
  if (a >= 224 && a <= 239) return 'Multicast';
  return 'Public';
}
function subnetInfo(ipStr, prefix) {
  var ip = ipToInt(ipStr);
  if (ip === null) return { error: 'Invalid IP address. Use four octets, each 0-255, e.g. 192.168.1.10' };
  if (typeof prefix !== 'number' || isNaN(prefix) || prefix < 0 || prefix > 32) return { error: 'Invalid prefix length (0-32).' };
  var mask = maskFromPrefix(prefix);
  var network = (ip & mask) >>> 0;
  var broadcast = (network | (~mask >>> 0)) >>> 0;
  var total = Math.pow(2, 32 - prefix);
  var usable, first, last;
  if (prefix === 32) {
    usable = 1; first = network; last = network;
  } else if (prefix === 31) {
    usable = 2; first = network; last = broadcast; // RFC 3021 point-to-point
  } else {
    usable = total - 2;
    first = (network + 1) >>> 0;
    last = (broadcast - 1) >>> 0;
  }
  return {
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    mask: intToIp(mask),
    wildcard: intToIp(~mask >>> 0),
    first: intToIp(first),
    last: intToIp(last),
    hosts: usable.toLocaleString('en-US'),
    cls: ipClass((ip >>> 24) & 255),
    type: ipType(network)
  };
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ipToInt: ipToInt, intToIp: intToIp, maskFromPrefix: maskFromPrefix, ipClass: ipClass, ipType: ipType, subnetInfo: subnetInfo };
}
