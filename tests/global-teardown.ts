/**
 * Playwright global teardown (ECC e2e-testing skill): remove every record
 * the suite created so interrupted or passing runs both leave the review
 * environment clean (W6 brief §10.4). Per-test cleanup in the specs is the
 * first line of defence; this is the safety net.
 */
export default async function globalTeardown() {
  const base = process.env.BASE_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${base}/api/dev/cleanup-test-records`, {
      method: "POST",
    });
    if (!res.ok && res.status !== 404) {
      console.warn(`[global-teardown] cleanup returned ${res.status}`);
    }
  } catch (err) {
    console.warn(`[global-teardown] cleanup failed: ${String(err)}`);
  }
}