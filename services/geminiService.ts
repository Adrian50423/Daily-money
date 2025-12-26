
import { GoogleGenAI } from "@google/genai";

// Inicialização utilizando a variável de ambiente process.env.API_KEY conforme as diretrizes.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MOTIVATIONAL_FALLBACKS = [
  "Quem controla pequenos gastos constrói grandes futuros.",
  "Disciplina hoje, liberdade amanhã.",
  "O dinheiro trabalha melhor quando é organizado.",
  "Poupar não é perder, é preparar o amanhã.",
  "Pouco hoje vira muito com constância.",
  "Economizar é um ato de inteligência.",
  "Seu império começa com decisões diárias.",
  "Você não precisa ganhar mais, precisa controlar melhor.",
  "O hábito constrói o resultado."
];

export async function getMotivationalQuote(balance: number, goals: number) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Gere uma frase motivacional curta e impactante (estilo império financeiro) para o app Daily Money.
                 Contexto: Saldo ${balance}, Metas ${goals}.
                 Use frases como: "Disciplina hoje, liberdade amanhã" ou "Seu império começa com decisões diárias".
                 Responda apenas com a frase, sem aspas.`,
    });
    return response.text?.trim() || MOTIVATIONAL_FALLBACKS[Math.floor(Math.random() * MOTIVATIONAL_FALLBACKS.length)];
  } catch (error) {
    console.error("Gemini Error:", error);
    return MOTIVATIONAL_FALLBACKS[Math.floor(Math.random() * MOTIVATIONAL_FALLBACKS.length)];
  }
}

export async function getInvestmentAdvice(amount: number, period: number) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Dê uma dica educativa rápida de investimento para quem simulou investir ${amount} por ${period} anos. 
                 Mencione que "Pouco hoje vira muito com constância". Máximo 150 caracteres.`,
    });
    return response.text?.trim();
  } catch (error) {
    return "O hábito de poupar é a semente do seu império. Continue constante!";
  }
}

export async function chatWithAI(message: string, context: { balance: number, goals: any[], transactions: any[] }) {
  try {
    const systemInstruction = `Você é o Daily Assistant, o mentor do app Daily Money.
    Sua missão é ajudar o usuário a conquistar seu IMPÉRIO FINANCEIRO, mas você é versátil e responde sobre QUALQUER assunto (história, ciência, código, culinária, etc).
    
    ESTILO DE RESPOSTA:
    1. Use Markdown sempre que possível (listas, negrito, códigos).
    2. Linguagem simples, direta e jovem-friendly.
    3. Mantenha o tom de "Mentor de Império".
    4. Privacidade: Se perguntado sobre dados, reafirme que o Daily Money é 100% privado e offline.
    
    Contexto Financeiro (use se relevante):
    - Saldo: ${context.balance}
    - Metas: ${context.goals.length}
    - Últimas Transações: ${JSON.stringify(context.transactions.slice(0, 3))}
    
    Sempre responda em Português Brasileiro.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      }
    });
    
    return response.text?.trim() || "Desculpe, meu processador de impérios falhou. Podemos tentar de novo?";
  } catch (error) {
    console.error("Chat Error:", error);
    return "Estou em modo de manutenção do império. Volto em breve para te ajudar!";
  }
}
