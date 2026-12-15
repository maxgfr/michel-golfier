import { isIP } from "node:net";

const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5000;

// Error codes caused by our configuration or by Cloudflare, not by the visitor
const SERVICE_ERROR_CODES = [
  "missing-input-secret",
  "invalid-input-secret",
  "internal-error",
  "bad-request",
];

export type TurnstileResult = "valid" | "rejected" | "unavailable";

function unavailable(reason: string): TurnstileResult {
  console.error(`Turnstile verification unavailable: ${reason}`);
  return "unavailable";
}

export async function verifyTurnstileToken(
  token: string,
  ip: string
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return unavailable("TURNSTILE_SECRET_KEY is not set");
  }

  const params = new URLSearchParams({ secret, response: token });
  if (isIP(ip)) {
    params.set("remoteip", ip);
  }

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: params,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      return unavailable(`HTTP ${response.status}`);
    }

    const result = await response.json();
    if (result.success === true) {
      return "valid";
    }

    const errorCodes: string[] = result["error-codes"] ?? [];
    if (errorCodes.some((code) => SERVICE_ERROR_CODES.includes(code))) {
      return unavailable(errorCodes.join(", "));
    }
    return "rejected";
  } catch (error) {
    return unavailable(
      error instanceof Error ? `${error.name}: ${error.message}` : "unknown error"
    );
  }
}
