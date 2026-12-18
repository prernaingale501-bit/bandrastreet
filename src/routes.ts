const base = import.meta.env.BASE_URL;

export function navigate(path: string, replace = false) {
  // Static Pages deployments need hash links for refreshes without a rewrite.
  const url = base === '/' ? path : base + '#' + path;
  if (replace) window.history.replaceState(null, '', url);
  else if (getRoute() !== path) window.history.pushState(null, '', url);
  window.dispatchEvent(new Event('routechange'));
  window.scrollTo({ top: 0 });
}

export function getRoute() {
  const { hash, pathname, search } = window.location;
  const path = pathname.startsWith(base) ? '/' + pathname.slice(base.length) : pathname;
  const route = hash.startsWith('#/') ? hash.slice(1) : path + search;
  return route.replace(/\/+($|\?)/, '$1') || '/';
}
