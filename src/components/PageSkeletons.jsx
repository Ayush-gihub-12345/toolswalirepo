// Loading placeholders shaped like the page that is about to appear, so a click feels answered at once.
// Used by NavPending (instantly, on click) and by the route loading.jsx files (while the server streams).
const S = ({ className = "", style }) => <div className={`skeleton rounded-lg ${className}`} style={style} />;

export function BookSkeleton() {
  return (
    <div className="container-bq py-6 sm:py-10" aria-hidden data-bq-loading>
      <S className="h-4 w-48" />
      <div className="mt-6 grid gap-8 md:grid-cols-[220px_1fr]">
        <S className="mx-auto aspect-[2/3] w-44 !rounded-xl md:w-full" />
        <div>
          <S className="h-10 w-3/4" />
          <S className="mt-3 h-5 w-1/3" />
          <div className="mt-5 flex gap-3">{[1, 2, 3, 4].map((i) => <S key={i} className="h-14 w-24" />)}</div>
          <div className="mt-6 flex gap-2">{[1, 2, 3].map((i) => <S key={i} className="h-11 w-32 !rounded-full" />)}</div>
          <div className="mt-8 space-y-2.5">{[100, 96, 92, 98, 70].map((w, i) => <S key={i} className="h-4" style={{ width: `${w}%` }} />)}</div>
        </div>
      </div>
    </div>
  );
}

export function AuthorSkeleton() {
  return (
    <div className="container-bq py-6 sm:py-10" aria-hidden data-bq-loading>
      <S className="h-4 w-40" />
      <div className="mt-6 flex items-center gap-6">
        <S className="h-28 w-28 shrink-0 !rounded-full" />
        <div className="flex-1"><S className="h-9 w-1/2" /><S className="mt-3 h-4 w-1/3" /><div className="mt-4 flex gap-2">{[1, 2, 3].map((i) => <S key={i} className="h-8 w-24 !rounded-full" />)}</div></div>
      </div>
      <S className="mt-10 h-6 w-56" />
      <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-5 sm:grid-cols-4 lg:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <S key={i} className="aspect-[2/3] !rounded-xl" />)}</div>
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div className="container-bq py-6 sm:py-10" aria-hidden data-bq-loading>
      <S className="h-4 w-40" />
      <S className="mt-4 h-10 w-72" />
      <S className="mt-3 h-4 w-96 max-w-full" />
      <div className="mt-8 grid grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i}><S className="aspect-[2/3] !rounded-xl" /><S className="mt-3 h-4 w-3/4" /><S className="mt-2 h-3 w-1/2" /></div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container-bq py-6 sm:py-10" aria-hidden data-bq-loading>
      <S className="h-56 !rounded-2xl" />
      <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-5 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => <div key={i}><S className="aspect-[2/3] !rounded-xl" /><S className="mt-3 h-4 w-3/4" /></div>)}
      </div>
    </div>
  );
}

/** QubitTools: a title, the search, then rows of tools under their headings. Its pages carry no book covers, so the
    grid above would have promised the wrong page. */
export function ToolsSkeleton() {
  const row = (i) => (
    <div key={i} className="flex items-center gap-3 px-2 py-2.5">
      <S className="h-9 w-9 shrink-0 !rounded-xl" /><S className="h-4 flex-1" />
    </div>
  );
  return (
    <div className="container-bq pb-20" aria-hidden data-bq-loading>
      <div className="mx-auto max-w-2xl pb-12 pt-12 text-center sm:pb-16 sm:pt-20">
        <S className="mx-auto h-11 w-4/5 sm:h-14" />
        <S className="mx-auto mt-4 h-5 w-56" />
        <S className="mt-7 h-14 w-full !rounded-2xl" />
      </div>
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, g) => (
          <div key={g}><S className="mx-2 h-6 w-40" /><div className="mt-1.5">{Array.from({ length: 6 }, (_, i) => row(i))}</div></div>
        ))}
      </div>
    </div>
  );
}

/** Which skeleton fits a path (without the /xx language prefix). */
export function skeletonKind(path) {
  if (/^\/books\/[^/]+$/.test(path) || /^\/comics\/[^/]+$/.test(path)) return "book";
  if (/^\/authors\/(?!all$|explore$)[^/]+$/.test(path)) return "author";
  if (/^\/(books|popular|new-releases|top-rated|bestsellers|classics|award-winners|short-reads|free-to-read|genres\/[^/]+|collections\/[^/]+|series\/[^/]+|publications\/[^/]+|authors\/all|liked|lists\/[^/]+)$/.test(path)) return "grid";
  return "page";
}

export function SkeletonFor({ kind }) {
  if (kind === "tools") return <ToolsSkeleton />;
  if (kind === "book") return <BookSkeleton />;
  if (kind === "author") return <AuthorSkeleton />;
  if (kind === "grid") return <GridSkeleton />;
  return <PageSkeleton />;
}
