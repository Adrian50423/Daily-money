
import React, { useMemo, useEffect, useState } from 'react';
import { useApp } from '../App';
import { CURRENCY_SYMBOLS, Logo } from '../constants';
import { 
  Plus, Wallet, TrendingDown, Target, LineChart, 
  Settings as SettingsIcon, Bell, Bot, Crown, 
  Sparkles, ChevronRight, Eye, EyeOff, 
  BookOpen, LayoutDashboard, Trophy 
} from 'lucide-react';
import { getMotivationalQuote } from '../services/geminiService';

interface DashboardProps {
  onNavigate: (screen: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { state, dispatch } = useApp();
  const [quote, setQuote] = useState("Construa seu império, um passo de cada vez.");

  const stats = useMemo(() => {
    const income = state.transactions
      .filter(t => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const expenses = state.transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const balance = income - expenses;
    
    return { income, expenses, balance };
  }, [state.transactions]);

  const levelNames = ["Iniciante", "Organizado", "Disciplinado", "Rei Financeiro"];
  const currentLevelName = state.settings.isPremium ? "Nível Rei" : levelNames[state.settings.userLevel - 1];

  useEffect(() => {
    const fetchQuote = async () => {
      const q = await getMotivationalQuote(stats.balance, state.goals.length);
      setQuote(q);
    };
    fetchQuote();
  }, [stats.balance, state.goals.length]);

  const formatValue = (val: number) => {
    if (state.settings.ghostMode) return '••••••';
    return val.toLocaleString(undefined, { minimumFractionDigits: 2 });
  };

  const missionProgress = (state.completedMissions.length / 7) * 100;

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue overflow-y-auto no-scrollbar pb-36 transition-colors duration-300">
      {/* Header Premium */}
      <div className="bg-gradient-to-br from-daily-blue to-slate-900 dark:from-slate-900 dark:to-black p-6 pb-28 text-white rounded-b-[48px] relative shadow-2xl transition-all duration-500">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <Logo size={42} />
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-lg font-poppins leading-tight tracking-tight">Daily Money</h2>
                {state.settings.isPremium && <Crown size={14} className="text-daily-green animate-pulse" />}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] bg-daily-green/20 text-daily-green px-2 py-0.5 rounded-full font-bold uppercase tracking-widest border border-daily-green/30">
                  {currentLevelName}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => dispatch.updateSettings({ ghostMode: !state.settings.ghostMode })}
              className={`p-2.5 backdrop-blur-md rounded-2xl transition-all border ${state.settings.ghostMode ? 'bg-daily-green/20 border-daily-green/40 text-daily-green' : 'bg-white/5 border-white/10 text-gray-300'}`}
            >
              {state.settings.ghostMode ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <button onClick={() => onNavigate('settings')} className="p-2.5 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 text-gray-300">
              <SettingsIcon size={18} />
            </button>
          </div>
        </div>

        <div className="mt-2 animate-fade-in">
          <p className="text-gray-400 text-[10px] mb-1 uppercase tracking-[0.2em] font-bold opacity-60">Patrimônio Líquido</p>
          <h1 className="text-4xl font-poppins tracking-tight flex items-baseline gap-2">
            <span className="text-daily-green opacity-50 text-2xl">{CURRENCY_SYMBOLS[state.settings.currency]}</span>
            {formatValue(stats.balance)}
          </h1>
        </div>
      </div>

      {/* Os 3 Pilares */}
      <div className="mx-6 -mt-16 bg-white dark:bg-slate-800 rounded-[32px] p-4 shadow-xl border border-white/20 dark:border-slate-700/50 flex justify-between gap-2 z-10">
        <button onClick={() => onNavigate('reports')} className="flex-1 flex flex-col items-center p-3 rounded-2xl bg-gray-50 dark:bg-slate-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all border border-transparent">
          <TrendingDown size={22} className="text-red-500 mb-1" />
          <span className="text-[10px] font-bold uppercase text-gray-400">Gastar</span>
          <p className="text-xs font-bold text-red-500">-{formatValue(stats.expenses)}</p>
        </button>
        <button onClick={() => onNavigate('goals')} className="flex-1 flex flex-col items-center p-3 rounded-2xl bg-gray-50 dark:bg-slate-900/50 hover:bg-daily-green/5 transition-all border border-transparent">
          <Target size={22} className="text-daily-green mb-1" />
          <span className="text-[10px] font-bold uppercase text-gray-400">Guardar</span>
          <p className="text-xs font-bold text-daily-green">{state.goals.length} Metas</p>
        </button>
        <button onClick={() => onNavigate('simulation')} className="flex-1 flex flex-col items-center p-3 rounded-2xl bg-gray-50 dark:bg-slate-900/50 hover:bg-daily-orange/5 transition-all border border-transparent">
          <Sparkles size={22} className="text-daily-orange mb-1" />
          <span className="text-[10px] font-bold uppercase text-gray-400">Crescer</span>
          <p className="text-xs font-bold text-daily-orange">Simular</p>
        </button>
      </div>

      {/* Missão 7 Dias */}
      <button 
        onClick={() => onNavigate('missions')}
        className="mx-6 mt-6 p-5 bg-gradient-to-br from-daily-blue to-slate-800 dark:from-slate-800 dark:to-slate-950 rounded-[28px] text-white shadow-lg relative overflow-hidden group text-left transition-all active:scale-95"
      >
        <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform duration-700">
          <Trophy size={120} />
        </div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="font-poppins text-sm flex items-center gap-2">Missão 7 Dias <Sparkles size={14} className="text-daily-green" /></h4>
            <p className="text-[10px] text-daily-green font-bold tracking-widest uppercase">{state.completedMissions.length} de 7 Completas</p>
          </div>
          <div className="bg-white/10 px-3 py-1 rounded-full text-[9px] font-bold flex items-center gap-1">
            VER TODAS <ChevronRight size={10} />
          </div>
        </div>
        <div className="w-full bg-white/10 h-2.5 rounded-full mb-3 overflow-hidden">
          <div className="bg-daily-green h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_#2ECC71]" style={{ width: `${missionProgress}%` }}></div>
        </div>
        <p className="text-[11px] text-gray-300 italic">"Pequenas ações geram grandes impérios."</p>
      </button>

      {/* Grid de Planejamento e Educação */}
      <div className="px-6 mt-6 grid grid-cols-2 gap-4">
        <button 
          onClick={() => onNavigate('monthly_plan')}
          className="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-gray-100 dark:border-slate-700 flex flex-col items-center gap-3 active:scale-95 transition-all shadow-sm hover:shadow-md"
        >
          <div className="w-14 h-14 bg-blue-500/10 text-blue-600 rounded-2xl flex items-center justify-center">
            <LayoutDashboard size={28} />
          </div>
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Plano do Mês</span>
        </button>

        <button 
          onClick={() => onNavigate('lessons')}
          className="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-gray-100 dark:border-slate-700 flex flex-col items-center gap-3 active:scale-95 transition-all shadow-sm hover:shadow-md"
        >
          <div className="w-14 h-14 bg-purple-500/10 text-purple-600 rounded-2xl flex items-center justify-center">
            <BookOpen size={28} />
          </div>
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Micro-aulas</span>
        </button>
      </div>

      {/* Mentor Advice */}
      <div className="mx-6 mt-6 p-5 bg-white dark:bg-slate-800 rounded-[28px] border border-gray-100 dark:border-slate-700 flex gap-4 items-center shadow-sm">
        <div className="w-12 h-12 bg-daily-orange/10 rounded-full flex items-center justify-center shrink-0">
          <Bot size={24} className="text-daily-orange" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-daily-orange uppercase tracking-widest mb-1">Dica do Mentor</p>
          <p className="text-xs text-gray-600 dark:text-gray-400 font-medium italic leading-relaxed">
            "{quote}"
          </p>
        </div>
      </div>

      <button 
        onClick={() => onNavigate('add_transaction')}
        className="fixed bottom-28 right-6 w-16 h-16 bg-daily-green text-white rounded-[24px] shadow-2xl flex items-center justify-center active:scale-90 transition-all z-50 border-4 border-white dark:border-daily-blue hover:rotate-90"
      >
        <Plus size={32} />
      </button>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-24 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-gray-100 dark:border-slate-800 flex items-center justify-around px-6 z-40 transition-colors">
        <button onClick={() => onNavigate('dashboard')} className="flex flex-col items-center text-daily-green">
          <Wallet size={24} />
          <span className="text-[10px] mt-1 font-bold">Painel</span>
        </button>
        <button onClick={() => onNavigate('ai_assistant')} className="flex flex-col items-center text-gray-400 hover:text-daily-blue transition-colors">
          <Bot size={24} />
          <span className="text-[10px] mt-1">Mentor IA</span>
        </button>
        <div className="w-10"></div>
        <button onClick={() => onNavigate('reports')} className="flex flex-col items-center text-gray-400 hover:text-daily-blue transition-colors">
          <LineChart size={24} />
          <span className="text-[10px] mt-1">Relatórios</span>
        </button>
        <button onClick={() => onNavigate('settings')} className="flex flex-col items-center text-gray-400 hover:text-daily-blue transition-colors">
          <SettingsIcon size={24} />
          <span className="text-[10px] mt-1">Ajustes</span>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
