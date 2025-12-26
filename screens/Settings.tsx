
import React, { useState } from 'react';
import { useApp } from '../App';
import { 
  ChevronLeft, Globe, Moon, Sun, Shield, Bell, 
  Cloud, LogOut, ChevronRight, X, Lock, Crown, 
  Sparkles, Eye, EyeOff, ShieldCheck, Mic, User, Zap
} from 'lucide-react';
import { Currency, AppLanguage, VoiceMode } from '../types';

interface SettingsScreenProps {
  onBack: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const { state, dispatch } = useApp();
  const [showPrivacy, setShowPrivacy] = useState(false);

  const languages: { code: AppLanguage, name: string, flag: string }[] = [
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' }
  ];

  const voiceModes: { id: VoiceMode, name: string, desc: string, icon: React.ReactNode }[] = [
    { id: 'default', name: 'Educativo', desc: 'Neutro e profissional', icon: <User size={18} /> },
    { id: 'angolan', name: 'Angolano', desc: 'Sotaque e gírias locais', icon: <Globe size={18} /> },
    { id: 'casual', name: 'Jovem', desc: 'Descontraído e animado', icon: <Zap size={18} /> },
    { id: 'premium', name: 'Mentor', desc: 'Voz profunda e guiada', icon: <Crown size={18} /> },
  ];

  const levelNames = ["Iniciante", "Organizado", "Disciplinado", "Rei Financeiro"];
  const currentLevelName = state.settings.isPremium ? "Rei Financeiro (Nível Rei)" : levelNames[state.settings.userLevel - 1];

  const handleUpgrade = () => {
    const val = !state.settings.isPremium;
    dispatch.togglePremium(val);
    if (val) {
      alert("Bem-vindo ao Nível Rei! Seu império agora tem poder total.");
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue transition-colors duration-300">
      <div className="p-6 bg-white dark:bg-slate-900 flex items-center justify-between border-b dark:border-slate-800 transition-colors">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 dark:text-gray-500">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-lg font-poppins text-daily-blue dark:text-white tracking-tight">Ajustes</h2>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar pb-10">
        {/* Profile Card */}
        <div className="bg-daily-blue dark:bg-slate-800 p-8 rounded-[40px] text-white flex items-center gap-5 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-1000">
            <Crown size={80} />
          </div>
          <div className="w-20 h-20 bg-daily-green rounded-[24px] flex items-center justify-center border-4 border-white/20 shrink-0 shadow-inner">
            <span className="text-3xl font-poppins">{state.settings.userName?.[0] || 'U'}</span>
          </div>
          <div className="relative z-10">
            <h3 className="font-poppins text-xl">{state.settings.userName || 'Dono do Império'}</h3>
            <div className="mt-1">
              <span className="text-[10px] text-daily-green font-bold uppercase tracking-[0.2em]">{currentLevelName}</span>
              <div className="w-24 h-1.5 bg-white/10 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-daily-green h-full shadow-[0_0_8px_#2ECC71]" style={{ width: `${(state.settings.userLevel / 4) * 100}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Voz do Mentor */}
        <div className="space-y-4">
          <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-4">Voz do Mentor</h5>
          <div className="grid grid-cols-1 gap-3">
            {voiceModes.map(mode => {
              const isLocked = mode.id === 'premium' && !state.settings.isPremium;
              return (
                <button
                  key={mode.id}
                  disabled={isLocked}
                  onClick={() => dispatch.updateSettings({ voiceMode: mode.id })}
                  className={`flex items-center gap-4 p-4 rounded-[28px] border transition-all text-left ${
                    state.settings.voiceMode === mode.id 
                    ? 'bg-daily-green/10 border-daily-green shadow-sm' 
                    : isLocked 
                      ? 'bg-gray-100 dark:bg-slate-900 border-transparent opacity-50 grayscale'
                      : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                    state.settings.voiceMode === mode.id ? 'bg-daily-green text-white' : 'bg-gray-100 dark:bg-slate-900 text-gray-500'
                  }`}>
                    {mode.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-daily-blue dark:text-white">{mode.name}</p>
                      {isLocked && <Lock size={10} className="text-daily-orange" />}
                    </div>
                    <p className="text-[10px] text-gray-400">{mode.desc}</p>
                  </div>
                  {state.settings.voiceMode === mode.id && <div className="w-2 h-2 bg-daily-green rounded-full shadow-[0_0_8px_#2ECC71]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Idioma Multilíngue */}
        <div className="space-y-4">
          <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-4">Localização & Idioma</h5>
          <div className="bg-white dark:bg-slate-800 p-5 rounded-[36px] border border-gray-100 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-3 mb-4 px-2">
              <Globe className="text-blue-500" size={18} />
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Idioma do Aplicativo</span>
            </div>
            <div className="flex gap-2">
              {languages.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => dispatch.updateSettings({ language: lang.code })}
                  className={`flex-1 py-3 rounded-2xl text-[10px] font-bold transition-all border-2 flex flex-col items-center gap-1 ${
                    state.settings.language === lang.code 
                    ? 'border-daily-green bg-daily-green/5 text-daily-green shadow-sm' 
                    : 'border-transparent bg-gray-50 dark:bg-slate-900 text-gray-400'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  {lang.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Plano Nível Rei */}
        <button 
          onClick={handleUpgrade}
          className={`w-full p-6 rounded-[36px] border-2 transition-all flex items-center justify-between group relative overflow-hidden ${
            state.settings.isPremium 
            ? 'bg-daily-green/5 border-daily-green/20' 
            : 'bg-white dark:bg-slate-800 border-daily-orange/30 shadow-lg shadow-daily-orange/5'
          }`}
        >
          <div className="flex items-center gap-4 relative z-10">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md transition-all ${
              state.settings.isPremium ? 'bg-daily-green text-white' : 'bg-daily-orange/10 text-daily-orange'
            }`}>
              {state.settings.isPremium ? <Crown size={30} /> : <Sparkles size={30} className="animate-pulse" />}
            </div>
            <div className="text-left">
              <h4 className={`font-bold text-sm ${state.settings.isPremium ? 'text-daily-green' : 'text-daily-blue dark:text-white'}`}>
                {state.settings.isPremium ? 'Nível Rei Ativo' : 'Upgrade para Nível Rei'}
              </h4>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                Cofres, Futuro Projetado e Sem Anúncios
              </p>
            </div>
          </div>
          <div className={`px-5 py-2.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all ${
            state.settings.isPremium ? 'bg-daily-green text-white' : 'bg-daily-orange text-white shadow-lg shadow-daily-orange/20'
          }`}>
            {state.settings.isPremium ? '👑 REI' : 'Ver Planos'}
          </div>
        </button>

        <button 
          onClick={() => dispatch.setLoggedIn(false)}
          className="w-full py-4.5 bg-red-50 dark:bg-red-950/20 text-red-500 font-bold rounded-[24px] flex items-center justify-center gap-2 mt-4 active:scale-95 transition-transform"
        >
          <LogOut size={22} /> Sair do Império
        </button>

        <p className="text-center text-[10px] text-gray-300 dark:text-gray-600 font-bold uppercase tracking-widest pb-10">
          Daily Money v1.4.0 • Império Financeiro Global
        </p>
      </div>

      {/* Modal de Privacidade */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full rounded-[48px] p-10 shadow-2xl relative animate-slide-up border border-white/10">
            <button onClick={() => setShowPrivacy(false)} className="absolute top-8 right-8 p-2.5 bg-gray-100 dark:bg-slate-800 text-gray-400 rounded-full transition-colors"><X size={22} /></button>
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-[28px] flex items-center justify-center mb-8 shadow-inner"><Shield size={40} /></div>
              <h2 className="text-2xl font-poppins text-daily-blue dark:text-white mb-6">🔐 Privacidade Total</h2>
              <div className="space-y-5 text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                <p className="font-bold text-daily-blue dark:text-white text-lg">Sua privacidade é prioridade.</p>
                <p>O Daily Money <span className="text-red-500 font-bold">não se conecta a bancos</span>, não coleta dados e não vende informações.</p>
                <p>Todos os seus dados ficam <span className="text-daily-green font-bold bg-daily-green/10 px-2 py-0.5 rounded-md italic">apenas no seu dispositivo.</span></p>
                <div className="pt-4"><p className="font-poppins text-lg text-daily-blue dark:text-daily-green">Seu dinheiro. Seus dados. Seu controle.</p></div>
              </div>
              <button onClick={() => setShowPrivacy(false)} className="mt-10 w-full bg-daily-blue dark:bg-slate-800 text-white font-bold py-4.5 rounded-[24px] shadow-xl">Entendi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsScreen;
