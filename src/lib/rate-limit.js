// Limits lead submissions (enquiry form and chat assistant) per visitor, so a bot cannot
// flood the CRM. Counts are kept in memory: the site runs as a single server, and a
// redeploy simply starts the counts again. Only IP-derived keys are stored, never lead data.

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PER_WINDOW = 5;
const hits = new Map();

/** True if this visitor may send another lead now; records the attempt when it may. */
export function allowSubmission(key) {
  if (!key) return true; // No address to go by: do not block a real visitor.
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);

  // Forget visitors with no recent attempts, so memory stays small.
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (!times.some((time) => now - time < WINDOW_MS)) hits.delete(k);
    }
  }
  return true;
}
