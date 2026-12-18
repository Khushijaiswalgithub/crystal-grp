'use client';

interface ScoreSelectorProps {
  label: string;
  description: string;
  value: number;
  onChange: (value: number) => void;
}

const SCORE_META: Record<number, { label: string; badge: string; activeBtn: string }> = {
  1: {
    label: 'Needs Support',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    activeBtn: 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-500/20',
  },
  2: {
    label: 'Developing',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    activeBtn: 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/20',
  },
  3: {
    label: 'Meets Expectations',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    activeBtn: 'bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-500/20',
  },
  4: {
    label: 'Exceeds',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    activeBtn: 'bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-500/20',
  },
  5: {
    label: 'Exceptional',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activeBtn: 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/20',
  },
};

export function ScoreSelector({ label, description, value, onChange }: ScoreSelectorProps) {
  const meta = SCORE_META[value] ?? SCORE_META[3];

  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 transition-colors hover:border-slate-300">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div>
          <div className="text-sm font-semibold text-slate-900">{label}</div>
          <div className="text-xs text-slate-500">{description}</div>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border shrink-0 ${meta.badge}`}
        >
          {value}/5 · {meta.label}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          const numMeta = SCORE_META[num];
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`py-2 rounded-lg text-sm font-bold transition-all cursor-pointer border ${
                active
                  ? numMeta.activeBtn
                  : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50/60'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}
