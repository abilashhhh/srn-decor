/** Shown at once while a page is being fetched. */
export default function Loading() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-4 motion-reduce:animate-none">
      <div className="h-8 w-44 rounded-lg bg-tint" />
      <div className="h-12 rounded-xl bg-tint" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="h-16 rounded-2xl bg-tint" />
      ))}
    </div>
  );
}
