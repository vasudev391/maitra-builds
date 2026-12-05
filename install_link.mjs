// The "scan to install" link on the download page:
//   <page>#get=<apk name>&k=<team password, base64url>
// Everything after # stays in the phone's browser and is never sent to the
// server. The page reads it, unlocks, downloads that build, then removes it
// from the address bar. Anyone holding the link has the password, so the
// page only shows the QR code after the password was entered.

function toBase64Url(text) {
  let s = '';
  for (const b of new TextEncoder().encode(text)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text) {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** The install link for build file [name] on the page at [pageUrl]. */
export function installLink(pageUrl, name, password) {
  const url = new URL(pageUrl);
  url.search = '';
  url.hash = `get=${encodeURIComponent(name)}&k=${toBase64Url(password)}`;
  return url.toString();
}

/** `{ name, password }` from a page hash, or null when it isn't an install link. */
export function readInstallLink(hash) {
  const params = new URLSearchParams(String(hash).replace(/^#/, ''));
  const name = params.get('get');
  const k = params.get('k');
  if (!name || !k) return null;
  try {
    const password = fromBase64Url(k);
    return password ? { name, password } : null;
  } catch {
    return null;
  }
}
