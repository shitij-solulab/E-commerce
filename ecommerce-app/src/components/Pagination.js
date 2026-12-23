import Link from "next/link";

// Server Component. hrefFor(n) returns the URL of page n.
export default function Pagination({ page, totalPages, hrefFor }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const base = "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium";

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <PageLink href={hrefFor(page - 1)} disabled={page === 1} className={base} label="Previous page">
        &larr; Prev
      </PageLink>

      {pages.map((n) =>
        n === page ? (
          <span key={n} aria-current="page" className={`${base} border-indigo-600 bg-indigo-600 text-white`}>
            {n}
          </span>
        ) : (
          <Link key={n} href={hrefFor(n)} aria-label={`Page ${n}`} className={`${base} border-gray-300 text-gray-700 hover:bg-gray-100`}>
            {n}
          </Link>
        )
      )}

      <PageLink href={hrefFor(page + 1)} disabled={page === totalPages} className={base} label="Next page">
        Next &rarr;
      </PageLink>
    </nav>
  );
}

function PageLink({ href, disabled, className, label, children }) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${className} cursor-not-allowed border-gray-200 text-gray-300`}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className={`${className} border-gray-300 text-gray-700 hover:bg-gray-100`}>
      {children}
    </Link>
  );
}
