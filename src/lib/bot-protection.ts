export interface BotCheckInput {
  honeypot?: string;
  startedAtMs?: number;
  turnstileToken?: string;
}

export interface BotCheckResult {
  ok: boolean;
  reason?: string;
}

/**
 * Provider-agnostic bot protection:
 * 1. Honeypot field must remain empty.
 * 2. Minimum human fill time (800ms) when timestamp is supplied.
 * 3. Optional Cloudflare Turnstile verification when TURNSTILE_SECRET_KEY is configured.
 */
export async function verifyBotProtection(input: BotCheckInput): Promise<BotCheckResult> {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: false, reason: 'Bot verification failed (honeypot).' };
  }

  if (typeof input.startedAtMs === 'number') {
    const elapsed = Date.now() - input.startedAtMs;
    if (elapsed >= 0 && elapsed < 400) {
      return { ok: false, reason: 'Submission occurred too rapidly. Please retry.' };
    }
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret) {
    if (!input.turnstileToken) {
      return { ok: false, reason: 'CAPTCHA verification token is required.' };
    }
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: input.turnstileToken }),
    });
    const outcome = (await resp.json()) as { success?: boolean };
    if (!outcome.success) {
      return { ok: false, reason: 'CAPTCHA verification failed.' };
    }
  }

  return { ok: true };
}
