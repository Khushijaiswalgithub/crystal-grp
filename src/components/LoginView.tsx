'use client';

import { useState } from 'react';
import { ShieldCheck, UserCheck, Snowflake, ArrowRight, Users } from 'lucide-react';
import { MANAGER_USER, TEAM_EMPLOYEES } from '@/lib/employees';
import { SessionUser } from '@/lib/types';

interface LoginViewProps {
  onLogin: (user: SessionUser) => void;
  storageMode: 'supabase' | 'local-demo';
}

export function LoginView({ onLogin, storageMode }: LoginViewProps) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(TEAM_EMPLOYEES[0].id);

  const handleEmployeeLogin = () => {
    const emp = TEAM_EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? TEAM_EMPLOYEES[0];
    onLogin({
      id: emp.id,
      name: emp.name,
      role: 'employee',
      title: emp.role,
      department: emp.department,
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-50 via-sky-50/40 to-slate-100">
      <div className="w-full max-w-3xl">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold tracking-wide uppercase mb-3">
            <Snowflake className="w-3.5 h-3.5" />
            Crystal Group · Cold Chain Solutions
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Crystal People <span className="text-sky-600 font-semibold">(Lite)</span>
          </h1>
          <p className="mt-2 text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
            Monthly performance check-ins for our 20-person team. Choose a role below to explore
            the prototype.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                storageMode === 'supabase' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {storageMode === 'supabase'
              ? 'Connected to Supabase Database'
              : 'Local Demo Mode (add Supabase keys in .env.local for live DB)'}
          </div>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Manager Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-sky-600 text-white flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Manager Portal</h2>
                <span className="text-xs font-medium bg-sky-50 text-sky-700 px-2.5 py-0.5 rounded-full">
                  Admin / Reviewer
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Score any of the 20 team members (1–5) across Output Quality, Attendance, and
                Teamwork, and use the <strong>AI Feedback Coach</strong> to refine comments.
              </p>
              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500">Signed in as</div>
                <div className="text-sm font-semibold text-slate-800">{MANAGER_USER.name}</div>
                <div className="text-xs text-slate-500">{MANAGER_USER.title}</div>
              </div>
            </div>

            <button
              onClick={() => onLogin(MANAGER_USER)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-medium py-2.5 px-4 text-sm transition-colors cursor-pointer"
            >
              Enter Manager Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Employee Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-4">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Employee Portal</h2>
                <span className="text-xs font-medium bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                  Timeline View
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                View your personal monthly score history, read manager feedback in a clean timeline,
                and generate an <strong>AI Growth Summary</strong>.
              </p>

              <div className="mt-4">
                <label
                  htmlFor="employee-select"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1.5"
                >
                  <Users className="w-3.5 h-3.5" />
                  Select Employee Profile (20 Team Members)
                </label>
                <select
                  id="employee-select"
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {TEAM_EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.role} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleEmployeeLogin}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-4 text-sm transition-colors cursor-pointer"
            >
              View Employee Timeline
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
