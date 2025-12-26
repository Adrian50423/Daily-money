
import React from 'react';
import { Logo } from '../constants';

const SplashScreen: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-daily-blue dark:bg-slate-950 text-white animate-fade-in transition-colors duration-300">
      <div className="animate-bounce mb-6">
        <Logo size={120} />
      </div>
      <h1 className="text-4xl font-poppins mb-2">Daily Money</h1>
      <p className="text-daily-green font-medium text-center px-8">
        "Controle seus gastos, conquiste seu império financeiro"
      </p>
      
      <div className="absolute bottom-12">
        <div className="w-12 h-1 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-daily-green animate-[loading_2s_ease-in-out_infinite]" />
        </div>
      </div>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
