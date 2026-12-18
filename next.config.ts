import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Testing on a real iPhone needs an HTTPS origin (getUserMedia refuses to run
  // otherwise), which in practice means an ngrok tunnel to the dev server. Next
  // blocks cross-origin dev requests unless the host is listed here. Every free
  // ngrok account gets one fixed dev domain, on either "ngrok-free.app" or
  // "ngrok-free.dev" depending on the account
  // (https://ngrok.com/docs/gateway/domains), so both are listed.
  //
  // Matching is on hostname only — no scheme, no port, no path — and a single "*"
  // matches exactly one label, so this covers "abc123.ngrok-free.app" and
  // "some-name.ngrok-free.dev" but NOT a bare "ngrok-free.app" or "ngrok-free.dev".
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev"],
};

export default nextConfig;
