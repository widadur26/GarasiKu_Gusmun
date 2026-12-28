import React, { useEffect, useState } from 'react';
import { Calculator, ChevronRight } from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { VehicleUnit, formatIDR } from '../data/vehicles';
import { ScrollReveal } from './ScrollReveal';

interface CreditSimulatorSectionProps {
  lang: Lang;
  units: VehicleUnit[];
  prefillUnit: VehicleUnit | null;
  onApplyCredit: (summaryText: string) => void;
}

const TENOR_OPTIONS = [
  { months: 3, labelId: '3 bln', labelEn: '3 mo' },
  { months: 6, labelId: '6 bln', labelEn: '6 mo' },
  { months: 12, labelId: '1 thn', labelEn: '1 yr' },
];

export function CreditSimulatorSection({
  lang,
  units,
  prefillUnit,
  onApplyCredit,
}: CreditSimulatorSectionProps) {
  const t = COPY[lang].credit;
  const [selectedUnitId, setSelectedUnitId] = useState<string>(units[0]?.id ?? '');
  const [price, setPrice] = useState<number>(units[0]?.price ?? 112000000);
  const [dpPercent, setDpPercent] = useState<number>(25);
  const [tenorMonths, setTenorMonths] = useState<number>(12);

  useEffect(() => {
    if (prefillUnit) {
      setSelectedUnitId(prefillUnit.id);
      setPrice(prefillUnit.price);
    }
  }, [prefillUnit]);

  const handleSelectUnit = (id: string) => {
    setSelectedUnitId(id);
    const found = units.find((u) => u.id === id);
    if (found) {
      setPrice(found.price);
    }
  };

  // Standard automotive financing indicative formula
  const dpAmount = Math.round((price * dpPercent) / 100);
  const principal = Math.max(price - dpAmount, 0);
  const annualFlatRate = tenorMonths <= 3 ? 0.045 : tenorMonths <= 6 ? 0.06 : 0.075;
  const totalInterest = principal * annualFlatRate * (tenorMonths / 12);
  const monthlyInstallment = Math.round((principal + totalInterest) / tenorMonths / 1000) * 1000;
  const adminAndInsurance = Math.round(price * 0.025 + 1500000);
  const estimatedTotalDp = dpAmount + monthlyInstallment + adminAndInsurance;

  const selectedUnit = units.find((u) => u.id === selectedUnitId);
  const selectedTenor = TENOR_OPTIONS.find((o) => o.months === tenorMonths) ?? TENOR_OPTIONS[2];

  const handleApply = () => {
    const unitLabel = selectedUnit ? selectedUnit.name : `${formatIDR(price)}`;
    const tenorLabel = lang === 'ID' ? selectedTenor.labelId : selectedTenor.labelEn;
    const msg =
      lang === 'ID'
        ? `Halo Gusmun, saya ingin mengajukan simulasi kredit untuk ${unitLabel} (Harga ${formatIDR(price)}, DP ${dpPercent}%, Tenor ${tenorLabel}, estimasi cicilan ${formatIDR(monthlyInstallment)}/bln).`
        : `Hi Gusmun, I would like to apply for financing on ${unitLabel} (Price ${formatIDR(price)}, DP ${dpPercent}%, Tenure ${tenorLabel}, est. ${formatIDR(monthlyInstallment)}/mo).`;
    onApplyCredit(msg);
  };

  return (
    <section
      id="kredit"
      className="py-16 sm:py-20 bg-white dark:bg-[#06181D] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl mb-10">
          <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#0D5466] dark:text-white leading-tight text-balance">
            {t.heading}
          </h2>
          <p className="mt-3 text-[15px] sm:text-[16px] text-[#475569] dark:text-slate-300 leading-relaxed">
            {t.subheading}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Calculator Controls */}
          <div className="lg:col-span-7 rounded-2xl bg-[#F6F9F9] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
            {/* Reference Unit Dropdown */}
            <div>
              <label
                htmlFor="credit-unit-select"
                className="block text-[13px] font-semibold text-[#0D5466] dark:text-slate-200 mb-2"
              >
                {t.selectUnit}
              </label>
              <select
                id="credit-unit-select"
                value={selectedUnitId}
                onChange={(e) => handleSelectUnit(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] font-medium text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466] cursor-pointer"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {formatIDR(u.price)}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Slider */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <label
                  htmlFor="credit-price-range"
                  className="text-[13px] font-semibold text-[#0D5466] dark:text-slate-200"
                >
                  {t.customPrice}
                </label>
                <span className="text-[16px] font-extrabold text-[#0D5466] dark:text-[#BC832A] tabular-nums">
                  {formatIDR(price)}
                </span>
              </div>
              <input
                id="credit-price-range"
                type="range"
                min={15000000}
                max={500000000}
                step={1000000}
                value={price}
                onChange={(e) => {
                  setPrice(Number(e.target.value));
                  setSelectedUnitId('');
                }}
                className="w-full accent-[#0D5466] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mt-1">
                <span>Rp 15 jt</span>
                <span>Rp 250 jt</span>
                <span>Rp 500 jt</span>
              </div>
            </div>

            {/* Down Payment Slider */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <label
                  htmlFor="credit-dp-range"
                  className="text-[13px] font-semibold text-[#0D5466] dark:text-slate-200"
                >
                  {t.downPayment} ({dpPercent}%)
                </label>
                <span className="text-[15px] font-bold text-[#0D5466] dark:text-white tabular-nums">
                  {formatIDR(dpAmount)}
                </span>
              </div>
              <input
                id="credit-dp-range"
                type="range"
                min={15}
                max={50}
                step={5}
                value={dpPercent}
                onChange={(e) => setDpPercent(Number(e.target.value))}
                className="w-full accent-[#0D5466] dark:accent-[#BC832A] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mt-1">
                <span>15%</span>
                <span>30%</span>
                <span>50%</span>
              </div>
            </div>

            {/* Tenor Segmented Buttons */}
            <div>
              <span className="block text-[13px] font-semibold text-[#0D5466] dark:text-slate-200 mb-2.5">
                {t.tenor}
              </span>
              <div className="grid grid-cols-3 gap-3">
                {TENOR_OPTIONS.map((opt) => {
                  const active = tenorMonths === opt.months;
                  return (
                    <button
                      key={opt.months}
                      type="button"
                      onClick={() => setTenorMonths(opt.months)}
                      className={`py-3 rounded-xl text-[14px] font-bold border transition-all tabular-nums cursor-pointer ${
                        active
                          ? 'bg-[#0D5466] border-[#0D5466] text-white shadow-sm'
                          : 'bg-white dark:bg-[#082128] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300 hover:border-[#0D5466]'
                      }`}
                    >
                      {lang === 'ID' ? opt.labelId : opt.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Summary Result Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0D5466] dark:bg-[#082932] text-white p-6 sm:p-8 flex flex-col justify-between border border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 text-[#BC832A] text-[13px] font-semibold">
                <Calculator className="w-4 h-4" />
                <span>{t.monthlyEst}</span>
              </div>

              <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[32px] sm:text-[38px] font-extrabold tracking-tight tabular-nums">
                  {formatIDR(monthlyInstallment)}
                </span>
                <span className="text-white/70 text-[14px] font-medium">
                  /{lang === 'ID' ? 'bulan' : 'month'}
                </span>
              </div>

              <div className="mt-6 pt-6 border-t border-white/15 space-y-3.5 text-[14px]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-white/75">{t.loanPrincipal}</span>
                  <span className="font-bold tabular-nums">{formatIDR(principal)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-white/75">{t.totalDpEst}</span>
                  <span className="font-bold tabular-nums text-[#BC832A]">
                    {formatIDR(estimatedTotalDp)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-white/75">{t.interestRate}</span>
                  <span className="font-bold tabular-nums">
                    {(annualFlatRate * 100).toFixed(1)}% / thn
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={handleApply}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#BC832A] hover:bg-[#A36F1F] active:scale-[0.99] text-white text-[14px] font-bold shadow-lg shadow-[#BC832A]/25 transition-all cursor-pointer"
              >
                <span>{t.applyCta}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
              <p className="text-[11px] leading-relaxed text-white/60">
                {t.disclaimer}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
