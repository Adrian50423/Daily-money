
import React, { useState } from 'react';
import { useApp } from '../App';
import { Logo, CURRENCY_SYMBOLS } from '../constants';
import { ChevronRight, Target, TrendingUp, Shield, Moon, Sun, Globe, LineChart, Wallet, Lock } from 'lucide-react';
import { Currency } from '../types';

interface OnboardingScreenProps {
  onFinish: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onFinish }) => {
  const [step, setStep] = useState(1);
  const { state, dispatch } = useApp();

  const currencies: Currency[] = ['USD', 'EUR', 'KZ', 'BRL'];

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="flex-1 flex flex-col items-center justify-center p-8 animate-fade-in text-center">
            <div className="mb-10 animate-pulse">
              <Logo size={140} />
            </div>
            <h1 className="text-3xl font-poppins text-daily-blue dark:text-white mb-4">Bem-vindo ao Daily Money</h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed">
              Controle seus gastos, organize seu dinheiro e construa seu futuro financeiro.
            </p>
            <button 
              onClick={() => setStep(2)}
              className="mt-14 w-full bg-daily-blue dark:bg-slate-800 text-white font-poppins py-4.5 rounded-[24px] flex items-center justify-center gap-2 shadow-2xl active:scale-95 transition-transform"
            >
              Começar <ChevronRight size={20} />
            </button>
          </div>
        );
      case 2:
        return (
          <div className="flex-1 flex flex-col p-8 animate-fade-in">
            <h2 className="text-2xl font-poppins text-daily-blue dark:text-white mb-10 text-center">O que o app faz</h2>
            <div className="space-y-5">
              {[
                { icon: <Wallet className="text-daily-green" />, title: "📊 Controle de gastos diário" },
                { icon: <Target className="text-daily-orange" />, title: "🎯 Metas de economia" },
                { icon: <LineChart className="text-blue-500" />, title: "📈 Simulação de investimento" },
                { icon: <Lock className="text-purple-500" />, title: "🔒 Offline e privacidade total" }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-5 bg-gray-50 dark:bg-slate-800/50 p-5 rounded-[24px] border border-gray-100 dark:border-slate-700">
                  <div className="w-12 h-12 bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center shadow-sm">
                    {item.icon}
                  </div>
                  <span className="font-bold text-gray-700 dark:text-gray-200 text-sm">{item.title}</span>
                </div>
              ))}
            </div>
            <button 
              onClick={() => setStep(3)}
              className="mt-auto w-full bg-daily-blue dark:bg-slate-800 text-white font-poppins py-4.5 rounded-[24px] flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-transform"
            >
              Continuar <ChevronRight size={20} />
            </button>
          </div>
        );
      case 3:
        return (
          <div className="flex-1 flex flex-col p-8 animate-fade-in">
            <h2 className="text-2xl font-poppins text-daily-blue dark:text-white mb-2 text-center">Configuração rápida</h2>
            <p className="text-center text-gray-500 text-[11px] font-bold uppercase tracking-widest mb-10">Você pode mudar isso depois.</p>

            <div className="space-y-10">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <Globe className="text-blue-500" size={18} />
                  </div>
                  <h4 className="font-bold text-daily-blue dark:text-white text-sm">Escolha sua Moeda</h4>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {currencies.map((curr) => (
                    <button
                      key={curr}
                      onClick={() => dispatch.updateSettings({ currency: curr })}
                      className={`py-3.5 rounded-2xl font-bold text-xs transition-all border-2 ${
                        state.settings.currency === curr 
                        ? 'bg-daily-green border-daily-green text-white shadow-lg' 
                        : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {CURRENCY_SYMBOLS[curr]} - {curr}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <Moon className="text-purple-500" size={18} />
                  </div>
                  <h4 className="font-bold text-daily-blue dark:text-white text-sm">Tema Visual</h4>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => dispatch.updateSettings({ theme: 'light' })}
                    className={`flex-1 p-5 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${
                      state.settings.theme === 'light' 
                      ? 'border-daily-green bg-daily-green/5 text-daily-green' 
                      : 'border-gray-100 dark:border-slate-800 text-gray-400'
                    }`}
                  >
                    <Sun size={28} />
                    <span className="font-bold text-[10px] uppercase tracking-widest">Claro</span>
                  </button>
                  <button 
                    onClick={() => dispatch.updateSettings({ theme: 'dark' })}
                    className={`flex-1 p-5 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${
                      state.settings.theme === 'dark' 
                      ? 'border-daily-green bg-daily-green/5 text-daily-green' 
                      : 'border-gray-100 dark:border-slate-800 text-gray-400'
                    }`}
                  >
                    <Moon size={28} />
                    <span className="font-bold text-[10px] uppercase tracking-widest">Escuro</span>
                  </button>
                </div>
              </div>
            </div>

            <button 
              onClick={onFinish}
              className="mt-auto w-full bg-daily-green text-white font-poppins py-4.5 rounded-[24px] flex items-center justify-center gap-2 shadow-xl shadow-daily-green/20 active:scale-95 transition-transform"
            >
              Entrar no app
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-daily-blue transition-colors duration-300">
      <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
        {renderStep()}
      </div>
      
      {/* Progress indicators */}
      <div className="flex justify-center gap-2 pb-10">
        {[1, 2, 3].map((s) => (
          <div 
            key={s} 
            className={`h-2 rounded-full transition-all duration-300 ${step === s ? 'w-10 bg-daily-green' : 'w-2 bg-gray-200 dark:bg-slate-700'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default OnboardingScreen;
