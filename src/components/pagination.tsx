import Link from "next/link";
import { postsPageHref } from "@/libs/params";

type PaginationProps = {
  page: number;
  totalPages: number;
};

export function Pagination({ page, totalPages }: PaginationProps) {
  if (totalPages <= 1 && page <= 1) return null;

  const previous = page > totalPages ? Math.max(totalPages, 1) : page - 1;
  const lastPage = Math.max(totalPages, 1);

  return (
    <nav aria-label="Paginação" className="flex justify-center">
      <div className="join flex-wrap justify-center">
        <PageLink page={previous} disabled={page <= 1} label="Página anterior">
          Anterior
        </PageLink>
        {pageItems(page, lastPage).map((item, index) =>
          item === "gap" ? (
            <span
              key={`gap-${index}`}
              className="join-item btn btn-disabled"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <PageLink
              key={item}
              page={item}
              current={item === page}
              label={
                item === page ? `Página ${item}` : `Ir para a página ${item}`
              }
            >
              {item}
            </PageLink>
          ),
        )}
        <PageLink
          page={page + 1}
          disabled={page >= lastPage}
          label="Próxima página"
        >
          Próxima
        </PageLink>
      </div>
    </nav>
  );
}

function PageLink({
  page,
  current = false,
  disabled = false,
  label,
  children,
}: {
  page: number;
  current?: boolean;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span className="join-item btn btn-disabled" aria-disabled="true">
        {children}
      </span>
    );
  }

  return (
    <Link
      href={postsPageHref(page)}
      className={current ? "join-item btn btn-primary" : "join-item btn"}
      aria-current={current ? "page" : undefined}
      aria-label={label}
    >
      {children}
    </Link>
  );
}

function pageItems(page: number, totalPages: number): Array<number | "gap"> {
  const current = Math.min(Math.max(page, 1), totalPages);

  if (totalPages <= 7) return range(1, totalPages);
  if (current <= 4) return [...range(1, 5), "gap", totalPages];
  if (current >= totalPages - 3) {
    return [1, "gap", ...range(totalPages - 4, totalPages)];
  }

  return [1, "gap", current - 1, current, current + 1, "gap", totalPages];
}

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}
