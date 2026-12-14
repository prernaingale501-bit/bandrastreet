export function navigate(path: string) {
  if (window.location.hash !== '#' + path) window.location.hash = path;
  window.scrollTo({ top: 0 });
}

export function getRoute() {
  return window.location.hash.slice(1) || '/';
}
