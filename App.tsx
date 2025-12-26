
import React, { useState, useEffect, createContext, useContext } from 'react';
import { AppState, Transaction, Goal, InvestmentSimulation, Currency, MonthlyPlan, AppLanguage } from './types';
import SplashScreen from './screens/SplashScreen';
import LoginScreen from './screens/LoginScreen';
import Dashboard from './screens/Dashboard';
import AddTransaction from './screens/AddTransaction';
import GoalsScreen from './screens/Goals';
import SimulationScreen from './screens/Simulation';
import ReportsScreen from './screens/Reports';
import SettingsScreen from './screens/Settings';
import AIAssistant from './screens/AIAssistant';
import OnboardingScreen from './screens/OnboardingScreen';
import MonthlyPlanScreen from './screens/MonthlyPlan';
import LessonsScreen from './screens/Lessons';
import MissionsScreen from './screens/Missions';

const AppContext = createContext<{
  state: AppState;
  dispatch: {
    addTransaction: (t: Omit<Transaction, 'id'>) => void;
    addGoal: (g: Omit<Goal, 'id'>) => void;
    updateGoal: (id: string, current: number) => void;
    deleteGoal: (id: string) => void;
    addSimulation: (s: Omit<InvestmentSimulation, 'id'>) => void;
    updateSettings: (s: Partial<AppState['settings']>) => void;
    setLoggedIn: (val: boolean) => void;
    finishOnboarding: () => void;
    togglePremium: (val: boolean) => void;
    setMonthlyPlan: (plan: MonthlyPlan) => void;
    nextMissionDay: () => void;
    completeLesson: (id: number) => void;
    completeMission: (id: number) => void;
  };
} | null>(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<string>('splash');
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('daily_money_state_v3');
    return saved ? JSON.parse(saved) : {
      transactions: [],
      goals: [],
      simulations: [],
      missionDay: 1,
      completedLessons: [],
      completedMissions: [],
      settings: {
        currency: 'BRL',
        language: 'pt',
        voiceMode: 'default',
        theme: 'light',
        isLoggedIn: false,
        onboardingCompleted: false,
        isPremium: false,
        ghostMode: false,
        userLevel: 1
      }
    };
  });

  useEffect(() => {
    localStorage.setItem('daily_money_state_v3', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      if (!state.settings.onboardingCompleted) {
        setCurrentScreen('onboarding');
      } else if (state.settings.isLoggedIn) {
        setCurrentScreen('dashboard');
      } else {
        setCurrentScreen('login');
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [state.settings.isLoggedIn, state.settings.onboardingCompleted]);

  useEffect(() => {
    const txCount = state.transactions.length;
    const lessonCount = state.completedLessons.length;
    const missionCount = state.completedMissions.length;
    let newLevel = 1;
    const totalXP = txCount + (lessonCount * 5) + (missionCount * 10);
    
    if (totalXP > 150) newLevel = 4;
    else if (totalXP > 70) newLevel = 3;
    else if (totalXP > 25) newLevel = 2;

    if (newLevel !== state.settings.userLevel) {
      dispatch.updateSettings({ userLevel: newLevel });
    }
  }, [state.transactions.length, state.completedLessons.length, state.completedMissions.length]);

  const dispatch = {
    addTransaction: (t: Omit<Transaction, 'id'>) => {
      setState(prev => ({
        ...prev,
        transactions: [{ ...t, id: Math.random().toString(36).substr(2, 9) }, ...prev.transactions]
      }));
    },
    addGoal: (g: Omit<Goal, 'id'>) => {
      setState(prev => ({
        ...prev,
        goals: [{ ...g, id: Math.random().toString(36).substr(2, 9) }, ...prev.goals]
      }));
    },
    updateGoal: (id: string, current: number) => {
      setState(prev => ({
        ...prev,
        goals: prev.goals.map(g => g.id === id ? { ...g, currentAmount: current } : g)
      }));
    },
    deleteGoal: (id: string) => {
      setState(prev => ({
        ...prev,
        goals: prev.goals.filter(g => g.id !== id)
      }));
    },
    addSimulation: (s: Omit<InvestmentSimulation, 'id'>) => {
      setState(prev => ({
        ...prev,
        simulations: [{ ...s, id: Math.random().toString(36).substr(2, 9) }, ...prev.simulations]
      }));
    },
    updateSettings: (s: Partial<AppState['settings']>) => {
      setState(prev => ({
        ...prev,
        settings: { ...prev.settings, ...s }
      }));
    },
    setLoggedIn: (val: boolean) => {
      setState(prev => ({
        ...prev,
        settings: { ...prev.settings, isLoggedIn: val }
      }));
      setCurrentScreen(val ? 'dashboard' : 'login');
    },
    finishOnboarding: () => {
      setState(prev => ({
        ...prev,
        settings: { ...prev.settings, onboardingCompleted: true }
      }));
      setCurrentScreen('login');
    },
    togglePremium: (val: boolean) => {
      setState(prev => ({
        ...prev,
        settings: { ...prev.settings, isPremium: val }
      }));
    },
    setMonthlyPlan: (plan: MonthlyPlan) => {
      setState(prev => ({ ...prev, monthlyPlan: plan }));
    },
    nextMissionDay: () => {
      setState(prev => ({ ...prev, missionDay: Math.min(prev.missionDay + 1, 7) }));
    },
    completeLesson: (id: number) => {
      setState(prev => {
        if (prev.completedLessons.includes(id)) return prev;
        return { ...prev, completedLessons: [...prev.completedLessons, id] };
      });
    },
    completeMission: (id: number) => {
      setState(prev => {
        if (prev.completedMissions.includes(id)) return prev;
        const nextDay = Math.min(prev.missionDay + 1, 7);
        return { 
          ...prev, 
          completedMissions: [...prev.completedMissions, id],
          missionDay: nextDay
        };
      });
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash': return <SplashScreen />;
      case 'onboarding': return <OnboardingScreen onFinish={dispatch.finishOnboarding} />;
      case 'login': return <LoginScreen />;
      case 'dashboard': return <Dashboard onNavigate={setCurrentScreen} />;
      case 'add_transaction': return <AddTransaction onBack={() => setCurrentScreen('dashboard')} />;
      case 'goals': return <GoalsScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'simulation': return <SimulationScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'reports': return <ReportsScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'settings': return <SettingsScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'ai_assistant': return <AIAssistant onBack={() => setCurrentScreen('dashboard')} />;
      case 'monthly_plan': return <MonthlyPlanScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'lessons': return <LessonsScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'missions': return <MissionsScreen onBack={() => setCurrentScreen('dashboard')} onNavigate={setCurrentScreen} />;
      default: return <Dashboard onNavigate={setCurrentScreen} />;
    }
  };

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <div className={`${state.settings.theme === 'dark' ? 'dark' : ''} min-h-screen bg-gray-50 dark:bg-slate-950`}>
        <div className="max-w-md mx-auto min-h-screen bg-white dark:bg-daily-blue shadow-xl relative overflow-hidden flex flex-col transition-colors duration-300">
          {renderScreen()}
        </div>
      </div>
    </AppContext.Provider>
  );
};

export default App;
