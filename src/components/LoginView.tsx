'use client';

import { useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Snowflake,
  ArrowRight,
  Users,
  Sparkles,
  LineChart,
  Database,
} from 'lucide-react';
import { MANAGER_USER, TEAM_EMPLOYEES } from '@/lib/employees';
import { SessionUser } from '@/lib/types';

interface LoginViewProps {
  onLogin: (user: SessionUser) => void;
  storageMode: 'supabase' | 'local-demo';
}

const FEATURED_EMPLOYEE_IDS = ['emp-01', 'emp-02', 'emp-03', 'emp-04'];

export function LoginView({ onLogin, storageMode }: LoginViewProps) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(TEAM_EMPLOYEES[0].id);

  const handleEmployeeLogin = (idOverride?: string) => {
    const targetId = idOverride ?? selectedEmployeeId;
    const emp = TEAM_EMPLOYEES.find((e) => e.id === targetId) ?? TEAM_EMPLOYEES[0];
    onLogin({
      id: emp.id,
      name: emp.name,
      role: 'employee',
      title: emp.role,
      department: emp.department,
    });
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center px-4 py-12 bg-slate-950 text-slate-100">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none absolute -top-40 -left-32 w-96 h-96 rounded-full bg-sky-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-4xl">
        {/* Brand Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/25 text-sky-300 text-xs font-semibold tracking-wide uppercase mb-4">
            <Snowflake className="w-3.5 h-3.5" />
            Crystal Group · Cold Chain Solution Company
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Crystal People{' '}
            <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
              (Lite)
            </span>
          </h1>
          <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Monthly performance check-ins for our 20-person team — combining structured 1–5
            scoring, clean employee timelines, and AI-powered coaching.
          </p>

          {/* Status & Feature Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 bg-slate-900/80 border border-slate-700/80 px-3 py-1.5 rounded-full">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span
                className={`w-2 h-2 rounded-full ${
                  storageMode === 'supabase' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {storageMode === 'supabase' ? 'Supabase Live DB' : 'Local Demo Mode'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 bg-slate-900/80 border border-slate-700/80 px-3 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Gemini AI Coach & Insights
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 bg-slate-900/80 border border-slate-700/80 px-3 py-1.5 rounded-full">
              <LineChart className="w-3.5 h-3.5 text-sky-400" />
              20 Team Members
            </span>
          </div>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Manager Card */}
          <div className="group bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-800 hover:border-sky-500/50 p-6 shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-sky-500/20">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-400/25 px-3 py-1 rounded-full">
                  Manager Role
                </span>
              </div>

              <h2 className="text-xl font-bold text-white">Manager Console</h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Score all 20 team members (1–5) on Output Quality, Attendance & Teamwork. Use{' '}
                <span className="text-sky-300 font-medium">AI Feedback Coach</span> &{' '}
                <span className="text-sky-300 font-medium">AI Team Pulse</span>.
              </p>

              <div className="mt-5 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-500/20 text-sky-300 font-bold text-xs flex items-center justify-center border border-sky-400/30">
                  RM
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Signed in as
                  </div>
                  <div className="text-sm font-semibold text-white">{MANAGER_USER.name}</div>
                  <div className="text-xs text-slate-400">{MANAGER_USER.title}</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => onLogin(MANAGER_USER)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold py-3 px-4 text-sm shadow-lg shadow-sky-500/25 transition-all cursor-pointer"
            >
              Enter Manager Dashboard
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Employee Card */}
          <div className="group bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-800 hover:border-emerald-500/50 p-6 shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <UserCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 px-3 py-1 rounded-full">
                  Employee Role
                </span>
              </div>

              <h2 className="text-xl font-bold text-white">Employee Timeline</h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Explore personal monthly score history, manager feedback timeline, and generate an{' '}
                <span className="text-emerald-300 font-medium">AI Growth Summary</span>.
              </p>

              {/* Quick-pick pills for seeded employees */}
              <div className="mt-4">
                <div className="text-[11px] font-medium text-slate-400 mb-1.5">
                  Quick-open profiles with history:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TEAM_EMPLOYEES.filter((e) => FEATURED_EMPLOYEE_IDS.includes(e.id)).map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => handleEmployeeLogin(emp.id)}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-500/20 text-slate-200 hover:text-emerald-200 border border-slate-700 hover:border-emerald-500/40 transition-colors cursor-pointer"
                    >
                      {emp.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="employee-select"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  Or choose any of the 20 team members
                </label>
                <select
                  id="employee-select"
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              onClick={() => handleEmployeeLogin()}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold py-3 px-4 text-sm shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
            >
              View Employee Timeline
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
