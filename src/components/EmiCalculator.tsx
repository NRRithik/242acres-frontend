'use client';

import React, { useState, useMemo } from 'react';
import { Calculator } from 'lucide-react';
import { formatNumber } from '../lib/utils';

interface EmiCalculatorProps {
  initialPrice?: number;
  defaultPrice?: number;
}

export default function EmiCalculator({ initialPrice, defaultPrice }: EmiCalculatorProps) {
  const basePrice = initialPrice || defaultPrice || 10000000;
  const [loanAmount, setLoanAmount] = useState<number>(Math.round(basePrice * 0.8));
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(20);

  const { monthlyEmi, totalInterest } = useMemo(() => {
    const P = loanAmount;
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;

    if (P <= 0 || r <= 0 || n <= 0) {
      return { monthlyEmi: 0, totalInterest: 0 };
    }

    const emi = Math.round((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    const total = emi * n;
    const interest = total - P;

    return {
      monthlyEmi: isNaN(emi) ? 0 : emi,
      totalInterest: isNaN(interest) ? 0 : interest,
    };
  }, [loanAmount, interestRate, tenureYears]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5 shadow-card">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900">Home Loan EMI Calculator</h3>
            <p className="text-[11px] text-slate-400">Estimate your monthly mortgage payments</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-600">Loan Amount</span>
              <span className="font-bold text-slate-900">₹{formatNumber(loanAmount)}</span>
            </div>
            <input
              type="range"
              min="500000"
              max="50000000"
              step="100000"
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-600">Interest Rate (% p.a.)</span>
              <span className="font-bold text-slate-900">{interestRate}%</span>
            </div>
            <input
              type="range"
              min="6.5"
              max="15.0"
              step="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-600">Tenure (Years)</span>
              <span className="font-bold text-slate-900">{tenureYears} Years</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              step="1"
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-center space-y-3">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Estimated Monthly EMI
            </span>
            <div className="text-2xl font-black text-blue-600 mt-0.5">
              ₹{formatNumber(monthlyEmi)}
              <span className="text-xs font-medium text-slate-400">/month</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200 text-left text-xs">
            <div>
              <span className="text-slate-400 text-[10px] block">Principal Amount</span>
              <span className="font-bold text-slate-800">₹{formatNumber(loanAmount)}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">Total Interest</span>
              <span className="font-bold text-slate-800">₹{formatNumber(totalInterest)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
