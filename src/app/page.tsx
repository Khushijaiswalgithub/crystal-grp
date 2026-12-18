'use client';

import { useCallback, useEffect, useState } from 'react';
import { LogOut, Snowflake, Database } from 'lucide-react';
import { EmployeeDashboard } from '@/components/EmployeeDashboard';
import { LoginView } from '@/components/LoginView';
import { ManagerDashboard } from '@/components/ManagerDashboard';
import { fetchAllReviews } from '@/lib/reviews-store';
import { PerformanceReview, SessionUser } from '@/lib/types';

export default function HomePage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [storageMode, setStorageMode] = useState<'supabase' | 'local-demo'>('local-demo');
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    const res = await fetchAllReviews();
    setReviews(res.reviews);
    setStorageMode(res.storageMode);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAllReviews().then((res) => {
      if (!cancelled) {
        setReviews(res.reviews);
        setStorageMode(res.storageMode);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!user) {
    return <LoginView onLogin={setUser} storageMode={storageMode} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Snowflake className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 leading-tight">
                Crystal People <span className="text-sky-600">(Lite)</span>
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">
                {user.role === 'manager' ? 'Manager Workspace' : 'Employee Timeline'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                storageMode === 'supabase'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <Database className="w-3 h-3" />
              {storageMode === 'supabase' ? 'Supabase Live' : 'Local Demo'}
            </span>

            <div className="text-right hidden md:block">
              <div className="text-xs font-semibold text-slate-800">{user.name}</div>
              <div className="text-[11px] text-slate-500 capitalize">{user.role}</div>
            </div>

            <button
              type="button"
              onClick={() => setUser(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Switch Role
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-500">
            Loading performance check-ins...
          </div>
        ) : user.role === 'manager' ? (
          <ManagerDashboard user={user} reviews={reviews} onReviewSaved={loadReviews} />
        ) : (
          <EmployeeDashboard user={user} reviews={reviews} />
        )}
      </main>
    </div>
  );
}
