'use client';
export const dynamic = 'force-dynamic';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/auth';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const { setSession, signOut, profile } = useAuthStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) router.replace('/login');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) router.replace('/login');
    });

    return () => subscription.unsubscribe();
  }, []);

  const navLinks = [
    { href: '/dashboard',   label: 'Home',        icon: '🏠' },
    { href: '/pitch/setup', label: 'Pitch',        icon: '🎯' },
    { href: '/leaderboard', label: 'Leaderboard',  icon: '🏆' },
    { href: '/profile',     label: 'Profile',      icon: '👤' },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Top nav */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-bg/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/dashboard" className="font-black text-white flex items-center gap-2">
            <span>🎯</span>
            <span className="text-brand">Pitch</span>Arena
          </Link>
          <nav className="flex items-center gap-1">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  pathname.startsWith(l.href)
                    ? 'bg-brand/15 text-brand'
                    : 'text-white/40 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <span className="mr-1">{l.icon}</span>
                {l.label}
              </Link>
            ))}
            <button
              onClick={() => signOut().then(() => router.replace('/login'))}
              className="ml-2 px-3 py-1.5 rounded-lg text-sm text-white/30 hover:text-white/60 hover:bg-white/5 transition-all"
            >
              Sign out
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {children}
      </main>
    </div>
  );
}
