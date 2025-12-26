
export type Currency = 'USD' | 'EUR' | 'KZ' | 'BRL';
export type AppLanguage = 'pt' | 'en' | 'fr';
export type VoiceMode = 'default' | 'angolan' | 'casual' | 'premium';

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description?: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  isVault?: boolean;
}

export interface InvestmentSimulation {
  id: string;
  initialAmount: number;
  monthlyContribution?: number;
  rate: number;
  period: number;
  periodType: 'months' | 'years';
  result: number;
  date: string;
}

export interface MonthlyPlan {
  expectedIncome: number;
  expenseLimit: number;
  savingsGoal: number;
  month: string;
}

export interface AppState {
  transactions: Transaction[];
  goals: Goal[];
  simulations: InvestmentSimulation[];
  monthlyPlan?: MonthlyPlan;
  missionDay: number;
  completedLessons: number[];
  completedMissions: number[];
  settings: {
    currency: Currency;
    language: AppLanguage;
    voiceMode: VoiceMode;
    theme: 'light' | 'dark';
    userName?: string;
    isLoggedIn: boolean;
    onboardingCompleted: boolean;
    isPremium: boolean;
    ghostMode: boolean;
    userLevel: number;
  };
}
