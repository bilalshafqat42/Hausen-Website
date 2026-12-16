// Lets the hero entrance start as the loader lifts, instead of playing unseen behind it.
// The loader calls markLoaderLeaving(); the hero calls whenLoaderLeaves(). A backstop
// releases the wait if the loader never signals, so the page is never left hidden.
const EVENT = "hausen:loader-leaving";

export function markLoaderLeaving() {
  if (typeof window === "undefined" || window.__hausenLoaderLeaving) return;
  window.__hausenLoaderLeaving = true;
  window.dispatchEvent(new Event(EVENT));
}

export function whenLoaderLeaves(callback, backstopMs = 9000) {
  if (typeof window === "undefined") return () => {};
  if (window.__hausenLoaderLeaving) {
    callback();
    return () => {};
  }
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.removeEventListener(EVENT, run);
    window.clearTimeout(timer);
    callback();
  };
  const timer = window.setTimeout(run, backstopMs);
  window.addEventListener(EVENT, run);
  return () => {
    done = true;
    window.removeEventListener(EVENT, run);
    window.clearTimeout(timer);
  };
}
