
import React, { useMemo } from 'react';
import { useApp } from '../App';
import { CURRENCY_SYMBOLS, CATEGORIES } from '../constants';
import { ChevronLeft, Download, PieChart, History, Filter, TrendingUp as TrendingIcon, Calendar } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell
} from 'recharts';

interface ReportsScreenProps {
  onBack: () => void;
}

const ReportsScreen: React.FC<ReportsScreenProps> = ({ onBack }) => {
  const { state } = useApp();

  // Lógica de Evolução de Saldo (Acumulada)
  const evolutionData = useMemo(() => {
    if (state.transactions.length === 0) return [];

    // 1. Ordenar transações por data (mais antiga para mais recente)
    const sorted = [...state.transactions].sort((a, b) => a.date.localeCompare(b.date));

    // 2. Calcular saldo acumulado dia a dia
    let currentBalance = 0;
    const dailyBalances = new Map<string, number>();

    sorted.forEach(t => {
      currentBalance += (t.type === 'income' ? t.amount : -t.amount);
      // Armazena o saldo final daquele dia específico
      dailyBalances.set(t.date, currentBalance);
    });

    // 3. Formatar para o Recharts
    return Array.from(dailyBalances.entries()).map(([date, balance]) => ({
      date,
      // Formata DD/MM para o eixo X
      displayDate: date.split('-').reverse().slice(0, 2).join('/'),
      balance
    }));
  }, [state.transactions]);

  // Dados para o gráfico de pizza (Gastos por Categoria)
  const categoryData = useMemo(() => {
    const expenses = state.transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([catId, amount]) => {
      const cat = CATEGORIES.find(c => c.id === catId);
      return {
        name: cat?.name || 'Outros',
        value: amount,
        color: catId === 'food' ? '#F97316' : 
               catId === 'shopping' ? '#3B82F6' :
               catId === 'transport' ? '#A855F7' :
               catId === 'home' ? '#10B981' :
               catId === 'health' ? '#EF4444' : '#6B7280'
      };
    }).sort((a, b) => Number(b.value) - Number(a.value));
  }, [state.transactions]);

  const exportCSV = () => {
    const headers = ['Data', 'Tipo', 'Valor', 'Categoria', 'Descricao'];
    const rows = state.transactions.map(t => [t.date, t.type, t.amount, t.category, t.description || '']);
    const csvContent = `data:text/csv;charset=utf-8,${headers.join(',')}\n${rows.map(e => e.join(",")).join("\n")}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "daily_money_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isDark = state.settings.theme === 'dark';

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue overflow-hidden transition-colors duration-300">
      <header className="p-6 bg-white dark:bg-slate-900 flex items-center justify-between border-b dark:border-slate-800 transition-colors">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 dark:text-gray-500 active:scale-90 transition-transform">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-lg font-poppins text-daily-blue dark:text-white tracking-tight">Análise do Império</h2>
        <button onClick={exportCSV} className="p-2 text-daily-blue dark:text-white hover:text-daily-green transition-colors active:scale-90">
          <Download size={24} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-10">
        <div className="p-6 space-y-6">
          
          {/* Evolução de Saldo (Chart Card) */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-700 transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-poppins text-daily-blue dark:text-white text-base flex items-center gap-2">
                  <TrendingIcon size={20} className="text-daily-green" /> Crescimento Patrimonial
                </h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Saldo Acumulado no Tempo</p>
              </div>
              <div className="bg-daily-green/10 text-daily-green p-2 rounded-2xl">
                <Calendar size={18} />
              </div>
            </div>
            
            <div className="h-64 w-full">
              {evolutionData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={evolutionData}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2ECC71" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#2ECC71" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid 
                      strokeDasharray="3 3" 
                      vertical={false} 
                      stroke={isDark ? '#334155' : '#f1f5f9'} 
                    />
                    <XAxis 
                      dataKey="displayDate" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 10, fontWeight: 'bold' }}
                      dy={10}
                    />
                    <YAxis 
                      hide={true} 
                      domain={['auto', 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '24px', 
                        border: 'none', 
                        backgroundColor: isDark ? '#1e293b' : '#ffffff',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        padding: '16px'
                      }}
                      itemStyle={{ color: '#2ECC71' }}
                      labelStyle={{ color: isDark ? '#cbd5e1' : '#64748b', marginBottom: '4px', fontSize: '10px' }}
                      formatter={(value: number) => [
                        `${CURRENCY_SYMBOLS[state.settings.currency]} ${value.toLocaleString()}`, 
                        'Saldo'
                      ]}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="#2ECC71" 
                      strokeWidth={4} 
                      fillOpacity={1} 
                      fill="url(#colorBalance)" 
                      animationDuration={1800}
                      dot={{ r: 4, fill: '#2ECC71', strokeWidth: 2, stroke: isDark ? '#1e293b' : '#fff' }}
                      activeDot={{ r: 6, strokeWidth: 0, fill: '#2ECC71' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 italic gap-3">
                  <div className="w-16 h-16 bg-gray-50 dark:bg-slate-900 rounded-full flex items-center justify-center">
                    <TrendingIcon size={32} className="opacity-20" />
                  </div>
                  <span className="text-sm">Registre transações para ver o gráfico</span>
                </div>
              )}
            </div>
          </div>

          {/* Onde você gasta (Pie Card) */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
            <h3 className="font-poppins text-daily-blue dark:text-white mb-6 flex items-center gap-2">
              <PieChart size={20} className="text-daily-green" /> Divisão de Gastos
            </h3>
            
            {categoryData.length > 0 ? (
              <div className="flex flex-col items-center">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={85}
                        paddingAngle={8}
                        dataKey="value"
                        animationDuration={1200}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                        formatter={(value: number) => `${CURRENCY_SYMBOLS[state.settings.currency]} ${value.toLocaleString()}`}
                      />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-4 w-full mt-6">
                  {categoryData.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-slate-900/50">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-gray-400 uppercase truncate leading-none mb-1">{item.name}</p>
                        <p className="text-xs font-bold text-daily-blue dark:text-white">
                          {CURRENCY_SYMBOLS[state.settings.currency]} {item.value.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-52 flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 italic gap-2">
                <PieChart size={32} className="opacity-20" />
                <span>Nada gasto ainda</span>
              </div>
            )}
          </div>

          {/* Histórico Final */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="font-poppins text-daily-blue dark:text-white flex items-center gap-2">
                <History size={20} className="text-daily-green" /> Últimos Movimentos
              </h3>
              <button className="text-daily-orange text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:opacity-80 transition-opacity">
                <Filter size={14} /> Filtros
              </button>
            </div>

            <div className="space-y-3">
              {state.transactions.length > 0 ? (
                state.transactions.slice(0, 10).map((t) => {
                  const cat = CATEGORIES.find(c => c.id === t.category);
                  return (
                    <div key={t.id} className="bg-white dark:bg-slate-800 p-4 rounded-[28px] shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4 transition-all duration-300 hover:translate-x-1">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${cat?.color || 'bg-gray-100 text-gray-600'} dark:opacity-50`}>
                        {cat?.icon || <TrendingIcon size={20} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-daily-blue dark:text-white truncate">
                          {t.description || cat?.name || 'Movimentação'}
                        </h4>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                          {t.date.split('-').reverse().join('/')} • {cat?.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-poppins text-sm font-bold ${t.type === 'income' ? 'text-daily-green' : 'text-red-500'}`}>
                          {t.type === 'income' ? '+' : '-'} {CURRENCY_SYMBOLS[state.settings.currency]} {t.amount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white dark:bg-slate-800 p-10 rounded-[40px] text-center border border-dashed border-gray-200 dark:border-slate-700">
                  <p className="text-gray-400 text-sm italic">O histórico do seu império aparecerá aqui.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsScreen;
