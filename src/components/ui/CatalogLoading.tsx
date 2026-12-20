/** The live build prerenders a shell. Give readers without scripts a useful message. */
export function CatalogLoading({ name }: { name: 'events' | 'resources' }) {
  return (
    <>
      <span className="[@media(scripting:none)]:hidden">Loading {name}…</span>
      <noscript>Enable JavaScript to view {name}.</noscript>
    </>
  );
}
