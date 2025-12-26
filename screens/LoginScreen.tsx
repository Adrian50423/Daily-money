
import React, { useState } from 'react';
import { useApp } from '../App';
import { Logo } from '../constants';
import { Mail, Phone, Lock, ChevronRight } from 'lucide-react';

const LoginScreen: React.FC = () => {
  const { dispatch } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="flex-1 flex flex-col p-8 bg-white dark:bg-daily-blue transition-colors duration-300">
      <div className="flex flex-col items-center mt-12 mb-12">
        <Logo size={80} />
        <h1 className="text-3xl font-poppins mt-4 text-daily-blue dark:text-white">Daily Money</h1>
        <p className="text-gray-500 dark:text-gray-400">Seu futuro começa aqui</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Mail className="absolute left-3 top-3 text-gray-400 dark:text-gray-500" size={20} />
          <input 
            type="email" 
            placeholder="E-mail"
            className="w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-slate-800 dark:text-white border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-daily-green transition-colors"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-3 top-3 text-gray-400 dark:text-gray-500" size={20} />
          <input 
            type="password" 
            placeholder="Senha"
            className="w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-slate-800 dark:text-white border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-daily-green transition-colors"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </div>

      <button className="text-right text-sm text-daily-orange font-medium mt-2 hover:opacity-80 transition-opacity">
        Esqueci minha senha
      </button>

      <button 
        onClick={() => dispatch.setLoggedIn(true)}
        className="w-full bg-daily-blue dark:bg-slate-700 text-white font-poppins py-4 rounded-xl mt-8 flex items-center justify-center gap-2 hover:bg-daily-blue/90 dark:hover:bg-slate-600 transition-colors shadow-lg"
      >
        Entrar <ChevronRight size={20} />
      </button>

      <div className="flex items-center my-8">
        <div className="flex-1 h-px bg-gray-200 dark:bg-slate-800"></div>
        <span className="px-4 text-gray-400 dark:text-gray-500 text-sm">OU</span>
        <div className="flex-1 h-px bg-gray-200 dark:bg-slate-800"></div>
      </div>

      <button 
        onClick={() => dispatch.setLoggedIn(true)}
        className="w-full bg-daily-green/10 dark:bg-daily-green/20 text-daily-green font-bold py-4 rounded-xl transition-colors hover:bg-daily-green/20 dark:hover:bg-daily-green/30"
      >
        Continuar sem conta (Offline)
      </button>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-auto">
        Não tem conta? <span className="text-daily-green font-bold cursor-pointer hover:underline">Cadastre-se</span>
      </p>
    </div>
  );
};

export default LoginScreen;
