'use client';

import { useState, useMemo } from 'react';
import { Calculator, IndianRupee, Percent, Clock, FileText, TrendingDown } from 'lucide-react';
import { formatINR } from '@/lib/format';

function calcEMI(principal: number, annualRate: number, years: number): number {
  if (principal <= 0 || annualRate <= 0 || years <= 0) return 0;
  const r = annualRate / 12 / 100;
  const n = years * 12;
  return Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
}

export default function CalculatorPage() {
  const [propertyPrice, setPropertyPrice] = useState(5000000);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanYears, setLoanYears] = useState(20);
  const [sqft, setSqft] = useState(850);

  const calculations = useMemo(() => {
    const downPayment = Math.round(propertyPrice * downPaymentPct / 100);
    const loanAmount = propertyPrice - downPayment;
    const emi = calcEMI(loanAmount, interestRate, loanYears);
    const totalPayable = emi * loanYears * 12;
    const totalInterest = totalPayable - loanAmount;

    const stampDutyRate = 0.06;
    const registrationRate = 0.01;
    const stampDuty = Math.round(propertyPrice * stampDutyRate);
    const registration = Math.min(Math.round(propertyPrice * registrationRate), 30000);
    const gst = propertyPrice <= 4500000 ? Math.round(propertyPrice * 0.01) : Math.round(propertyPrice * 0.05);

    const totalUpfront = downPayment + stampDuty + registration + gst;
    const pricePerSqft = sqft > 0 ? Math.round(propertyPrice / sqft) : 0;

    return { downPayment, loanAmount, emi, totalPayable, totalInterest, stampDuty, registration, gst, totalUpfront, pricePerSqft };
  }, [propertyPrice, downPaymentPct, interestRate, loanYears, sqft]);

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e293b] text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-2">
            <Calculator className="h-8 w-8 text-teal-400" />
            <h1 className="text-3xl font-bold">Property Calculator</h1>
          </div>
          <p className="text-slate-400">Estimate EMI, stamp duty, registration charges and total cost of purchase</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-slate-900">Loan Details</h2>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-2">
                  <span>Property Price</span>
                  <span className="text-teal-600 font-semibold">{formatINR(propertyPrice)}</span>
                </label>
                <input type="range" min={500000} max={50000000} step={100000} value={propertyPrice}
                  onChange={(e) => setPropertyPrice(Number(e.target.value))}
                  className="w-full accent-teal-600" />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>5L</span><span>5Cr</span>
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-2">
                  <span>Carpet Area (sqft)</span>
                  <span className="text-teal-600 font-semibold">{sqft} sqft</span>
                </label>
                <input type="range" min={200} max={3000} step={50} value={sqft}
                  onChange={(e) => setSqft(Number(e.target.value))}
                  className="w-full accent-teal-600" />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>200</span><span>3000</span>
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-2">
                  <span>Down Payment</span>
                  <span className="text-teal-600 font-semibold">{downPaymentPct}% ({formatINR(calculations.downPayment)})</span>
                </label>
                <input type="range" min={5} max={80} step={5} value={downPaymentPct}
                  onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                  className="w-full accent-teal-600" />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>5%</span><span>80%</span>
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-2">
                  <span>Interest Rate</span>
                  <span className="text-teal-600 font-semibold">{interestRate}% p.a.</span>
                </label>
                <input type="range" min={5} max={15} step={0.1} value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-teal-600" />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>5%</span><span>15%</span>
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-2">
                  <span>Loan Tenure</span>
                  <span className="text-teal-600 font-semibold">{loanYears} years</span>
                </label>
                <input type="range" min={1} max={30} step={1} value={loanYears}
                  onChange={(e) => setLoanYears(Number(e.target.value))}
                  className="w-full accent-teal-600" />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>1 yr</span><span>30 yrs</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-3 space-y-6">
            {/* EMI Card */}
            <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-xl shadow-lg p-6 text-white">
              <p className="text-teal-100 text-sm font-medium mb-1">Your Monthly EMI</p>
              <p className="text-4xl sm:text-5xl font-extrabold tracking-tight">{formatINR(calculations.emi)}</p>
              <p className="text-teal-200 text-sm mt-2">
                for {loanYears} years on loan of {formatINR(calculations.loanAmount)}
              </p>
            </div>

            {/* Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <ResultCard icon={IndianRupee} label="Price / sqft" value={formatINR(calculations.pricePerSqft)} />
              <ResultCard icon={TrendingDown} label="Loan Amount" value={formatINR(calculations.loanAmount)} />
              <ResultCard icon={Percent} label="Total Interest" value={formatINR(calculations.totalInterest)} color="text-rose-600" />
              <ResultCard icon={Clock} label="Total Payable" value={formatINR(calculations.totalPayable)} />
              <ResultCard icon={FileText} label="Stamp Duty (6%)" value={formatINR(calculations.stampDuty)} />
              <ResultCard icon={FileText} label="Registration" value={formatINR(calculations.registration)} />
            </div>

            {/* Total Upfront Cost */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Total Upfront Cost</h3>
              <div className="space-y-3">
                <CostRow label="Down Payment" value={calculations.downPayment} />
                <CostRow label="Stamp Duty (Maharashtra 6%)" value={calculations.stampDuty} />
                <CostRow label="Registration Fee (1%, max ₹30,000)" value={calculations.registration} />
                <CostRow label={`GST (${propertyPrice <= 4500000 ? '1%' : '5%'})`} value={calculations.gst} />
                <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900">Total Upfront</span>
                  <span className="text-lg font-bold text-teal-700">{formatINR(calculations.totalUpfront)}</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 text-center">
              * Stamp duty rates are for Maharashtra. GST applicable for under-construction properties. This is an estimate only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultCard({ icon: Icon, label, value, color }: { icon: typeof IndianRupee; label: string; value: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="h-4 w-4 text-slate-400" />
        <span className="text-xs text-slate-500">{label}</span>
      </div>
      <p className={`text-lg font-bold ${color || 'text-slate-900'}`}>{value}</p>
    </div>
  );
}

function CostRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-600">{label}</span>
      <span className="font-semibold text-slate-900">{formatINR(value)}</span>
    </div>
  );
}
