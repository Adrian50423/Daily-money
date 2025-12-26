
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../App';
import { chatWithAI } from '../services/geminiService';
import { ChevronLeft, Send, Bot, User, Sparkles, Mic, MicOff, Share2, Save, Trash2, MoreVertical, Loader2 } from 'lucide-react';
import { marked } from 'marked';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

interface AIAssistantProps {
  onBack: () => void;
}

const MarkdownContent = ({ content }: { content: string }) => {
  const htmlContent = useMemo(() => {
    try {
      // Configuração síncrona do marked para evitar problemas de renderização
      return marked.parse(content, {
        gfm: true,
        breaks: true,
      }) as string;
    } catch (e) {
      console.error('Markdown Parse Error:', e);
      return content;
    }
  }, [content]);

  return (
    <div 
      className="text-[13px] leading-relaxed markdown-content"
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
};

const AIAssistant: React.FC<AIAssistantProps> = ({ onBack }) => {
  const { state } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'Olá! Sou o **Daily Assistant**. Estou aqui para ajudar você a construir seu império financeiro ou conversar sobre qualquer outro assunto. \n\nComo posso ajudar hoje?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    const savedChat = localStorage.getItem('daily_money_saved_chat');
    if (savedChat) {
      try {
        setMessages(JSON.parse(savedChat));
      } catch (e) {
        console.error("Erro ao carregar chat salvo", e);
      }
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'pt-BR';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        
        setInput(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Erro no reconhecimento de voz:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Seu navegador não suporta reconhecimento de voz.');
      return;
    }
    
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setIsListening(true);
      setInput(''); 
      recognitionRef.current.start();
    }
  };

  const handleSend = async (overrideInput?: string) => {
    const messageToSend = overrideInput || input.trim();
    if (!messageToSend || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: messageToSend }]);
    setLoading(true);

    const income = state.transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const expense = state.transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    
    const context = {
      balance: income - expense,
      goals: state.goals,
      transactions: state.transactions
    };

    const aiResponse = await chatWithAI(messageToSend, context);
    
    setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setLoading(false);
  };

  const handleSaveChat = () => {
    try {
      localStorage.setItem('daily_money_saved_chat', JSON.stringify(messages));
      setSaved(true);
      setShowMenu(false);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Erro ao salvar conversa:', err);
    }
  };

  const handleClearChat = () => {
    if (confirm("Deseja realmente limpar todo o histórico desta conversa?")) {
      setMessages([{ role: 'ai', text: 'Conversa reiniciada. Como posso ajudar seu império hoje?' }]);
      localStorage.removeItem('daily_money_saved_chat');
      setShowMenu(false);
    }
  };

  const handleShare = async () => {
    const chatText = messages
      .map(msg => `${msg.role === 'user' ? '[Eu]' : '[Daily Assistant]'}: ${msg.text}`)
      .join('\n\n');
    
    const shareContent = `Confira minha conversa com o Assistente do Daily Money:\n\n${chatText}\n\nConquiste seu império financeiro com Daily Money!`;

    setShowMenu(false);

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Daily Money - Mentor IA', text: shareContent });
      } catch (err) {
        console.error('Erro ao compartilhar:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareContent);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Erro ao copiar:', err);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue h-full overflow-hidden transition-colors duration-300">
      <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 px-4 py-3">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <button onClick={onBack} className="p-2 text-gray-400 dark:text-gray-500 active:scale-90 transition-transform">
            <ChevronLeft size={24} />
          </button>
          
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-9 h-9 bg-daily-green text-white rounded-2xl flex items-center justify-center shadow-lg shadow-daily-green/20">
                  <Bot size={20} />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
              </div>
              <h2 className="text-sm font-poppins text-daily-blue dark:text-white">Mentor IA</h2>
            </div>
          </div>

          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-2 text-gray-400 dark:text-gray-500 active:scale-90 transition-transform">
              <MoreVertical size={24} />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)}></div>
                <div className="absolute right-0 mt-3 w-52 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 py-2 z-20 animate-fade-in overflow-hidden">
                  <button onClick={handleSaveChat} className="w-full px-5 py-3.5 text-left text-xs font-bold flex items-center gap-3 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                    <Save size={18} className="text-daily-green" /> Salvar Conversa
                  </button>
                  <button onClick={handleShare} className="w-full px-5 py-3.5 text-left text-xs font-bold flex items-center gap-3 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                    <Share2 size={18} className="text-blue-500" /> Compartilhar
                  </button>
                  <div className="h-px bg-gray-100 dark:bg-slate-700 mx-3 my-1"></div>
                  <button onClick={handleClearChat} className="w-full px-5 py-3.5 text-left text-xs font-bold flex items-center gap-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                    <Trash2 size={18} /> Limpar Chat
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {(copied || saved) && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-daily-blue dark:bg-daily-green text-white px-6 py-2.5 rounded-full text-[10px] font-bold animate-bounce shadow-2xl z-50 uppercase tracking-widest">
          {copied ? '✨ Copiado!' : '✅ Salvo!'}
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar pb-36">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            <div className={`flex gap-3 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-sm ${
                msg.role === 'user' ? 'bg-daily-blue text-white' : 'bg-daily-green text-white'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-[24px] shadow-sm border ${
                msg.role === 'user' 
                  ? 'bg-daily-blue dark:bg-slate-800 border-daily-blue/10 dark:border-slate-700 text-white rounded-tr-none' 
                  : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 text-gray-800 dark:text-gray-200 rounded-tl-none'
              }`}>
                {msg.role === 'ai' ? (
                  <MarkdownContent content={msg.text} />
                ) : (
                  <p className="text-[13px] leading-relaxed font-bold whitespace-pre-wrap">
                    {msg.text}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-xl bg-daily-green text-white flex items-center justify-center shadow-sm">
                <Sparkles size={16} />
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-[24px] border border-gray-100 dark:border-slate-700 rounded-tl-none shadow-sm">
                <div className="flex gap-1.5 items-center">
                  <div className="w-1.5 h-1.5 bg-daily-green rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-daily-green rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-daily-green rounded-full animate-bounce [animation-delay:-0.5s]"></div>
                  <span className="ml-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">Mentor está pensando...</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-gray-100 dark:border-slate-800 absolute bottom-0 left-0 right-0 max-w-md mx-auto transition-colors duration-300">
        <div className="flex gap-3 relative">
          {/* Wave Animation Overlay when listening */}
          {isListening && (
            <div className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 z-10 flex items-center px-4 gap-3 animate-fade-in rounded-2xl">
              <div className="flex gap-1.5 h-6 items-center">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div 
                    key={i} 
                    className="w-1 bg-daily-green rounded-full animate-[pulse_1s_ease-in-out_infinite]"
                    style={{ 
                      height: `${40 + Math.random() * 60}%`,
                      animationDelay: `${i * 0.1}s`
                    }}
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-daily-green uppercase tracking-widest animate-pulse">Ouvindo você...</p>
              <button 
                onClick={toggleListening}
                className="ml-auto bg-red-500 text-white p-2 rounded-xl active:scale-90"
              >
                <MicOff size={18} />
              </button>
            </div>
          )}

          <button 
            onClick={toggleListening} 
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm shrink-0 ${
              isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-gray-400 hover:bg-daily-green/10 hover:text-daily-green'
            }`}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder={isListening ? "Ouvindo..." : "Pergunte ao seu mentor..."}
              className={`w-full bg-gray-100 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-daily-green focus:outline-none text-black dark:text-white transition-all ${
                isListening ? 'placeholder:text-red-400 italic' : 'placeholder:text-gray-400 dark:placeholder:text-gray-500'
              }`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            {input.trim() && !loading && !isListening && (
              <button onClick={() => handleSend()} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-daily-orange text-white rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-transform">
                <Send size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
