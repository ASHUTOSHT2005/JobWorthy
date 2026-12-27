/** Server-side only. A shared team key must not silently enable a metered public API. */
export function deviceOnlyDeployment() {
  return process.env.VERCEL === "1" && process.env.JOBWORTHY_CLOUD_AI !== "1";
}

export function needsOnDeviceAI() {
  return deviceOnlyDeployment() || !process.env.GEMINI_API_KEY?.trim();
}
