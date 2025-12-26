
import React, { useState } from 'react';
import { useApp } from '../App';
import { CATEGORIES, CURRENCY_SYMBOLS } from '../constants';
import { X, ChevronLeft, Calendar as CalendarIcon, Check, PartyPopper } from 'lucide-react';

interface AddTransactionProps {
  onBack: () => void;
}

const AddTransaction: React.FC<AddTransactionProps> = ({ onBack }) => {
  const { state, dispatch } = useApp();
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    
    dispatch.addTransaction({
      type,
      amount: parseFloat(amount),
      category: selectedCategory,
      date,
      description
    });

    setShowSuccess(true);
    
    // Pequeno atraso para o usuário apreciar a animação de sucesso
    setTimeout(() => {
      onBack();
    }, 1800);
  };

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-daily-blue transition-colors duration-300 relative h-full overflow-hidden">
      {/* Success Animation Overlay */}
      {showSuccess && (
        <div className="absolute inset-0 z-50 bg-daily-blue/90 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in">
          <div className="relative">
            <div className="w-24 h-24 bg-daily-green rounded-full flex items-center justify-center animate-[bounce_1s_ease-in-out_infinite] shadow-2xl shadow-daily-green/40">
              <Check size={48} className="text-white" />
            </div>
            <div className="absolute -top-4 -right-4 animate-ping">
              <PartyPopper size={32} className="text-daily-orange" />
            </div>
          </div>
          <h2 className="text-2xl font-poppins text-white mt-8 animate-slide-up">Império Atualizado!</h2>
          <p className="text-daily-green font-bold text-sm mt-2 uppercase tracking-widest opacity-80">Registro salvo com sucesso</p>
        </div>
      )}

      {/* Sticky Premium Header */}
      <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 px-4 py-4">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <button 
            onClick={onBack} 
            className="p-2 text-gray-500 hover:text-daily-blue dark:text-gray-400 dark:hover:text-white transition-colors active:scale-90"
          >
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-lg font-poppins text-daily-blue dark:text-white">Novo Registro</h2>
          <div className="w-10"></div>
        </div>
      </header>

      <div className="p-6 space-y-8 overflow-y-auto no-scrollbar pb-32">
        {/* Toggle Type */}
        <div className="flex p-1.5 bg-gray-100 dark:bg-slate-800 rounded-[20px] transition-colors duration-300">
          <button 
            onClick={() => setType('expense')}
            className={`flex-1 py-3.5 rounded-2xl font-bold text-sm transition-all ${type === 'expense' ? 'bg-white dark:bg-slate-700 text-red-500 shadow-lg' : 'text-gray-400 dark:text-gray-500'}`}
          >
            Gasto
          </button>
          <button 
            onClick={() => setType('income')}
            className={`flex-1 py-3.5 rounded-2xl font-bold text-sm transition-all ${type === 'income' ? 'bg-white dark:bg-slate-700 text-daily-green shadow-lg' : 'text-gray-400 dark:text-gray-500'}`}
          >
            Receita
          </button>
        </div>

        {/* Amount Input */}
        <div className="text-center py-4">
          <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-3 uppercase tracking-[0.2em] font-bold">Quanto movimentou?</p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-4xl font-poppins text-daily-green opacity-50">
              {CURRENCY_SYMBOLS[state.settings.currency]}
            </span>
            <input 
              type="number" 
              placeholder="0,00"
              autoFocus
              className="w-48 text-5xl font-poppins text-daily-blue dark:text-white bg-transparent focus:outline-none placeholder:text-gray-100 dark:placeholder:text-gray-800 transition-colors"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>

        {/* Category Selector */}
        <div>
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-5 uppercase tracking-widest">Categoria</label>
          <div className="grid grid-cols-5 gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex flex-col items-center gap-2 group transition-all active:scale-90`}
              >
                <div className={`w-13 h-13 rounded-2xl flex items-center justify-center shadow-sm transition-all ${
                  selectedCategory === cat.id 
                  ? 'bg-daily-green text-white scale-110 shadow-daily-green/30' 
                  : `${cat.color} dark:opacity-40 hover:opacity-100 hover:scale-105`
                }`}>
                  {cat.icon}
                </div>
                <span className={`text-[10px] font-bold truncate w-full text-center ${selectedCategory === cat.id ? 'text-daily-green' : 'text-gray-400 dark:text-gray-500'}`}>
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Date Input */}
        <div className="relative">
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-3 uppercase tracking-widest">Quando foi?</label>
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-daily-green">
              <CalendarIcon size={20} />
            </div>
            <input 
              type="date" 
              className="w-full pl-12 pr-4 py-4.5 bg-gray-50 dark:bg-slate-800/50 dark:text-white rounded-2xl focus:outline-none focus:ring-2 focus:ring-daily-green border border-gray-100 dark:border-slate-700 transition-all font-medium"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-3 uppercase tracking-widest">Descrição curta</label>
          <input 
            type="text" 
            placeholder="Ex: Almoço no shopping"
            className="w-full px-5 py-4.5 bg-gray-50 dark:bg-slate-800/50 dark:text-white rounded-2xl focus:outline-none focus:ring-2 focus:ring-daily-green border border-gray-100 dark:border-slate-700 transition-all font-medium"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="p-6 fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-gray-100 dark:border-slate-800 transition-colors duration-300">
        <button 
          onClick={handleSave}
          className="w-full bg-daily-green text-white font-poppins py-4.5 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-daily-green/20 active:scale-95 transition-all hover:brightness-110"
        >
          Salvar no Império <Check size={20} />
        </button>
      </div>
    </div>
  );
};

export default AddTransaction;
