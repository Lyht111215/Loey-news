export default function SearchLoading() {
  return (
    <div className="min-h-screen bg-loey-bg">
      <header className="border-b border-loey-border bg-white/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="h-6 bg-loey-bg rounded w-32 animate-pulse" />
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="h-12 bg-loey-bg rounded animate-pulse mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white border border-loey-border rounded-md p-5 animate-pulse">
              <div className="h-4 bg-loey-bg rounded w-16 mb-3" />
              <div className="h-5 bg-loey-bg rounded w-3/4 mb-2" />
              <div className="h-4 bg-loey-bg rounded w-1/2" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
