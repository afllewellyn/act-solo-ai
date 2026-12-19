export function setCanonical(path: string) {
  const href = `https://actsolo.ai${path}`;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  const prev = link.href;
  link.href = href;
  return () => {
    if (link) link!.href = prev;
  };
}

/** Set the Open Graph and Twitter title/description for a page; returns a restore function. */
export function setSocialMeta(title: string, description: string) {
  const entries: Array<[string, string, string]> = [
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
  ];
  const restores = entries.map(([attr, key, value]) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
    const created = !el;
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    const prev = el.getAttribute("content");
    el.setAttribute("content", value);
    return () => {
      if (created) el!.remove();
      else if (prev !== null) el!.setAttribute("content", prev);
    };
  });
  return () => restores.forEach((r) => r());
}
