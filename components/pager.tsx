import Link from "next/link";

/** Uzun listelerin altındaki gezinme. nextCursor, api'nin "devamı var" cevabıdır. */
export function Pager({ path, isFirst, nextCursor }: { path: string; isFirst: boolean; nextCursor: string | null }) {
  if (isFirst && !nextCursor) return null;
  return (
    <nav className="pager" aria-label="Sayfalar">
      {isFirst ? <span /> : <Link className="link" href={path}>En yeniler</Link>}
      {nextCursor && <Link className="link" href={`${path}?before=${nextCursor}`}>Daha eskiler</Link>}
    </nav>
  );
}
