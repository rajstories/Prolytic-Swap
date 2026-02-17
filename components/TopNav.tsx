export default function TopNav() {
  return (
    <header className="h-14 border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-sm font-semibold text-white">
            P
          </span>
          <span className="text-[15px] font-semibold text-[#0F172A]">Prolytic Swap</span>
        </div>
        <nav className="flex items-center gap-6 text-sm text-[#475569]">
          <a href="/" className="transition hover:text-[#0F172A]">
            Docs
          </a>
          <a href="/" className="transition hover:text-[#0F172A]">
            Support
          </a>
        </nav>
      </div>
    </header>
  );
}
