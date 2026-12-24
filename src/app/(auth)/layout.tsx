export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh grid place-items-center bg-cream px-4 py-16 text-ink">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white/70 p-8 shadow-sm">
        {children}
      </div>
    </main>
  );
}
