
import React from 'react';
import { useApp } from '../App';
import { ChevronLeft, Trophy, CheckCircle, Circle, Sparkles, Target, TrendingUp, Wallet, Shield, PieChart, Star, Crown } from 'lucide-react';

interface MissionsScreenProps { 
  onBack: () => void;
  onNavigate: (screen: string) => void;
}

const MISSIONS = [
  { id: 1, title: "Primeiro gasto", objective: "Adicione um gasto que você fez hoje.", reward: "10 XP + Microaula Free", icon: <Wallet className="text-red-500" />, action: "add_transaction" },
  { id: 2, title: "Criando sua meta", objective: "Crie uma meta simples para algo que deseja alcançar.", reward: "10 XP + Microaula Free", icon: <Target className="text-blue-500" />, action: "goals" },
  { id: 3, title: "Simulação de investimento", objective: "Experimente uma simulação e veja seu futuro.", reward: "15 XP + Aula Premium", icon: <TrendingUp className="text-daily-green" />, action: "simulation" },
  { id: 4, title: "Categorias de gasto", objective: "Classifique pelo menos 3 gastos em categorias.", reward: "10 XP + Microaula Free", icon: <PieChart className="text-purple-500" />, action: "reports" },
  { id: 5, title: "Fundo de emergência", objective: "Crie um cofre virtual de emergência.", reward: "15 XP + Aula Premium", icon: <Shield className="text-daily-orange" />, action: "goals" },
  { id: 6, title: "Revisão semanal", objective: "Confira quanto gastou e guardou nos relatórios.", reward: "15 XP + Microaula Free", icon: <Sparkles className="text-amber-500" />, action: "reports" },
  { id: 7, title: "Resumo da semana", objective: "Reflita e planeje a próxima semana financeira.", reward: "Badge + 20 XP + Aula Premium", icon: <Star className="text-daily-green" />, action: "monthly_plan" },
];

const MissionsScreen: React.FC<MissionsScreenProps> = ({ onBack, onNavigate }) => {
  const { state, dispatch } = useApp();

  const handleAction = (mission: typeof MISSIONS[0]) => {
    if (state.completedMissions.includes(mission.id)) return;
    
    // Simulate checking if mission can be completed based on state
    let canComplete = false;
    if (mission.id === 1 && state.transactions.length > 0) canComplete = true;
    if (mission.id === 2 && state.goals.length > 0) canComplete = true;
    if (mission.id === 3 && state.simulations.length > 0) canComplete = true;
    if (mission.id === 4 && state.transactions.length >= 3) canComplete = true;
    if (mission.id === 5 && state.goals.some(g => g.isVault)) canComplete = true;
    if (mission.id === 6) canComplete = true; // Review is just visiting
    if (mission.id === 7 && state.monthlyPlan) canComplete = true;

    if (canComplete) {
      dispatch.completeMission(mission.id);
      alert(`Parabéns! Missão "${mission.title}" concluída. Recompensa liberada.`);
    } else {
      onNavigate(mission.action);
    }
  };

  const progress = (state.completedMissions.length / 7) * 100;

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue transition-colors duration-300">
      <header className="p-6 bg-white dark:bg-slate-900 flex items-center justify-between border-b dark:border-slate-800">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400"><ChevronLeft size={24} /></button>
        <div className="flex flex-col items-center">
          <h2 className="text-lg font-poppins text-daily-blue dark:text-white">Jornada do Rei</h2>
          <span className="text-[9px] font-bold text-daily-green uppercase tracking-widest">Missões da Temporada 1</span>
        </div>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar pb-10">
        <div className="bg-gradient-to-br from-slate-900 to-black p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden group">
          <Trophy className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform duration-700" size={140} />
          <div className="relative z-10">
            <h4 className="text-xl font-poppins mb-1">Construindo seu Império</h4>
            <p className="text-[11px] opacity-60 uppercase tracking-widest font-bold mb-6">Status da Missão de 7 Dias</p>
            
            <div className="flex justify-between items-end mb-2">
              <span className="text-xs font-bold text-daily-green">{state.completedMissions.length} de 7 Completas</span>
              <span className="text-xs font-bold opacity-60">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-daily-green shadow-[0_0_15px_#2ECC71] transition-all duration-1000" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">Roteiro de Disciplina</h5>
          
          {MISSIONS.map((mission) => {
            const isDone = state.completedMissions.includes(mission.id);
            const isNext = !isDone && (mission.id === 1 || state.completedMissions.includes(mission.id - 1));
            
            return (
              <button 
                key={mission.id}
                onClick={() => handleAction(mission)}
                disabled={!isNext && !isDone}
                className={`w-full p-5 rounded-[32px] border transition-all flex items-center gap-4 text-left relative overflow-hidden group ${
                  isDone 
                  ? 'bg-daily-green/5 border-daily-green/20' 
                  : isNext 
                    ? 'bg-white dark:bg-slate-800 border-daily-blue/10 dark:border-slate-700 shadow-sm active:scale-95' 
                    : 'bg-gray-100 dark:bg-slate-900 border-transparent opacity-40 grayscale'
                }`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-all ${
                  isDone ? 'bg-daily-green text-white' : isNext ? 'bg-gray-50 dark:bg-slate-900 text-gray-600' : 'bg-transparent'
                }`}>
                  {isDone ? <CheckCircle size={28} /> : mission.icon}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[9px] font-bold text-gray-400">DIA {mission.id}</span>
                    <h5 className={`font-bold text-sm ${isDone ? 'text-daily-green' : 'text-daily-blue dark:text-white'}`}>{mission.title}</h5>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1 italic">{mission.objective}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Crown size={10} className="text-daily-orange" />
                    <span className="text-[9px] font-bold text-daily-orange uppercase tracking-widest">{mission.reward}</span>
                  </div>
                </div>

                {!isDone && isNext && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <Circle className="text-daily-green opacity-20 animate-ping" size={24} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-6 bg-daily-orange/5 border border-dashed border-daily-orange/30 rounded-[32px] text-center">
          <Sparkles className="mx-auto text-daily-orange mb-2" size={24} />
          <p className="text-[10px] text-daily-orange font-bold uppercase tracking-widest leading-relaxed">
            Complete a temporada 1 para desbloquear o status de "Mestre Financeiro"
          </p>
        </div>
      </div>
    </div>
  );
};

export default MissionsScreen;
