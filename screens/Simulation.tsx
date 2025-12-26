
import React, { useState } from 'react';
import { useApp } from '../App';
import { CURRENCY_SYMBOLS } from '../constants';
// Added Bot to imports
import { ChevronLeft, TrendingUp, Calculator, Info, AlertTriangle, Crown, Sparkles, ArrowRight, Bot } from 'lucide-react';
import { getInvestmentAdvice } from '../services/geminiService';

interface SimulationScreenProps { onBack: () => void; }

const SimulationScreen: React.FC<SimulationScreenProps> = ({ onBack }) => {
  const { state } = useApp();
  const [initial, setInitial] = useState('1000');
  const [monthly, setMonthly] = useState('200');
  const [rate, setRate] = useState('12');
  const [period, setPeriod] = useState('10');
  const [periodType, setPeriodType] = useState<'months' | 'years'>('years');
  const [scenario, setScenario] = useState<'conservative' | 'moderate' | 'aggressive'>('moderate');
  const [advice, setAdvice] = useState<string | null>(null);

  const calculate = (customRate?: number) => {
    const P = parseFloat(initial) || 0;
    const PMT = state.settings.isPremium ? (parseFloat(monthly) || 0) : 0;
    // Added parentheses to resolve mixed '??' and '||' operators
    const rAnual = (customRate ?? (parseFloat(rate) || 0)) / 100;
    const rMensal = rAnual / 12;
    const totalMeses = periodType === 'years' ? (parseFloat(period) || 0) * 12 : (parseFloat(period) || 0);

    const pPart = P * Math.pow(1 + rMensal, totalMeses);
    const pmtPart = rMensal > 0 
      ? PMT * ((Math.pow(1 + rMensal, totalMeses) - 1) / rMensal)
      : PMT * totalMeses;

    return pPart + pmtPart;
  };

  const resultValue = calculate();

  const handleGetAdvice = async () => {
    const a = await getInvestmentAdvice(parseFloat(initial), parseFloat(period));
    setAdvice(a);
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue transition-colors duration-300">
      <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 px-4 py-4">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-500 dark:text-gray-400"><ChevronLeft size={24} /></button>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-poppins text-daily-blue dark:text-white">Crescer</h2>
            {state.settings.isPremium && <Crown size={14} className="text-daily-green" />}
          </div>
          <div className="w-10"></div>
        </div>
      </header>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar pb-10">
        {/* Pilar Visível */}
        <div className="flex justify-center">
          <div className="px-4 py-1.5 bg-daily-orange/10 text-daily-orange rounded-full text-[10px] font-bold uppercase tracking-widest border border-daily-orange/20">
            Pilar 3: Crescer 📈
          </div>
        </div>

        {/* Display de Resultado */}
        <div className="bg-daily-blue dark:bg-slate-900 p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden transition-all border border-white/5">
          <TrendingUp className="absolute top-4 right-4 text-daily-green opacity-10" size={100} />
          <p className="text-gray-400 text-[11px] mb-2 uppercase tracking-[0.2em] font-bold">Futuro Projetado</p>
          <h1 className="text-5xl font-poppins text-daily-green mb-2 tracking-tight">
            <span className="opacity-40 text-2xl mr-1">{CURRENCY_SYMBOLS[state.settings.currency]}</span>
            {resultValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </h1>
          <div className="flex items-center gap-2 mt-4 text-[11px] text-gray-500 font-medium">
             <Info size={14} /> Juros compostos simulados mensalmente.
          </div>
        </div>

        {/* Aviso Ético */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 p-4 rounded-3xl flex gap-3 shadow-sm">
          <AlertTriangle className="text-amber-600 shrink-0" size={20} />
          <p className="text-[10px] text-amber-900 dark:text-amber-200 font-bold leading-relaxed">
            O Daily Money não aconselha investimentos reais. Esta é apenas uma ferramenta educativa de simulação.
          </p>
        </div>

        {/* Cenários Premium */}
        {state.settings.isPremium && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-700">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">🔮 Visão do Futuro (Cenários)</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-900 rounded-2xl">
                <span className="text-xs font-bold text-gray-600 dark:text-gray-400">Conservador (6%)</span>
                <span className="text-xs font-bold text-daily-blue dark:text-white">{CURRENCY_SYMBOLS[state.settings.currency]} {calculate(6).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-daily-green/5 border border-daily-green/20 rounded-2xl">
                <span className="text-xs font-bold text-daily-green">Agressivo (18%)</span>
                <span className="text-xs font-bold text-daily-green">{CURRENCY_SYMBOLS[state.settings.currency]} {calculate(18).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </div>
        )}

        {/* Formuário */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-700 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-widest">Aporte Inicial</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 font-poppins">{CURRENCY_SYMBOLS[state.settings.currency]}</span>
                <input type="number" className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900 dark:text-white rounded-2xl focus:outline-none border-none font-bold" value={initial} onChange={e => setInitial(e.target.value)} />
              </div>
            </div>

            <div className={`relative ${!state.settings.isPremium ? 'opacity-50' : ''}`}>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Aporte Mensal</label>
                {!state.settings.isPremium && <span className="text-[8px] bg-daily-orange text-white px-2 py-0.5 rounded-full font-bold">NÍVEL REI</span>}
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 font-poppins">{CURRENCY_SYMBOLS[state.settings.currency]}</span>
                <input type="number" disabled={!state.settings.isPremium} className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900 dark:text-white rounded-2xl focus:outline-none border-none font-bold" value={monthly} onChange={e => setMonthly(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-widest">Taxa (% ao ano)</label>
              <input type="number" className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-900 dark:text-white rounded-2xl focus:outline-none border-none font-bold" value={rate} onChange={e => setRate(e.target.value)} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-widest">Tempo ({periodType === 'years' ? 'Anos' : 'Meses'})</label>
              <input type="number" className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-900 dark:text-white rounded-2xl focus:outline-none border-none font-bold" value={period} onChange={e => setPeriod(e.target.value)} />
            </div>
          </div>
        </div>

        <button 
          onClick={handleGetAdvice}
          className="w-full py-5 bg-white dark:bg-slate-800 border-2 border-dashed border-daily-green/30 rounded-[32px] flex items-center justify-center gap-3 text-daily-blue dark:text-white font-bold hover:bg-daily-green/5 transition-all active:scale-95"
        >
          <Calculator size={20} className="text-daily-green" /> Ver Estratégia do Mentor
        </button>

        {advice && (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 p-6 rounded-[32px] border border-emerald-100 dark:border-emerald-900/50 animate-fade-in flex gap-4">
            <Bot size={24} className="text-daily-green shrink-0 mt-1" />
            <p className="text-sm text-emerald-900 dark:text-emerald-100 font-medium italic leading-relaxed">
              {advice}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimulationScreen;
