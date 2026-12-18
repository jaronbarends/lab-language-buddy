import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Testing on a real iPhone needs an HTTPS origin (getUserMedia refuses to run
  // otherwise), which in practice means an ngrok tunnel to the dev server. Next
  // blocks cross-origin dev requests unless the host is listed here. ngrok hands
  // out random addresses on "ngrok-free.app" and puts an account's fixed free
  // domain on "ngrok-free.dev", so both are listed.
  //
  // Matching is on hostname only — no scheme, no port, no path — and a single "*"
  // matches exactly one label, so this covers "abc123.ngrok-free.app" and
  // "some-name.ngrok-free.dev" but NOT a bare "ngrok-free.app" or "ngrok-free.dev".
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev"],
};

export default nextConfig;
