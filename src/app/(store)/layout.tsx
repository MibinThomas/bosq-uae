import Link from "next/link";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-semibold text-lg">BOSQ</Link>

          <nav className="flex items-center gap-4 text-sm">
            <Link href="/c/ergonomic-chairs">Shop</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/admin/login">Admin</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>

      <footer className="border-t mt-16">
        <div className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} BOSQ
        </div>
      </footer>
    </div>
  );
}
