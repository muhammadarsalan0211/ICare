// Imports nothing on purpose: if this fails on a deployment, the platform/runtime is the problem, not the app code.
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ pong: true, node: process.version, vercel: !!process.env.VERCEL });
}
