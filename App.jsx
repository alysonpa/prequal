import { useState, useMemo } from 'react';
import {
  Plus, Trash2, Users, Building2, Target as TargetIcon, Settings2,
  TrendingUp, CheckCircle2, XCircle, Info, Calculator, Wallet,
  Banknote, ChevronRight, Home, Activity, PiggyBank, AlertTriangle
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────

const toNum = (v) => {
  if (v === '' || v === null || v === undefined) return 0;
  const n = parseFloat(v);
  return isNaN(n) ? 0 : n;
};

const fmtCAD = (n) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(n);
};

const fmtCAD2 = (n) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
};

const fmtPct = (n, d = 1) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  return `${n.toFixed(d)} %`;
};

const fmtNum = (n) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  return new Intl.NumberFormat('fr-CA', { maximumFractionDigits: 0 }).format(n);
};

// Paiement mensuel hypothécaire (capital + intérêt)
const calcMonthlyPayment = (principal, annualRatePct, years) => {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  if (r === 0) return principal / n;
  return principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
};

// Capital maximal supporté par un paiement mensuel donné
const calcMaxPrincipal = (monthlyPayment, annualRatePct, years) => {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (monthlyPayment <= 0 || n <= 0) return 0;
  if (r === 0) return monthlyPayment * n;
  return monthlyPayment * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));
};

// ─────────────────────────────────────────────────────────────
// PRIMITIVES UI
// ─────────────────────────────────────────────────────────────

function NumberField({ label, value, onChange, suffix, prefix, hint, step = 1, min, max }) {
  return (
    <label className="block">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium">
          {label}
        </span>
        {hint && (
          <span title={hint} className="text-zinc-600 cursor-help">
            <Info size={11} />
          </span>
        )}
      </div>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value === 0 || value === '' ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          step={step}
          min={min}
          max={max}
          className={`w-full bg-[#0C0C0C] border border-zinc-800 rounded text-sm font-mono text-[#FAFAFA]
            focus:outline-none focus:border-[#C4A661] focus:ring-1 focus:ring-[#C4A661]/20
            transition-colors placeholder:text-zinc-700 tabular-nums
            ${prefix ? 'pl-6' : 'pl-3'} ${suffix ? 'pr-10' : 'pr-3'} py-2`}
          placeholder="0"
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

function TextField({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium mb-1.5">
        {label}
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#0C0C0C] border border-zinc-800 rounded px-3 py-2 text-sm text-[#FAFAFA]
          focus:outline-none focus:border-[#C4A661] focus:ring-1 focus:ring-[#C4A661]/20
          transition-colors placeholder:text-zinc-700"
      />
    </label>
  );
}

function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div
        onClick={() => onChange(!checked)}
        className={`w-4 h-4 rounded border transition-all flex items-center justify-center
          ${checked
            ? 'bg-[#C4A661] border-[#C4A661]'
            : 'bg-transparent border-zinc-700 hover:border-zinc-500'}`}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="w-3 h-3 text-[#0C0C0C]">
            <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span className="text-xs text-zinc-300">{label}</span>
    </label>
  );
}

function Card({ children, className = '' }) {
  return (
    <div className={`bg-[#131313] border border-zinc-800/80 rounded-lg ${className}`}>
      {children}
    </div>
  );
}

function SectionHeader({ number, title, subtitle, action }) {
  return (
    <div className="flex items-end justify-between mb-6 pb-4 border-b border-zinc-800/80">
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-xs text-zinc-600 tabular-nums tracking-wider">
          {number}
        </span>
        <div>
          <h2 className="font-display text-2xl font-light tracking-tight text-[#FAFAFA]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

// Barre de ratio avec limite
function RatioBar({ value, max, label }) {
  const pct = Math.min(100, (value / max) * 100);
  const ok = value <= max;
  const warn = value > max * 0.85 && value <= max;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] text-zinc-400 font-medium">{label}</span>
        <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
          <span className={`text-sm ${ok ? 'text-[#FAFAFA]' : 'text-rose-400'}`}>
            {fmtPct(value)}
          </span>
          <span className="text-[10px] text-zinc-600">/ {fmtPct(max, 0)}</span>
        </div>
      </div>
      <div className="h-1 bg-zinc-900 rounded-full overflow-hidden relative">
        <div
          className={`h-full rounded-full transition-all duration-500
            ${!ok ? 'bg-rose-500' : warn ? 'bg-[#C4A661]' : 'bg-emerald-500'}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
        {!ok && (
          <div
            className="absolute top-0 h-full bg-rose-500/30"
            style={{ left: '100%', width: `${((value - max) / max) * 100}%` }}
          />
        )}
      </div>
    </div>
  );
}

function KPI({ label, value, sub, tone = 'default', big = false }) {
  const toneCls = {
    default: 'text-[#FAFAFA]',
    positive: 'text-emerald-400',
    negative: 'text-rose-400',
    accent: 'text-[#C4A661]',
  }[tone];
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium mb-2">
        {label}
      </div>
      <div className={`font-display font-light tabular-nums ${big ? 'text-4xl' : 'text-2xl'} ${toneCls}`}>
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-zinc-500 mt-1">{sub}</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────

export default function MortgagePrequal() {
  // ─── STATE ─────────────────────────────────────────────────

  const [assumptions, setAssumptions] = useState({
    contractRate: 5.25,          // taux contractuel %
    amortization: 25,            // années
    maxGDS: 39,                  // ABD max %
    maxTDS: 44,                  // ATD max %
    maxLTVRefi: 80,              // refi max %
    maxLTVHELOC: 65,             // marge hyp max %
    rentalRetention: 50,         // % du loyer retenu comme revenu
  });

  const [investors, setInvestors] = useState([
    { id: 1, name: 'Investisseur 1', grossIncome: 0, otherIncome: 0, monthlyDebts: 0, creditScore: 720 },
    { id: 2, name: 'Investisseur 2', grossIncome: 0, otherIncome: 0, monthlyDebts: 0, creditScore: 720 },
    { id: 3, name: 'Investisseur 3', grossIncome: 0, otherIncome: 0, monthlyDebts: 0, creditScore: 720 },
  ]);

  const [properties, setProperties] = useState([
    {
      id: 1,
      name: 'Immeuble 1',
      owners: [1, 2],
      marketValue: 0,
      mortgageBalance: 0,
      monthlyMortgagePayment: 0,
      annualTax: 0,
      annualHeating: 0,
      monthlyMaintenance: 0,
      monthlyRent: 0,
      isPrincipal: false,
    },
  ]);

  const [target, setTarget] = useState({
    price: 0,
    downPaymentPct: 20,
    annualTax: 0,
    annualHeating: 1800,
    monthlyMaintenance: 0,
    monthlyRent: 0,
    isInvestment: true,
    liquidities: 0,
  });

  // ─── CALCULS DÉRIVÉS ───────────────────────────────────────

  const results = useMemo(() => {
    const qualifyingRate = Math.max(toNum(assumptions.contractRate) + 2, 5.25);
    const amort = toNum(assumptions.amortization);
    const retention = toNum(assumptions.rentalRetention) / 100;

    // Revenus
    const grossIncomeAnnual = investors.reduce(
      (s, i) => s + toNum(i.grossIncome) + toNum(i.otherIncome),
      0
    );

    const existingRentAnnual = properties.reduce(
      (s, p) => s + toNum(p.monthlyRent) * 12,
      0
    );
    const retainedExistingRent = existingRentAnnual * retention;

    const targetRentRetained = target.isInvestment
      ? toNum(target.monthlyRent) * 12 * retention
      : 0;

    const qualifyingIncomeAnnual =
      grossIncomeAnnual + retainedExistingRent + targetRentRetained;
    const monthlyIncome = qualifyingIncomeAnnual / 12;

    // Courant (sans nouvel achat)
    const currentIncomeAnnual = grossIncomeAnnual + retainedExistingRent;
    const currentMonthlyIncome = currentIncomeAnnual / 12;

    // PITH par immeuble existant
    const existingPITHByProperty = properties.map((p) => {
      return (
        toNum(p.monthlyMortgagePayment) +
        toNum(p.annualTax) / 12 +
        toNum(p.annualHeating) / 12 +
        0.5 * toNum(p.monthlyMaintenance)
      );
    });
    const existingPITH = existingPITHByProperty.reduce((s, v) => s + v, 0);

    // PITH de la résidence principale (pour ABD courant)
    const principalPITH = properties.reduce((s, p, idx) => {
      if (p.isPrincipal) return s + existingPITHByProperty[idx];
      return s;
    }, 0);

    // Dettes personnelles
    const otherDebts = investors.reduce(
      (s, i) => s + toNum(i.monthlyDebts),
      0
    );

    // Ratios courants
    const currentGDS =
      currentMonthlyIncome > 0 ? (principalPITH / currentMonthlyIncome) * 100 : 0;
    const currentTDS =
      currentMonthlyIncome > 0
        ? ((existingPITH + otherDebts) / currentMonthlyIncome) * 100
        : 0;

    // Nouvel achat
    const targetPrice = toNum(target.price);
    const dpPct = toNum(target.downPaymentPct) / 100;
    const targetMortgageAmount = targetPrice * (1 - dpPct);
    const targetMonthlyPayment = calcMonthlyPayment(
      targetMortgageAmount,
      qualifyingRate,
      amort
    );
    const targetPITH =
      targetMonthlyPayment +
      toNum(target.annualTax) / 12 +
      toNum(target.annualHeating) / 12 +
      0.5 * toNum(target.monthlyMaintenance);

    // Ratios projetés (inclut revenu du loyer du nouvel achat si investissement)
    const projectedGDS =
      monthlyIncome > 0
        ? (target.isInvestment
            ? principalPITH / monthlyIncome
            : targetPITH / monthlyIncome) * 100
        : 0;
    const projectedTDS =
      monthlyIncome > 0
        ? ((targetPITH + existingPITH + otherDebts) / monthlyIncome) * 100
        : 0;

    const qualifiesGDS = projectedGDS <= toNum(assumptions.maxGDS);
    const qualifiesTDS = projectedTDS <= toNum(assumptions.maxTDS);
    const qualifies =
      qualifiesGDS && qualifiesTDS && targetMortgageAmount > 0;

    // Capacité d'achat maximale (PITH max selon ABD/ATD)
    const maxPITH_ATD =
      (toNum(assumptions.maxTDS) / 100) * monthlyIncome -
      existingPITH -
      otherDebts;
    const maxPITH_ABD =
      target.isInvestment
        ? Infinity // si investissement, ABD contraint par la résidence principale existante seulement
        : (toNum(assumptions.maxGDS) / 100) * monthlyIncome;
    const maxNewPITH = Math.max(0, Math.min(maxPITH_ATD, maxPITH_ABD));
    const maxNewMortgagePmt =
      maxNewPITH -
      toNum(target.annualTax) / 12 -
      toNum(target.annualHeating) / 12 -
      0.5 * toNum(target.monthlyMaintenance);
    const maxMortgageAmount =
      maxNewMortgagePmt > 0
        ? calcMaxPrincipal(maxNewMortgagePmt, qualifyingRate, amort)
        : 0;
    const maxPurchasePrice =
      dpPct < 1 && dpPct >= 0 ? maxMortgageAmount / (1 - dpPct) : 0;

    // Équité extractible par immeuble
    const equityByProperty = properties.map((p) => {
      const mv = toNum(p.marketValue);
      const bal = toNum(p.mortgageBalance);
      const currentEquity = Math.max(0, mv - bal);
      const refiCapacity = Math.max(
        0,
        (mv * toNum(assumptions.maxLTVRefi)) / 100 - bal
      );
      const helocCapacity = Math.max(
        0,
        (mv * toNum(assumptions.maxLTVHELOC)) / 100 - bal
      );
      return { currentEquity, refiCapacity, helocCapacity };
    });

    const totalRefiCapacity = equityByProperty.reduce(
      (s, e) => s + e.refiCapacity,
      0
    );
    const totalHELOCCapacity = equityByProperty.reduce(
      (s, e) => s + e.helocCapacity,
      0
    );
    const totalCurrentEquity = equityByProperty.reduce(
      (s, e) => s + e.currentEquity,
      0
    );

    // Fonds disponibles pour nouveau achat
    const liquidities = toNum(target.liquidities);
    const availableForDown = liquidities + totalRefiCapacity;
    const availableForDownConservative = liquidities + totalHELOCCapacity;

    // Mise de fonds requise pour la cible
    const requiredDown = targetPrice * dpPct;
    const downGap = requiredDown - availableForDown;

    return {
      qualifyingRate,
      grossIncomeAnnual,
      retainedExistingRent,
      targetRentRetained,
      qualifyingIncomeAnnual,
      monthlyIncome,
      currentIncomeAnnual,
      currentMonthlyIncome,
      existingPITH,
      existingPITHByProperty,
      principalPITH,
      otherDebts,
      currentGDS,
      currentTDS,
      targetMortgageAmount,
      targetMonthlyPayment,
      targetPITH,
      projectedGDS,
      projectedTDS,
      qualifiesGDS,
      qualifiesTDS,
      qualifies,
      maxNewPITH,
      maxMortgageAmount,
      maxPurchasePrice,
      equityByProperty,
      totalRefiCapacity,
      totalHELOCCapacity,
      totalCurrentEquity,
      availableForDown,
      availableForDownConservative,
      requiredDown,
      downGap,
    };
  }, [assumptions, investors, properties, target]);

  // ─── HANDLERS ──────────────────────────────────────────────

  const updateAssumption = (k, v) => setAssumptions((p) => ({ ...p, [k]: v }));
  const updateInvestor = (id, k, v) =>
    setInvestors((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [k]: v } : i))
    );
  const updateProperty = (id, k, v) =>
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [k]: v } : p))
    );
  const updateTarget = (k, v) => setTarget((p) => ({ ...p, [k]: v }));

  const addInvestor = () => {
    const newId = Math.max(0, ...investors.map((i) => i.id)) + 1;
    setInvestors((p) => [
      ...p,
      {
        id: newId,
        name: `Investisseur ${newId}`,
        grossIncome: 0,
        otherIncome: 0,
        monthlyDebts: 0,
        creditScore: 720,
      },
    ]);
  };
  const removeInvestor = (id) => {
    if (investors.length <= 1) return;
    setInvestors((p) => p.filter((i) => i.id !== id));
    setProperties((p) =>
      p.map((pr) => ({ ...pr, owners: pr.owners.filter((o) => o !== id) }))
    );
  };
  const addProperty = () => {
    const newId = Math.max(0, ...properties.map((p) => p.id)) + 1;
    setProperties((p) => [
      ...p,
      {
        id: newId,
        name: `Immeuble ${newId}`,
        owners: investors.map((i) => i.id),
        marketValue: 0,
        mortgageBalance: 0,
        monthlyMortgagePayment: 0,
        annualTax: 0,
        annualHeating: 0,
        monthlyMaintenance: 0,
        monthlyRent: 0,
        isPrincipal: false,
      },
    ]);
  };
  const removeProperty = (id) => {
    setProperties((p) => p.filter((pr) => pr.id !== id));
  };
  const togglePropertyOwner = (propId, ownerId) => {
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== propId) return p;
        const has = p.owners.includes(ownerId);
        return {
          ...p,
          owners: has
            ? p.owners.filter((o) => o !== ownerId)
            : [...p.owners, ownerId],
        };
      })
    );
  };

  // ─── RENDU ─────────────────────────────────────────────────

  const maxGDS = toNum(assumptions.maxGDS);
  const maxTDS = toNum(assumptions.maxTDS);

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-[#FAFAFA] font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..700&family=Inter:wght@300..700&family=JetBrains+Mono:wght@400..600&display=swap');
        .font-display { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; }
        .font-sans { font-family: 'Inter', system-ui, sans-serif; font-feature-settings: 'cv11', 'ss01'; }
        .font-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { opacity: 0; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>

      {/* HEADER */}
      <header className="border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-6 py-8 flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-7 h-7 rounded bg-gradient-to-br from-[#C4A661] to-[#8B7540] flex items-center justify-center">
                <Calculator size={14} className="text-[#0C0C0C]" />
              </div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                Préqualification hypothécaire
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-light tracking-tight leading-none">
              Simulateur d'acquisition
              <span className="text-[#C4A661] italic font-normal"> immobilière</span>
            </h1>
            <p className="text-sm text-zinc-500 mt-3 max-w-xl">
              Évaluation de capacité d'emprunt, ratios ABD/ATD et équité extractible
              pour investisseurs multiples. Basé sur les règles canadiennes en vigueur.
            </p>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-600 mb-1">
              Statut global
            </div>
            {toNum(target.price) === 0 ? (
              <div className="text-xs text-zinc-500 italic">
                Entrer un achat cible
              </div>
            ) : results.qualifies ? (
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 size={16} />
                <span className="text-sm font-medium">Qualifie</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-rose-400">
                <XCircle size={16} />
                <span className="text-sm font-medium">Ne qualifie pas</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* DASHBOARD KPI */}
      <section className="border-b border-zinc-800/80 bg-gradient-to-b from-[#0F0F0F] to-[#0C0C0C]">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          <KPI
            label="Revenu qualifiant"
            value={fmtCAD(results.qualifyingIncomeAnnual)}
            sub={`Avec ${fmtPct(toNum(assumptions.rentalRetention), 0)} du loyer retenu`}
          />
          <KPI
            label="Capacité d'achat max"
            value={fmtCAD(results.maxPurchasePrice)}
            sub={`Hyp. max: ${fmtCAD(results.maxMortgageAmount)}`}
            tone="accent"
          />
          <KPI
            label="Équité extractible (80%)"
            value={fmtCAD(results.totalRefiCapacity)}
            sub={`Par refinancement des immeubles`}
          />
          <KPI
            label="Fonds pour mise de fonds"
            value={fmtCAD(results.availableForDown)}
            sub={
              toNum(target.liquidities) > 0
                ? `Dont ${fmtCAD(toNum(target.liquidities))} en liquide`
                : `Équité refi + liquidités`
            }
            tone="accent"
          />
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-16">
        {/* ────── SECTION 1: HYPOTHÈSES ────── */}
        <section>
          <SectionHeader
            number="01"
            title="Hypothèses"
            subtitle="Taux, ratios et paramètres réglementaires"
          />
          <Card className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              <NumberField
                label="Taux contractuel"
                value={assumptions.contractRate}
                onChange={(v) => updateAssumption('contractRate', v)}
                suffix="%"
                step={0.05}
                hint="Taux offert par votre prêteur"
              />
              <div>
                <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium mb-1.5 flex items-center gap-1.5">
                  Taux de qualification
                  <span
                    title="Max(taux + 2 %, 5.25 %) — stress test B-20"
                    className="text-zinc-600 cursor-help"
                  >
                    <Info size={11} />
                  </span>
                </div>
                <div className="px-3 py-2 bg-[#0C0C0C] border border-zinc-800/50 rounded text-sm font-mono tabular-nums text-[#C4A661]">
                  {fmtPct(results.qualifyingRate, 2)}
                </div>
              </div>
              <NumberField
                label="Amortissement"
                value={assumptions.amortization}
                onChange={(v) => updateAssumption('amortization', v)}
                suffix="ans"
                step={1}
                min={5}
                max={35}
              />
              <NumberField
                label="% loyer retenu"
                value={assumptions.rentalRetention}
                onChange={(v) => updateAssumption('rentalRetention', v)}
                suffix="%"
                step={5}
                hint="Portion du revenu de loyer reconnue par le prêteur (typ. 50-80 %)"
              />
              <NumberField
                label="ABD max"
                value={assumptions.maxGDS}
                onChange={(v) => updateAssumption('maxGDS', v)}
                suffix="%"
                step={1}
                hint="Amortissement brut de la dette — typ. 39 %"
              />
              <NumberField
                label="ATD max"
                value={assumptions.maxTDS}
                onChange={(v) => updateAssumption('maxTDS', v)}
                suffix="%"
                step={1}
                hint="Amortissement total de la dette — typ. 44 %"
              />
              <NumberField
                label="LTV refinancement"
                value={assumptions.maxLTVRefi}
                onChange={(v) => updateAssumption('maxLTVRefi', v)}
                suffix="%"
                step={1}
                hint="Ratio prêt/valeur max en refi — 80 % au Canada"
              />
              <NumberField
                label="LTV marge hyp."
                value={assumptions.maxLTVHELOC}
                onChange={(v) => updateAssumption('maxLTVHELOC', v)}
                suffix="%"
                step={1}
                hint="Ratio prêt/valeur max pour marge de crédit hyp. — 65 %"
              />
            </div>
          </Card>
        </section>

        {/* ────── SECTION 2: INVESTISSEURS ────── */}
        <section>
          <SectionHeader
            number="02"
            title="Investisseurs"
            subtitle={`${investors.length} investisseur${investors.length > 1 ? 's' : ''} au dossier`}
            action={
              <button
                onClick={addInvestor}
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#C4A661] transition-colors px-3 py-1.5 border border-zinc-800 rounded hover:border-[#C4A661]/40"
              >
                <Plus size={13} />
                Ajouter
              </button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {investors.map((inv, idx) => (
              <Card key={inv.id} className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono text-zinc-600 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Users size={13} className="text-zinc-600" />
                    </div>
                    <input
                      type="text"
                      value={inv.name}
                      onChange={(e) =>
                        updateInvestor(inv.id, 'name', e.target.value)
                      }
                      className="font-display text-lg font-light bg-transparent border-0 border-b border-transparent hover:border-zinc-800 focus:border-[#C4A661] focus:outline-none transition-colors w-full -ml-0.5 pl-0.5"
                    />
                  </div>
                  {investors.length > 1 && (
                    <button
                      onClick={() => removeInvestor(inv.id)}
                      className="text-zinc-600 hover:text-rose-400 transition-colors p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  <NumberField
                    label="Revenu brut annuel"
                    value={inv.grossIncome}
                    onChange={(v) => updateInvestor(inv.id, 'grossIncome', v)}
                    prefix="$"
                    step={1000}
                  />
                  <NumberField
                    label="Autres revenus annuels"
                    value={inv.otherIncome}
                    onChange={(v) => updateInvestor(inv.id, 'otherIncome', v)}
                    prefix="$"
                    step={500}
                    hint="Boni, REER, dividendes documentés, etc."
                  />
                  <NumberField
                    label="Dettes mensuelles (hors hyp.)"
                    value={inv.monthlyDebts}
                    onChange={(v) => updateInvestor(inv.id, 'monthlyDebts', v)}
                    prefix="$"
                    step={50}
                    hint="Cartes crédit (3 % solde), prêts auto, marges, prêts étudiants"
                  />
                  <NumberField
                    label="Cote de crédit"
                    value={inv.creditScore}
                    onChange={(v) => updateInvestor(inv.id, 'creditScore', v)}
                    step={10}
                    hint="Informatif — 680+ recommandé pour investissement"
                  />
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* ────── SECTION 3: IMMEUBLES EXISTANTS ────── */}
        <section>
          <SectionHeader
            number="03"
            title="Immeubles actuels"
            subtitle={`${properties.length} immeuble${properties.length > 1 ? 's' : ''} détenu${properties.length > 1 ? 's' : ''}`}
            action={
              <button
                onClick={addProperty}
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#C4A661] transition-colors px-3 py-1.5 border border-zinc-800 rounded hover:border-[#C4A661]/40"
              >
                <Plus size={13} />
                Ajouter immeuble
              </button>
            }
          />
          <div className="space-y-5">
            {properties.length === 0 && (
              <Card className="p-8 text-center text-zinc-500 text-sm">
                Aucun immeuble. Cliquer sur « Ajouter immeuble » pour commencer.
              </Card>
            )}
            {properties.map((p, idx) => {
              const eq = results.equityByProperty[idx];
              const pith = results.existingPITHByProperty[idx];
              return (
                <Card key={p.id} className="p-6">
                  <div className="flex items-start justify-between mb-5 pb-4 border-b border-zinc-800/60">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono text-zinc-600 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <Building2 size={13} className="text-zinc-600" />
                      </div>
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) => updateProperty(p.id, 'name', e.target.value)}
                        className="font-display text-xl font-light bg-transparent border-0 border-b border-transparent hover:border-zinc-800 focus:border-[#C4A661] focus:outline-none transition-colors w-full -ml-0.5 pl-0.5"
                      />
                    </div>
                    <button
                      onClick={() => removeProperty(p.id)}
                      className="text-zinc-600 hover:text-rose-400 transition-colors p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Propriétaires */}
                  <div className="mb-5">
                    <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium mb-2">
                      Propriétaires
                    </div>
                    <div className="flex flex-wrap gap-4">
                      {investors.map((inv) => (
                        <Checkbox
                          key={inv.id}
                          label={inv.name}
                          checked={p.owners.includes(inv.id)}
                          onChange={() => togglePropertyOwner(p.id, inv.id)}
                        />
                      ))}
                      <Checkbox
                        label="Résidence principale"
                        checked={p.isPrincipal}
                        onChange={(v) => updateProperty(p.id, 'isPrincipal', v)}
                      />
                    </div>
                  </div>

                  {/* Valeurs financières */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                    <NumberField
                      label="Valeur marchande"
                      value={p.marketValue}
                      onChange={(v) => updateProperty(p.id, 'marketValue', v)}
                      prefix="$"
                      step={5000}
                    />
                    <NumberField
                      label="Solde hypothécaire"
                      value={p.mortgageBalance}
                      onChange={(v) => updateProperty(p.id, 'mortgageBalance', v)}
                      prefix="$"
                      step={1000}
                    />
                    <NumberField
                      label="Paiement hyp. mensuel"
                      value={p.monthlyMortgagePayment}
                      onChange={(v) =>
                        updateProperty(p.id, 'monthlyMortgagePayment', v)
                      }
                      prefix="$"
                      step={50}
                    />
                    <NumberField
                      label="Loyer mensuel"
                      value={p.monthlyRent}
                      onChange={(v) => updateProperty(p.id, 'monthlyRent', v)}
                      prefix="$"
                      step={50}
                      hint="Total de tous les logements"
                    />
                    <NumberField
                      label="Taxes annuelles"
                      value={p.annualTax}
                      onChange={(v) => updateProperty(p.id, 'annualTax', v)}
                      prefix="$"
                      step={100}
                      hint="Municipales + scolaires"
                    />
                    <NumberField
                      label="Chauffage annuel"
                      value={p.annualHeating}
                      onChange={(v) => updateProperty(p.id, 'annualHeating', v)}
                      prefix="$"
                      step={100}
                    />
                    <NumberField
                      label="Entretien / réparation mensuels"
                      value={p.monthlyMaintenance}
                      onChange={(v) =>
                        updateProperty(p.id, 'monthlyMaintenance', v)
                      }
                      prefix="$"
                      step={25}
                      hint="50 % inclus dans PITH"
                    />
                  </div>

                  {/* Résumé calculé de l'immeuble */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-[#0C0C0C] rounded border border-zinc-800/60">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-600 mb-1">
                        PITH mensuel
                      </div>
                      <div className="text-sm font-mono text-zinc-300 tabular-nums">
                        {fmtCAD(pith)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-600 mb-1">
                        Équité actuelle
                      </div>
                      <div className="text-sm font-mono text-zinc-300 tabular-nums">
                        {fmtCAD(eq?.currentEquity || 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-600 mb-1">
                        Refi dispo (80 %)
                      </div>
                      <div className="text-sm font-mono text-[#C4A661] tabular-nums">
                        {fmtCAD(eq?.refiCapacity || 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-600 mb-1">
                        Marge hyp. (65 %)
                      </div>
                      <div className="text-sm font-mono text-zinc-300 tabular-nums">
                        {fmtCAD(eq?.helocCapacity || 0)}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ────── SECTION 4: NOUVEL ACHAT ────── */}
        <section>
          <SectionHeader
            number="04"
            title="Nouvel achat visé"
            subtitle="Paramètres de l'acquisition projetée"
          />
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium mb-3">
                  Cadre de l'achat
                </div>
                <div className="flex gap-4 mb-5">
                  <Checkbox
                    label="Investissement locatif"
                    checked={target.isInvestment}
                    onChange={(v) => updateTarget('isInvestment', v)}
                  />
                  <Checkbox
                    label="Résidence principale"
                    checked={!target.isInvestment}
                    onChange={(v) => updateTarget('isInvestment', !v)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <NumberField
                    label="Prix d'achat visé"
                    value={target.price}
                    onChange={(v) => updateTarget('price', v)}
                    prefix="$"
                    step={5000}
                  />
                  <NumberField
                    label="Mise de fonds"
                    value={target.downPaymentPct}
                    onChange={(v) => updateTarget('downPaymentPct', v)}
                    suffix="%"
                    step={1}
                    hint="Min. 20 % pour investissement locatif"
                  />
                  <NumberField
                    label="Liquidités disponibles"
                    value={target.liquidities}
                    onChange={(v) => updateTarget('liquidities', v)}
                    prefix="$"
                    step={1000}
                    hint="Cash dispo pour mise de fonds"
                  />
                  {target.isInvestment && (
                    <NumberField
                      label="Loyer mensuel attendu"
                      value={target.monthlyRent}
                      onChange={(v) => updateTarget('monthlyRent', v)}
                      prefix="$"
                      step={50}
                    />
                  )}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium mb-3">
                  Coûts de propriété
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <NumberField
                    label="Taxes annuelles"
                    value={target.annualTax}
                    onChange={(v) => updateTarget('annualTax', v)}
                    prefix="$"
                    step={100}
                    hint="Typ. 1 % de la valeur"
                  />
                  <NumberField
                    label="Chauffage annuel"
                    value={target.annualHeating}
                    onChange={(v) => updateTarget('annualHeating', v)}
                    prefix="$"
                    step={100}
                    hint="Défaut 1 800 $"
                  />
                  <NumberField
                    label="Entretien / réparation mensuels"
                    value={target.monthlyMaintenance}
                    onChange={(v) => updateTarget('monthlyMaintenance', v)}
                    prefix="$"
                    step={25}
                  />
                </div>

                {/* Résumé cible */}
                <div className="mt-5 p-4 bg-[#0C0C0C] rounded border border-zinc-800/60 space-y-2 text-sm font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-zinc-500 text-xs">Hyp. à obtenir</span>
                    <span>{fmtCAD(results.targetMortgageAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 text-xs">Paiement mensuel qualif.</span>
                    <span>{fmtCAD2(results.targetMonthlyPayment)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 text-xs">PITH projeté</span>
                    <span className="text-[#C4A661]">{fmtCAD2(results.targetPITH)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-zinc-800/60">
                    <span className="text-zinc-500 text-xs">Mise de fonds requise</span>
                    <span>{fmtCAD(results.requiredDown)}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* ────── SECTION 5: ANALYSE DÉTAILLÉE ────── */}
        <section>
          <SectionHeader
            number="05"
            title="Analyse détaillée"
            subtitle="Ratios, capacité, équité & recommandation"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Ratios */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <Activity size={14} className="text-zinc-500" />
                <h3 className="text-sm uppercase tracking-[0.1em] text-zinc-400">
                  Ratios d'endettement
                </h3>
              </div>

              <div className="mb-6">
                <div className="text-[11px] text-zinc-600 mb-3">Situation actuelle</div>
                <div className="space-y-4">
                  <RatioBar
                    value={results.currentGDS}
                    max={maxGDS}
                    label="ABD — Amortissement brut"
                  />
                  <RatioBar
                    value={results.currentTDS}
                    max={maxTDS}
                    label="ATD — Amortissement total"
                  />
                </div>
              </div>

              <div className="pt-5 border-t border-zinc-800/60">
                <div className="text-[11px] text-zinc-600 mb-3">Projection avec nouvel achat</div>
                <div className="space-y-4">
                  <RatioBar
                    value={results.projectedGDS}
                    max={maxGDS}
                    label="ABD projeté"
                  />
                  <RatioBar
                    value={results.projectedTDS}
                    max={maxTDS}
                    label="ATD projeté"
                  />
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-800/60 space-y-2 text-sm font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-zinc-500 text-xs">Revenu mensuel qualif.</span>
                  <span>{fmtCAD(results.monthlyIncome)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 text-xs">PITH existants</span>
                  <span>{fmtCAD(results.existingPITH)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 text-xs">Dettes personnelles</span>
                  <span>{fmtCAD(results.otherDebts)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 text-xs">PITH nouveau</span>
                  <span className="text-[#C4A661]">{fmtCAD(results.targetPITH)}</span>
                </div>
              </div>
            </Card>

            {/* Capacité et équité */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={14} className="text-zinc-500" />
                <h3 className="text-sm uppercase tracking-[0.1em] text-zinc-400">
                  Capacité & équité
                </h3>
              </div>

              <div className="space-y-5">
                <div className="p-4 bg-[#0C0C0C] rounded border border-[#C4A661]/30">
                  <div className="text-[10px] uppercase tracking-[0.12em] text-[#C4A661] mb-2">
                    Capacité d'achat maximale
                  </div>
                  <div className="font-display text-3xl font-light text-[#C4A661] tabular-nums">
                    {fmtCAD(results.maxPurchasePrice)}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-1">
                    Hypothèque max : {fmtCAD(results.maxMortgageAmount)} @ {fmtPct(results.qualifyingRate, 2)}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-zinc-600 mb-3">Équité totale des immeubles</div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-zinc-400">Équité actuelle (VM - solde)</span>
                      <span className="font-mono text-sm tabular-nums">
                        {fmtCAD(results.totalCurrentEquity)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-zinc-400">
                        Extractible par refi (≤{fmtPct(toNum(assumptions.maxLTVRefi), 0)})
                      </span>
                      <span className="font-mono text-sm tabular-nums text-[#C4A661]">
                        {fmtCAD(results.totalRefiCapacity)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-zinc-400">
                        Marge hyp. (≤{fmtPct(toNum(assumptions.maxLTVHELOC), 0)})
                      </span>
                      <span className="font-mono text-sm tabular-nums">
                        {fmtCAD(results.totalHELOCCapacity)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-zinc-800/60">
                  <div className="text-[11px] text-zinc-600 mb-3">Fonds mobilisables</div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-zinc-400">Liquidités + refi</span>
                      <span className="font-mono text-sm tabular-nums text-emerald-400">
                        {fmtCAD(results.availableForDown)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-zinc-400">Liquidités + marge hyp. (conservateur)</span>
                      <span className="font-mono text-sm tabular-nums">
                        {fmtCAD(results.availableForDownConservative)}
                      </span>
                    </div>
                  </div>
                </div>

                {toNum(target.price) > 0 && (
                  <div className="pt-5 border-t border-zinc-800/60">
                    <div className="text-[11px] text-zinc-600 mb-3">Gap sur mise de fonds</div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-zinc-400">
                        {results.downGap <= 0 ? 'Surplus disponible' : 'Manque à combler'}
                      </span>
                      <span
                        className={`font-mono text-sm tabular-nums ${
                          results.downGap <= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {fmtCAD(Math.abs(results.downGap))}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Recommandation */}
          {toNum(target.price) > 0 && (
            <Card className="p-6 mt-6">
              <div className="flex items-start gap-4">
                <div
                  className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${
                    results.qualifies
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-rose-500/10 text-rose-400'
                  }`}
                >
                  {results.qualifies ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-xl font-light mb-2">
                    {results.qualifies
                      ? `Acquisition à ${fmtCAD(toNum(target.price))} envisageable`
                      : `Acquisition à ${fmtCAD(toNum(target.price))} à ajuster`}
                  </h3>
                  <div className="text-sm text-zinc-400 leading-relaxed space-y-2">
                    {results.qualifies && results.downGap <= 0 && (
                      <p>
                        Les ratios ABD ({fmtPct(results.projectedGDS)}) et ATD ({fmtPct(results.projectedTDS)})
                        respectent les limites du stress test. Mise de fonds couverte avec{' '}
                        <span className="text-emerald-400">surplus de {fmtCAD(Math.abs(results.downGap))}</span>.
                      </p>
                    )}
                    {results.qualifies && results.downGap > 0 && (
                      <p>
                        Ratios OK ({fmtPct(results.projectedGDS)} / {fmtPct(results.projectedTDS)}),
                        mais il manque <span className="text-rose-400">{fmtCAD(results.downGap)}</span> de mise de fonds.
                        Solution : liquidités additionnelles, refi d'un immeuble existant, ou baisser le prix visé.
                      </p>
                    )}
                    {!results.qualifies && (
                      <>
                        {!results.qualifiesTDS && (
                          <p>
                            ATD projeté ({fmtPct(results.projectedTDS)}) dépasse la limite de{' '}
                            {fmtPct(maxTDS, 0)}. Options : augmenter la mise de fonds, réduire le prix cible
                            à <span className="text-[#C4A661]">{fmtCAD(results.maxPurchasePrice)}</span> max,
                            rembourser des dettes personnelles, ou étendre l'amortissement.
                          </p>
                        )}
                        {!results.qualifiesGDS && !target.isInvestment && (
                          <p>
                            ABD projeté ({fmtPct(results.projectedGDS)}) dépasse{' '}
                            {fmtPct(maxGDS, 0)} — charges de la propriété trop élevées par rapport au revenu.
                          </p>
                        )}
                      </>
                    )}
                    <p className="text-xs text-zinc-500 pt-2">
                      ⓘ Cette simulation est indicative. Les prêteurs évaluent aussi la qualité du crédit,
                      l'historique de revenus, la stabilité d'emploi, le ratio de couverture de service de dette
                      (DCR ≥ 1.10-1.20 pour multilogements), et appliquent des politiques internes propres.
                      Valider avec un courtier hypothécaire avant engagement.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </section>

        {/* ────── SECTION 6: GLOSSAIRE & RATIOS CIBLES ────── */}
        <section>
          <SectionHeader
            number="06"
            title="Glossaire & ratios cibles"
            subtitle="Définitions et seuils utilisés par les prêteurs canadiens"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Définitions */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <Info size={14} className="text-zinc-500" />
                <h3 className="text-sm uppercase tracking-[0.1em] text-zinc-400">
                  Définitions
                </h3>
              </div>

              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">ABD / GDS</span>
                    <span className="text-zinc-500 text-[11px]">Amortissement Brut de la Dette</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Part du revenu brut mensuel consacrée au coût de logement (PITH) de la résidence
                    principale. <span className="text-zinc-300">Gross Debt Service</span> en anglais.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">ATD / TDS</span>
                    <span className="text-zinc-500 text-[11px]">Amortissement Total de la Dette</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    ABD + toutes les autres obligations mensuelles (autres hypothèques, prêts auto,
                    cartes de crédit, marges, pension alimentaire). <span className="text-zinc-300">Total Debt Service</span>.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">PITH</span>
                    <span className="text-zinc-500 text-[11px]">Principal · Intérêts · Taxes · Heating (chauffage)</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Coût de logement mensuel : paiement hypothécaire (capital + intérêts) + taxes
                    foncières/12 + chauffage/12 + 50 % des frais de condo ou d'entretien.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">LTV</span>
                    <span className="text-zinc-500 text-[11px]">Loan-To-Value / Prêt-valeur</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Ratio du solde hypothécaire sur la valeur marchande. Détermine la capacité de
                    refinancement et l'accès à une marge hypothécaire.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">Stress test B-20</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Depuis 2018, tout emprunteur doit se qualifier au plus élevé entre
                    <span className="font-mono text-zinc-300"> taux contractuel + 2 %</span> et
                    <span className="font-mono text-zinc-300"> 5,25 %</span>. Même si ton taux réel
                    est plus bas, c'est ce taux qui sert au calcul ABD/ATD.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">HELOC</span>
                    <span className="text-zinc-500 text-[11px]">Marge de crédit hypothécaire</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Marge garantie par l'immeuble, plafonnée à 65 % de la valeur marchande.
                    Souple mais taux variable plus élevé que l'hypothèque.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">DCR / RCD</span>
                    <span className="text-zinc-500 text-[11px]">Debt Coverage Ratio</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Revenu net d'opération ÷ service de la dette. Utilisé pour les multilogements
                    (5+ unités) en complément ou en remplacement de l'ATD. Non calculé dans cet outil.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">Refi</span>
                    <span className="text-zinc-500 text-[11px]">Refinancement hypothécaire</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Renégociation pour augmenter le solde hypothécaire jusqu'à 80 % de la valeur
                    actuelle. Permet d'extraire l'équité accumulée pour un nouvel investissement.
                  </dd>
                </div>

                <div>
                  <dt className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[#C4A661] text-xs tracking-wider">% loyer retenu</span>
                    <span className="text-zinc-500 text-[11px]">Rental offset</span>
                  </dt>
                  <dd className="text-zinc-400 text-[13px] leading-relaxed">
                    Proportion des loyers que le prêteur reconnaît comme revenu qualifiant.
                    Généralement 50 % (prêteurs A conservateurs), parfois 80 % (prêteurs B ou
                    méthode rental add-back).
                  </dd>
                </div>
              </dl>
            </Card>

            {/* Ratios cibles */}
            <div className="space-y-6">
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-5">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <h3 className="text-sm uppercase tracking-[0.1em] text-zinc-400">
                    Ratios pour passer à la banque
                  </h3>
                </div>

                <div className="overflow-hidden rounded border border-zinc-800/60">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#0C0C0C] border-b border-zinc-800/60">
                        <th className="text-left px-4 py-3 text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium">
                          Critère
                        </th>
                        <th className="text-right px-4 py-3 text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-medium">
                          Plafond prêteur A
                        </th>
                        <th className="text-right px-4 py-3 text-[10px] uppercase tracking-[0.12em] text-[#C4A661] font-medium">
                          Cible idéale
                        </th>
                      </tr>
                    </thead>
                    <tbody className="font-mono tabular-nums">
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">ABD (GDS)</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≤ 39 %</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≤ 35 %</td>
                      </tr>
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">ATD (TDS)</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≤ 44 %</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≤ 40 %</td>
                      </tr>
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">LTV refi</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≤ 80 %</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≤ 75 %</td>
                      </tr>
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">LTV HELOC</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≤ 65 %</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≤ 60 %</td>
                      </tr>
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">Cote de crédit</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≥ 680</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≥ 720</td>
                      </tr>
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">Mise de fonds (résidence)</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≥ 5 %</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≥ 20 %</td>
                      </tr>
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">Mise de fonds (investissement)</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≥ 20 %</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≥ 25 %</td>
                      </tr>
                      <tr className="border-b border-zinc-800/40">
                        <td className="px-4 py-3 text-zinc-300 font-sans">DCR (multilogement)</td>
                        <td className="px-4 py-3 text-right text-zinc-400">≥ 1,10</td>
                        <td className="px-4 py-3 text-right text-emerald-400">≥ 1,20 – 1,30</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 text-zinc-300 font-sans">Amortissement max</td>
                        <td className="px-4 py-3 text-right text-zinc-400">30 ans</td>
                        <td className="px-4 py-3 text-right text-emerald-400">25 ans</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-[11px] text-zinc-500 mt-4 leading-relaxed">
                  Les <span className="text-zinc-300">plafonds prêteur A</span> sont les limites
                  maximales chez une institution prime (banques de l'annexe I, Desjardins,
                  caisses). La <span className="text-[#C4A661]">cible idéale</span> correspond
                  à une demande « forte » qui passe sans friction et laisse une marge pour
                  d'autres acquisitions.
                </p>
              </Card>

              <Card className="p-6 bg-[#111111]">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle size={14} className="text-amber-400" />
                  <h3 className="text-sm uppercase tracking-[0.1em] text-zinc-400">
                    Alternatives si tu n'entres pas
                  </h3>
                </div>

                <ul className="space-y-3 text-[13px] text-zinc-400 leading-relaxed">
                  <li className="flex gap-3">
                    <ChevronRight size={14} className="text-zinc-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <span className="text-zinc-200 font-medium">Prêteurs B</span> (Equitable, Home
                      Trust, MCAP alt) — ratios ABD/ATD plus souples (jusqu'à 45 %/50 %), taux
                      +1 à 2 % vs prime, frais de dossier.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <ChevronRight size={14} className="text-zinc-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <span className="text-zinc-200 font-medium">Prêteurs privés</span> — basés
                      surtout sur le LTV et l'actif, peu sur les revenus. Taux 8-12 %, frais 1-3 %,
                      termes 6-12 mois. Solution de transition.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <ChevronRight size={14} className="text-zinc-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <span className="text-zinc-200 font-medium">Co-emprunteur / garant</span> —
                      ajouter un quatrième investisseur ou un garant peut suffire à faire passer
                      le dossier au prime.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <ChevronRight size={14} className="text-zinc-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <span className="text-zinc-200 font-medium">Méthode rental add-back</span> —
                      certains prêteurs acceptent de retirer les PITH locatifs de l'ATD et de
                      retenir 80 % du loyer net (au lieu du 50 % rental offset). Ça améliore
                      considérablement les ratios pour un portefeuille locatif.
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800/80 mt-16">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between flex-wrap gap-3">
          <div className="text-xs text-zinc-600">
            Simulateur de préqualification · Règles canadiennes · Outil indicatif
          </div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-700 font-mono">
            wave média · v1.0
          </div>
        </div>
      </footer>
    </div>
  );
}
