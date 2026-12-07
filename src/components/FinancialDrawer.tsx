import { useState } from 'react';
import { X, Building2, CheckCircle2 } from 'lucide-react';
import {
  CORRIDOR_OVERVIEW,
  CORRIDOR_ZONES,
  PHASE_1_CLEARANCES,
  TEN_YEAR_CASHFLOW,
  type CorridorZone,
} from '../data/corridorData.ts';

interface FinancialDrawerProps {
  open: boolean;
  onClose: () => void;
  onFocusZone: (zone: CorridorZone) => void;
}

type FinancialTab = 'zones' | 'cashflow' | 'clearances';

export function FinancialDrawer({ open, onClose, onFocusZone }: FinancialDrawerProps) {
  const [activeTab, setActiveTab] = useState<FinancialTab>('zones');

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="BOT and PPP Financial Model"
      className="fixed inset-y-0 right-0 z-40 flex w-[min(560px,100vw)] flex-col border-l border-white/15 bg-[#0c121e]/96 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-bold text-slate-50">
            BOT / PPP Financial Model & Clearances
          </h2>
          <p className="text-xs text-slate-400">
            10-Year Concession · {CORRIDOR_OVERVIEW.nhaiRevenueSharePct}% Gross Revenue Share to NHAI / State
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close financial drawer"
          className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 gap-3 border-b border-white/10 px-6 py-4 sm:grid-cols-4">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[11px] text-slate-400">Total CAPEX</div>
          <div className="mt-1 font-[var(--font-mono)] text-base font-bold text-slate-50 tabular-nums">
            ₹{CORRIDOR_OVERVIEW.totalCapexCr.toFixed(2)} Cr
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[11px] text-slate-400">Annual OPEX</div>
          <div className="mt-1 font-[var(--font-mono)] text-base font-bold text-slate-200 tabular-nums">
            ₹{CORRIDOR_OVERVIEW.annualOpexCr.toFixed(2)} Cr
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[11px] text-slate-400">Gross Revenue</div>
          <div className="mt-1 font-[var(--font-mono)] text-base font-bold text-emerald-400 tabular-nums">
            ₹{CORRIDOR_OVERVIEW.annualGrossRevenueCr.toFixed(2)} Cr
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[11px] text-slate-400">Annual EBITDA</div>
          <div className="mt-1 font-[var(--font-mono)] text-base font-bold text-amber-400 tabular-nums">
            ₹{CORRIDOR_OVERVIEW.annualEbitdaCr.toFixed(2)} Cr
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1 border-b border-white/10 px-6 py-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('zones')}
          className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'zones'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          11-Zone Breakdown
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('cashflow')}
          className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'cashflow'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          10-Yr BOT Cashflow
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clearances')}
          className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'clearances'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          Phase-1 Clearances
        </button>
      </div>

      <div className="corridor-scroll flex-1 overflow-y-auto px-6 py-4">
        {activeTab === 'zones' && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-2 font-medium">Zone</th>
                <th className="pb-2 text-right font-medium">CAPEX</th>
                <th className="pb-2 text-right font-medium">Rev/Yr</th>
                <th className="pb-2 text-right font-medium">Payback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {CORRIDOR_ZONES.map((z) => (
                <tr
                  key={z.id}
                  onClick={() => {
                    onFocusZone(z);
                    onClose();
                  }}
                  className="cursor-pointer transition-colors hover:bg-white/5"
                >
                  <td className="py-2.5 pr-2">
                    <div className="font-medium text-slate-100">
                      {z.index}. {z.name}
                    </div>
                    <div className="text-[11px] text-slate-400">{z.category}</div>
                  </td>
                  <td className="py-2.5 text-right font-[var(--font-mono)] text-slate-200 tabular-nums">
                    ₹{z.capexCr.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-[var(--font-mono)] text-emerald-400 tabular-nums">
                    ₹{z.annualRevenueCr.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-[var(--font-mono)] text-amber-300 tabular-nums">
                    {z.paybackYears.toFixed(1)}y
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'cashflow' && (
          <div>
            <p className="mb-3 text-xs text-slate-400">
              Values in ₹ Crores. Includes 12% Gross Revenue Share remitted annually to NHAI / Odisha State Authorities.
            </p>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="pb-2 font-medium">Year</th>
                  <th className="pb-2 text-right font-medium">Gross Rev</th>
                  <th className="pb-2 text-right font-medium">12% Share</th>
                  <th className="pb-2 text-right font-medium">EBITDA</th>
                  <th className="pb-2 text-right font-medium">Cumulative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {TEN_YEAR_CASHFLOW.map((row) => (
                  <tr key={row.year}>
                    <td className="py-2.5 font-[var(--font-mono)] font-medium text-slate-200 tabular-nums">
                      Yr {row.year}
                    </td>
                    <td className="py-2.5 text-right font-[var(--font-mono)] text-slate-200 tabular-nums">
                      ₹{row.grossRevenueCr.toFixed(2)}
                    </td>
                    <td className="py-2.5 text-right font-[var(--font-mono)] text-slate-400 tabular-nums">
                      ₹{row.nhaiShareCr.toFixed(2)}
                    </td>
                    <td className="py-2.5 text-right font-[var(--font-mono)] text-emerald-400 tabular-nums">
                      ₹{row.ebitdaCr.toFixed(2)}
                    </td>
                    <td
                      className={`py-2.5 text-right font-[var(--font-mono)] font-semibold tabular-nums ${
                        row.cumulativeNetCr >= 0 ? 'text-amber-300' : 'text-rose-300'
                      }`}
                    >
                      {row.cumulativeNetCr >= 0 ? '+' : ''}₹{row.cumulativeNetCr.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'clearances' && (
          <div className="space-y-3">
            {PHASE_1_CLEARANCES.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-amber-300">
                    <Building2 className="h-3.5 w-3.5" />
                    {item.authority}
                  </span>
                  <span className="font-[var(--font-mono)] text-[11px] text-slate-400">
                    {item.targetWindow}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] font-medium text-slate-100">{item.clearance}</p>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
