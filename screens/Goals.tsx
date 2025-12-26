
import React, { useState } from 'react';
import { useApp } from '../App';
import { CURRENCY_SYMBOLS } from '../constants';
import { ChevronLeft, Plus, Target, Check, Trash2, Trophy, PiggyBank, Lock, Info, Sparkles } from 'lucide-react';

interface GoalsScreenProps {
  onBack: () => void;
}

const GoalsScreen: React.FC<GoalsScreenProps> = ({ onBack }) => {
  const { state, dispatch } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [isVault, setIsVault] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');

  const handleAddGoal = () => {
    if (!newName || !newTarget) return;
    if (isVault && !state.settings.isPremium) {
      alert("Cofres Virtuais são exclusivos do Plano Nível Rei!");
      return;
    }
    dispatch.addGoal({
      name: newName,
      targetAmount: parseFloat(newTarget),
      currentAmount: 0,
      isVault: isVault
    });
    setNewName('');
    setNewTarget('');
    setShowAdd(false);
  };

  const updateProgress = (id: string, current: number, delta: number) => {
    dispatch.updateGoal(id, Math.max(0, current + delta));
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue transition-colors duration-300 overflow-hidden">
      <div className="p-6 bg-white dark:bg-slate-900 flex items-center justify-between border-b dark:border-slate-800 transition-colors">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 dark:text-gray-500">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-lg font-poppins text-daily-blue dark:text-white">Guardar</h2>
        <button 
          onClick={() => setShowAdd(true)}
          className="p-2 text-daily-green"
        >
          <Plus size={24} />
        </button>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar">
        {state.goals.length === 0 && !showAdd && (
          <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400 dark:text-gray-500">
            <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <PiggyBank size={40} />
            </div>
            <p>Você ainda não tem metas ou cofres.<br/>Comece a construir sua reserva hoje!</p>
          </div>
        )}

        {showAdd && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-2xl border border-daily-green/20 animate-slide-up">
            <h3 className="font-poppins text-daily-blue dark:text-white mb-6">Nova Meta ou Cofre</h3>
            
            <div className="flex p-1.5 bg-gray-100 dark:bg-slate-900 rounded-2xl mb-6">
              <button 
                onClick={() => setIsVault(false)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${!isVault ? 'bg-white dark:bg-slate-800 shadow-sm text-daily-blue dark:text-white' : 'text-gray-400'}`}
              >
                Meta Normal
              </button>
              <button 
                onClick={() => setIsVault(true)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${isVault ? 'bg-white dark:bg-slate-800 shadow-sm text-daily-green' : 'text-gray-400'}`}
              >
                Cofre Virtual {!state.settings.isPremium && <Lock size={10} />}
              </button>
            </div>

            <div className="space-y-4">
              <input 
                type="text" 
                placeholder={isVault ? "Nome do Cofre (Ex: Emergência)" : "Nome da Meta (Ex: Viagem)"}
                className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-900 dark:text-white rounded-2xl focus:outline-none border-none font-bold"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">
                  {CURRENCY_SYMBOLS[state.settings.currency]}
                </span>
                <input 
                  type="number" 
                  placeholder="Valor Alvo"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900 dark:text-white rounded-2xl focus:outline-none border-none font-bold"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-4 bg-gray-50 dark:bg-slate-700 text-gray-400 font-bold rounded-2xl"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleAddGoal}
                  className="flex-1 py-4 bg-daily-green text-white font-bold rounded-2xl shadow-xl shadow-daily-green/20"
                >
                  Criar
                </button>
              </div>
            </div>
          </div>
        )}

        {state.goals.map(goal => {
          const progress = (goal.currentAmount / goal.targetAmount) * 100;
          const isDone = progress >= 100;

          return (
            <div key={goal.id} className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-700 relative overflow-hidden transition-all group">
              {goal.isVault && (
                <div className="absolute top-0 right-0 bg-daily-green/10 text-daily-green text-[9px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1">
                  <PiggyBank size={12} /> COFRE VIRTUAL
                </div>
              )}
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${goal.isVault ? 'bg-daily-green/10 text-daily-green' : 'bg-blue-100 text-blue-600'}`}>
                    {goal.isVault ? <PiggyBank size={20} /> : <Target size={20} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-daily-blue dark:text-white text-sm">{goal.name}</h4>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase">
                      {CURRENCY_SYMBOLS[state.settings.currency]} {goal.currentAmount.toLocaleString()} de {goal.targetAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-poppins text-daily-green">{Math.round(progress)}%</p>
                </div>
              </div>

              <div className="w-full bg-gray-50 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden mb-6">
                <div 
                  className={`h-full transition-all duration-1000 ${isDone ? 'bg-daily-green' : 'bg-daily-orange'}`}
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => updateProgress(goal.id, goal.currentAmount, -100)}
                  className="flex-1 py-2.5 bg-gray-50 dark:bg-slate-900 text-gray-400 text-[10px] font-bold rounded-xl active:scale-95"
                >
                  - 100
                </button>
                <button 
                  onClick={() => updateProgress(goal.id, goal.currentAmount, 100)}
                  className="flex-1 py-2.5 bg-gray-50 dark:bg-slate-900 text-daily-green text-[10px] font-bold rounded-xl active:scale-95"
                >
                  + 100
                </button>
                <button 
                  onClick={() => dispatch.deleteGoal(goal.id)}
                  className="w-10 flex items-center justify-center bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl active:scale-95"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}

        {/* Responsible Disclaimer */}
        <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-2xl flex gap-3 mt-6 border border-blue-100 dark:border-blue-900/50">
          <Info className="text-blue-500 shrink-0" size={18} />
          <p className="text-[10px] text-blue-800 dark:text-blue-200 leading-relaxed italic">
            "Os cofres virtuais servem para organizar seus objetivos dentro do app. Seu dinheiro real fica seguro na sua conta bancária."
          </p>
        </div>
      </div>
    </div>
  );
};

export default GoalsScreen;
