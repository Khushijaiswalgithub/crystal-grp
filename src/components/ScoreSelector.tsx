'use client';

interface ScoreSelectorProps {
  label: string;
  description: string;
  value: number;
  onChange: (value: number) => void;
}

const SCORE_LABELS: Record<number, string> = {
  1: 'Needs Support',
  2: 'Developing',
  3: 'Meets Expectations',
  4: 'Exceeds',
  5: 'Exceptional',
};

export function ScoreSelector({ label, description, value, onChange }: ScoreSelectorProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-sm font-semibold text-slate-800">{label}</div>
          <div className="text-xs text-slate-500">{description}</div>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 shrink-0">
          {value}/5 · {SCORE_LABELS[value]}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 mt-2">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer border ${
                active
                  ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50/50'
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
