/** Placeholder shown while a page that depends on the URL (a person, a plan) loads its data. */
export function PageSkeleton() {
  return (
    <div aria-busy className="space-y-6">
      <div className="h-10 w-1/3 animate-pulse rounded-md bg-sunken" />
      <div className="h-4 w-1/2 animate-pulse rounded-md bg-sunken" />
      <div className="h-64 animate-pulse rounded-lg bg-sunken" />
    </div>
  );
}
