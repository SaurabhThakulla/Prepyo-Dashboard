/** Which link brought this visitor, and whether they are inside another app's browser. */
const KEY = 'prepyo-signup-source';
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

/** Run once at load: the address loses its tags as soon as the visitor opens another page. */
export function rememberSignupSource(search = window.location.search) {
  const params = new URLSearchParams(search);
  const source = TAGS.map(tag => params.get(tag)?.trim()).filter(Boolean).join(' / ');
  if (!source) return;
  try {
    sessionStorage.setItem(KEY, source);
  } catch {
    // Storage is off: the signup is simply not traced.
  }
}

export function signupSource(): string {
  try {
    return sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

/** The app whose built-in browser this is, where Google often refuses to sign people in; else null. */
export function inAppBrowser(userAgent = navigator.userAgent): string | null {
  if (/Instagram/i.test(userAgent)) return 'Instagram';
  if (/musical_ly|BytedanceWebview|TikTok|trill_/i.test(userAgent)) return 'TikTok';
  if (/FBAN|FBAV|FB_IAB/.test(userAgent)) return 'Facebook';
  return null;
}
