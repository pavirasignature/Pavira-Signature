export default function ProductsLoading() {
  return (
    <div className="min-h-screen bg-[#F9F6F0]">
      {/* Header spacer */}
      <div className="h-20 bg-[#F9F6F0]/90 border-b border-[#1A1A1A]/10" />

      {/* Hero skeleton matching Collections hero */}
      <div className="w-full h-[70vh] md:h-[85vh] bg-[#ECE5D8] flex items-center">
        <div className="container mx-auto px-6 md:px-12 max-w-7xl">
          <div className="max-w-xl space-y-5">
            <div className="h-3 w-32 bg-[#1A1A1A]/10 animate-pulse" />
            <div className="h-12 w-3/4 bg-[#1A1A1A]/10 animate-pulse" />
            <div className="h-4 w-2/3 bg-[#1A1A1A]/10 animate-pulse" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-32 bg-[#0C3A2E]/20 animate-pulse" />
              <div className="h-11 w-44 border border-[#0C3A2E]/20 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Product grid skeleton */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white border border-[#1A1A1A]/10 overflow-hidden">
              <div className="aspect-[4/5] bg-[#EAE3D5]/70 animate-pulse" />
              <div className="p-4 space-y-2.5">
                <div className="h-3 w-16 bg-[#EAE3D5] animate-pulse" />
                <div className="h-4 w-3/4 bg-[#EAE3D5] animate-pulse" />
                <div className="h-4 w-20 bg-[#EAE3D5] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
