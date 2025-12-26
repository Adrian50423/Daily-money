
import React, { useState } from 'react';
import { useApp } from '../App';
import { CURRENCY_SYMBOLS } from '../constants';
import { ChevronLeft, Target, Wallet, TrendingUp, Check } from 'lucide-react';

interface MonthlyPlanScreenProps { onBack: () => void; }

const MonthlyPlanScreen: React.FC<MonthlyPlanScreenProps> = ({ onBack }) => {
  const { state, dispatch } = useApp();
  const [income, setIncome] = useState(state.monthlyPlan?.expectedIncome.toString() || '0');
  const [limit, setLimit] = useState(state.monthlyPlan?.expenseLimit.toString() || '0');
  const [goal, setGoal] = useState(state.monthlyPlan?.savingsGoal.toString() || '0');

  const handleSave = () => {
    dispatch.setMonthlyPlan({
      expectedIncome: parseFloat(income),
      expenseLimit: parseFloat(limit),
      savingsGoal: parseFloat(goal),
      month: new Date().toISOString().slice(0, 7)
    });
    onBack();
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue transition-colors">
      <header className="p-6 bg-white dark:bg-slate-900 flex items-center justify-between border-b dark:border-slate-800">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400"><ChevronLeft size={24} /></button>
        <h2 className="text-lg font-poppins text-daily-blue dark:text-white">Plano do Mês</h2>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar">
        <div className="bg-daily-blue p-6 rounded-[32px] text-white shadow-xl mb-4">
          <h3 className="text-sm font-bold text-daily-green uppercase mb-2">Resumo do Plano</h3>
          <p className="text-xs text-gray-400 leading-relaxed italic">"Um império bem planejado é um império que prospera."</p>
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <Wallet className="text-daily-green" size={20} />
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Quanto espero ganhar?</label>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">{CURRENCY_SYMBOLS[state.settings.currency]}</span>
              <input type="number" value={income} onChange={e => setIncome(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900 rounded-2xl focus:outline-none border-none dark:text-white font-bold" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="text-red-500" size={20} />
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Quanto posso gastar?</label>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">{CURRENCY_SYMBOLS[state.settings.currency]}</span>
              <input type="number" value={limit} onChange={e => setLimit(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900 rounded-2xl focus:outline-none border-none dark:text-white font-bold" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <Target className="text-blue-500" size={20} />
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Quanto quero guardar?</label>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">{CURRENCY_SYMBOLS[state.settings.currency]}</span>
              <input type="number" value={goal} onChange={e => setGoal(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900 rounded-2xl focus:outline-none border-none dark:text-white font-bold" />
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <button onClick={handleSave} className="w-full py-4.5 bg-daily-green text-white font-poppins rounded-2xl flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all">
          Definir Plano <Check size={20} />
        </button>
      </div>
    </div>
  );
};

export default MonthlyPlanScreen;
