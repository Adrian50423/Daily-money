
import React from 'react';
import { 
  ShoppingBag, 
  Utensils, 
  Car, 
  Home, 
  Zap, 
  HeartPulse, 
  MonitorPlay, 
  Briefcase,
  PiggyBank,
  TrendingUp,
  Wallet,
  Activity
} from 'lucide-react';

export const CATEGORIES = [
  { id: 'food', name: 'Alimentação', icon: <Utensils size={20} />, color: 'bg-orange-100 text-orange-600' },
  { id: 'shopping', name: 'Compras', icon: <ShoppingBag size={20} />, color: 'bg-blue-100 text-blue-600' },
  { id: 'transport', name: 'Transporte', icon: <Car size={20} />, color: 'bg-purple-100 text-purple-600' },
  { id: 'home', name: 'Moradia', icon: <Home size={20} />, color: 'bg-green-100 text-green-600' },
  { id: 'utilities', name: 'Contas', icon: <Zap size={20} />, color: 'bg-yellow-100 text-yellow-600' },
  { id: 'health', name: 'Saúde', icon: <HeartPulse size={20} />, color: 'bg-red-100 text-red-600' },
  { id: 'leisure', name: 'Lazer', icon: <MonitorPlay size={20} />, color: 'bg-indigo-100 text-indigo-600' },
  { id: 'salary', name: 'Salário', icon: <Briefcase size={20} />, color: 'bg-emerald-100 text-emerald-600' },
  { id: 'investment', name: 'Investimento', icon: <TrendingUp size={20} />, color: 'bg-teal-100 text-teal-600' },
  { id: 'other', name: 'Outros', icon: <Wallet size={20} />, color: 'bg-gray-100 text-gray-600' },
];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  KZ: 'Kz',
  BRL: 'R$',
};

export const Logo = ({ size = 64 }: { size?: number }) => (
  <div 
    className="relative flex items-center justify-center bg-daily-blue rounded-full shadow-2xl"
    style={{ width: size, height: size }}
  >
    <svg 
      viewBox="0 0 100 100" 
      className="w-full h-full p-[15%]"
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Estilização da letra "D" envolvendo o gráfico */}
      <path 
        d="M25 20V80C25 80 75 80 75 50C75 20 25 20 25 20Z" 
        stroke="white" 
        strokeWidth="10" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      
      {/* Gráfico de crescimento verde (Barras) */}
      <rect 
        x="36" 
        y="55" 
        width="6" 
        height="12" 
        rx="2" 
        fill="#2ECC71" 
        className="animate-pulse"
      />
      <rect 
        x="46" 
        y="45" 
        width="6" 
        height="22" 
        rx="2" 
        fill="#2ECC71" 
        style={{ animationDelay: '0.2s' }} 
        className="animate-pulse"
      />
      <rect 
        x="56" 
        y="35" 
        width="6" 
        height="32" 
        rx="2" 
        fill="#2ECC71" 
        style={{ animationDelay: '0.4s' }} 
        className="animate-pulse"
      />
      
      {/* Sombra interna leve para profundidade */}
      <path 
        d="M25 20V80C25 80 75 80 75 50C75 20 25 20 25 20Z" 
        stroke="black" 
        strokeOpacity="0.1" 
        strokeWidth="10" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        transform="translate(2, 2)"
      />
    </svg>
  </div>
);
