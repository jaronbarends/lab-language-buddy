import { createHmac } from "node:crypto";
import { isIP } from "node:net";

import { readRequiredEnv } from "./read-required-env";

// Server only: reads VISITOR_HASH_SECRET. Never import this from client code.

/**
 * The key the limit per visitor counts by on the public link (ADR-033): an HMAC-SHA256
 * with `VISITOR_HASH_SECRET` over the visitor's IP address, so the address itself never
 * goes to Convex. For IPv6 it is the /64 prefix, or someone could switch addresses within
 * their own block.
 *
 * The address comes from `x-forwarded-for`, which Vercel overwrites and does not pass on
 * from the client (Vercel docs, Request headers). Locally `next start` and `next dev` set
 * it to the socket's address when it is missing, and ngrok sets it to the phone's.
 * `undefined` means the request has no address to count by; the check then refuses to
 * count a link that has a limit per visitor.
 */
export function createVisitorKey(headers: Headers): string | undefined {
  const secret = readRequiredEnv("VISITOR_HASH_SECRET");
  const forwardedFor = headers.get("x-forwarded-for");
  if (!forwardedFor) {
    return undefined;
  }

  // The first entry is the client; any after it are proxies on the way.
  const address = forwardedFor.split(",")[0].trim();
  const countedAddress = getCountedAddress(address);
  if (countedAddress === undefined) {
    return undefined;
  }
  return createHmac("sha256", secret).update(countedAddress).digest("base64url");
}

/** An IPv4 address as it is, an IPv6 address as its /64 prefix, anything else undefined. */
function getCountedAddress(address: string): string | undefined {
  // A zone index (`fe80::1%eth0`) names the local interface, not the visitor.
  const addressWithoutZone = address.split("%")[0];
  const ipVersion = isIP(addressWithoutZone);
  if (ipVersion === 4) {
    return addressWithoutZone;
  }
  if (ipVersion !== 6) {
    return undefined;
  }

  const groups = expandIpv6Address(addressWithoutZone);
  // An IPv4-mapped address (::ffff:192.0.2.1, as Node reports a local IPv4 socket) is an
  // IPv4 visitor, so it is counted as one.
  const addressIsIpv4Mapped =
    groups.slice(0, 5).every((group) => group === "0000") && groups[5] === "ffff";
  if (addressIsIpv4Mapped) {
    return groups
      .slice(6)
      .flatMap((group) => [parseInt(group.slice(0, 2), 16), parseInt(group.slice(2), 16)])
      .join(".");
  }
  return `${groups.slice(0, 4).join(":")}::/64`;
}

/**
 * The eight groups of a valid IPv6 address, each as four lowercase hex digits, so every
 * way of writing the same address gives the same prefix.
 */
function expandIpv6Address(address: string): string[] {
  let text = address.toLowerCase();

  // A trailing IPv4 part (::ffff:192.0.2.1) is the last two groups.
  const lastColonIndex = text.lastIndexOf(":");
  const tail = text.slice(lastColonIndex + 1);
  if (tail.includes(".")) {
    const [a, b, c, d] = tail.split(".").map(Number);
    const groupsFromIpv4 = [(a << 8) | b, (c << 8) | d].map((group) => group.toString(16));
    text = `${text.slice(0, lastColonIndex + 1)}${groupsFromIpv4.join(":")}`;
  }

  // A valid address has at most one "::", which stands for as many zero groups as needed.
  const [head, rest] = text.split("::");
  const headGroups = head ? head.split(":") : [];
  if (rest === undefined) {
    return headGroups.map((group) => group.padStart(4, "0"));
  }
  const restGroups = rest ? rest.split(":") : [];
  const zeroGroups = Array<string>(8 - headGroups.length - restGroups.length).fill("0");
  return [...headGroups, ...zeroGroups, ...restGroups].map((group) =>
    group.padStart(4, "0"),
  );
}
