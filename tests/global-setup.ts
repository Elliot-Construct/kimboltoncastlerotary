/**
 * Playwright global setup (ECC e2e-testing skill): clear leftover test
 * records before the suite so runs are reproducible and the review
 * environment stays clean (W6 brief §10.4).
 */
export default async function globalSetup() {
  const base = process.env.BASE_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${base}/api/dev/cleanup-test-records`, {
      method: "POST",
    });
    if (!res.ok && res.status !== 404) {
      // 404 = production guard; anything else is worth surfacing.
      console.warn(`[global-setup] cleanup returned ${res.status}`);
    }
  } catch (err) {
    console.warn(`[global-setup] cleanup failed: ${String(err)}`);
  }
}