// The two static entry pages share the same DOM. Keep the original nodes so a
// language change preserves focus, scroll position and open disclosures.
import {prepareDanish, setLanguage, type Locale} from './locale';

export function connectLanguagePicker(launch: HTMLButtonElement) {
  const picker = document.querySelector<HTMLElement>('.language-picker')!;
  const links = [...picker.querySelectorAll('a[hreflang]')] as HTMLAnchorElement[];
  const initial: Locale = document.documentElement.lang === 'da' ? 'da' : 'en';
  const pairs = JSON.parse(document.getElementById('landing-translations')!.textContent!) as [string,string][];
  const lookup = new Map(pairs.map(([en,da]) => initial === 'en' ? [en,da] : [da,en]));
  const updates: Array<(original: boolean) => void> = [];

  function remember(value: string, write: (value: string) => void) {
    const other = lookup.get(value.trim().replace(/\s+/g, ' '));
    if (other !== undefined) updates.push(original => write(original ? value : value.replace(value.trim(), () => other)));
  }

  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('script, style, noscript')) continue;
    const text = node as Text;
    remember(text.data, value => { text.data = value; });
  }
  for (const [selector, attr] of [['[aria-label]', 'aria-label'], ['meta[content]', 'content']] as const) {
    for (const el of document.querySelectorAll(selector)) {
      remember(el.getAttribute(attr)!, value => el.setAttribute(attr, value));
    }
  }

  const error = document.createElement('p');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  picker.after(error);

  async function apply(locale: Locale) {
    const revision = ++selection;
    picker.setAttribute('aria-busy', 'true');
    error.hidden = true;
    try {
      if (locale === 'da') await prepareDanish();
      if (revision !== selection) return;
      setLanguage(locale);
      for (const update of updates) update(locale === initial);
      document.documentElement.lang = locale;
      const selected = links.find(link => link.hreflang.startsWith(locale))!;
      for (const link of links) {
        if (link === selected) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      const canonical = document.querySelector<HTMLLinkElement>('link[rel="alternate"][hreflang="' + selected.hreflang + '"]')!.href;
      document.querySelector('link[rel="canonical"]')!.setAttribute('href', canonical);
      document.querySelector('meta[property="og:url"]')!.setAttribute('content', canonical);
      for (const home of document.querySelectorAll('[data-compass-home]')) home.setAttribute('href', selected.getAttribute('href')!);
      const url = new URL(selected.href);
      url.search = location.search;
      url.hash = location.hash;
      if (url.href !== location.href) history.replaceState(history.state, '', url);
      hasApplied = true;
      launch.disabled = false;
    } catch {
      if (revision !== selection) return;
      error.textContent = document.documentElement.lang === 'da'
        ? 'Sproget kunne ikke indlæses. Vælg et sprog for at prøve igen.'
        : 'Could not load the language. Select it again to retry.';
      error.hidden = false;
      launch.disabled = document.documentElement.lang === 'da' && !hasApplied;
    } finally {
      if (revision === selection) picker.removeAttribute('aria-busy');
    }
  }
  let hasApplied = false;
  let selection = 0;
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      pending = apply(link.hreflang === 'da' ? 'da' : 'en');
    });
  }
  let pending = apply(initial);
  return async () => {
    let latest;
    do {
      latest = pending;
      await latest;
    } while (latest !== pending);
    return hasApplied;
  };
}
