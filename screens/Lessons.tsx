
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../App';
import { GoogleGenAI, Modality } from "@google/genai";
import { ChevronLeft, BookOpen, Crown, Play, Sparkles, Lock, Pause, Volume2, Info, CheckCircle, Globe, Loader2 } from 'lucide-react';

interface LessonsScreenProps { onBack: () => void; }

const LESSONS_DATA: Record<string, any[]> = {
  pt: [
    { id: 1, season: 1, title: "Para onde vai o seu dinheiro?", desc: "Consciência antes de riqueza.", content: "Se você não sabe para onde seu dinheiro vai, ele vai embora sem pedir licença. Registrar gastos é o primeiro passo para assumir o controle.", premium: false },
    { id: 2, season: 1, title: "Pequenos gastos, grandes inimigos", desc: "O hábito vale mais que o valor.", content: "Um gasto pequeno parece inofensivo. Mas quando se repete, vira um problema grande no fim do mês.", premium: false },
    { id: 3, season: 1, title: "Guardar pouco ainda é guardar", desc: "Constância vence quantidade.", content: "Não importa quanto você guarda. O importante é criar o hábito de guardar sempre.", premium: false },
    { id: 4, season: 1, title: "Planejar não é limitar", desc: "Planejamento é poder.", content: "Planejar seus gastos não tira sua liberdade. Pelo contrário, te dá controle e tranquilidade.", premium: false },
    { id: 5, season: 1, title: "Dinheiro sem controle desaparece", desc: "Controle vem antes de crescimento.", content: "Ganhar mais não resolve tudo. Sem controle, mais dinheiro só aumenta os erros.", premium: true },
    { id: 6, season: 1, title: "Metas transformam sonhos em planos", desc: "Meta dá direção.", content: "Um sonho sem meta é só desejo. Quando você define um valor e um prazo, ele vira plano.", premium: true },
    { id: 7, season: 1, title: "Juros compostos", desc: "O efeito bola de neve.", content: "Juros compostos é quando o dinheiro cresce sobre ele mesmo. O tempo é o maior aliado de quem começa cedo.", premium: true },
    { id: 8, season: 1, title: "Comparar-se destrói progresso", desc: "Progresso é pessoal.", content: "Comparar sua vida financeira com a dos outros só atrasa seu caminho. Compare-se apenas com você de ontem.", premium: true },
    { id: 9, season: 1, title: "Gastar por emoção custa caro", desc: "Pensar antes de gastar é maturidade.", content: "Muitas compras não são necessidade, são emoção. Aprender a pausar evita arrependimento.", premium: true },
    { id: 10, season: 1, title: "Disciplina cria liberdade", desc: "Liberdade se constrói.", content: "Disciplina não é prisão. Disciplina é escolher hoje o futuro que você quer viver.", premium: true },
    { id: 11, season: 2, title: "Renda não é salário", desc: "Clareza muda decisões.", content: "Renda é todo dinheiro que entra. Salário é só uma parte. Aprender isso muda como você organiza sua vida financeira.", premium: true },
  ],
  en: [
    { id: 1, season: 1, title: "Where does your money go?", desc: "Awareness before wealth.", content: "If you don't know where your money is going, it leaves without permission.", premium: false },
  ],
};

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const LessonsScreen: React.FC<LessonsScreenProps> = ({ onBack }) => {
  const { state, dispatch } = useApp();
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [activeSeason, setActiveSeason] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const progressIntervalRef = useRef<any>(null);

  const lang = state.settings.language;
  const lessons = LESSONS_DATA[lang] || LESSONS_DATA.pt;

  const stopAudio = () => {
    if (sourceRef.current) {
      try { sourceRef.current.stop(); } catch (e) {}
      sourceRef.current = null;
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    setIsPlaying(false);
    setAudioProgress(0);
  };

  const playAudio = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    setIsLoadingAudio(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let voicePrompt = selectedLesson.content;
      let voiceName = 'Kore'; // Default

      // Cultural Customization
      if (state.settings.voiceMode === 'angolan') {
        voicePrompt = `Fale com sotaque angolano, usando gírias locais leves como "Ó mano", "bué", "fixe" e "mambo". Leia este conteúdo: ${selectedLesson.content}`;
        voiceName = 'Puck'; 
      } else if (state.settings.voiceMode === 'casual') {
        voicePrompt = `Fale de forma bem jovem e animada, estilo rede social. Leia: ${selectedLesson.content}`;
        voiceName = 'Zephyr';
      } else if (state.settings.voiceMode === 'premium') {
        voicePrompt = `Fale como um mentor financeiro experiente, com voz profunda e inspiradora. Leia: ${selectedLesson.content}`;
        voiceName = 'Charon';
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: voicePrompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) throw new Error("Audio data not found");

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const buffer = await decodeAudioData(
        decode(base64Audio),
        audioContextRef.current,
        24000,
        1
      );

      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        setIsPlaying(false);
        setAudioProgress(100);
        clearInterval(progressIntervalRef.current);
      };

      sourceRef.current = source;
      source.start();
      setIsPlaying(true);
      setIsLoadingAudio(false);

      const startTime = Date.now();
      const duration = buffer.duration * 1000;
      progressIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const p = Math.min((elapsed / duration) * 100, 100);
        setAudioProgress(p);
        if (p >= 100) clearInterval(progressIntervalRef.current);
      }, 100);

    } catch (error) {
      console.error("TTS Error:", error);
      setIsLoadingAudio(false);
      alert("Erro ao gerar áudio do mentor. Verifique sua conexão.");
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const currentLessons = lessons.filter(l => l.season === activeSeason);

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-daily-blue transition-colors duration-300">
      <header className="p-6 bg-white dark:bg-slate-900 flex items-center justify-between border-b dark:border-slate-800">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400"><ChevronLeft size={24} /></button>
        <div className="flex flex-col items-center">
          <h2 className="text-lg font-poppins text-daily-blue dark:text-white">Micro-aulas</h2>
          <span className="text-[9px] font-bold text-daily-green uppercase tracking-widest">
            {state.completedLessons.length} / {lessons.length} Concluídas
          </span>
        </div>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 p-6 space-y-4 overflow-y-auto no-scrollbar pb-10">
        {!selectedLesson ? (
          <>
            <div className="bg-gradient-to-br from-purple-600 to-indigo-800 p-8 rounded-[40px] text-white shadow-xl relative overflow-hidden group">
              <BookOpen className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform duration-700" size={140} />
              <div className="relative z-10">
                <h4 className="text-xl font-poppins mb-1">Escola do Império</h4>
                <p className="text-[11px] opacity-80 uppercase tracking-widest font-bold">Mentalidade e Disciplina</p>
                <div className="flex gap-2 mt-6">
                  {[1, 2].map(s => (
                    <button 
                      key={s}
                      onClick={() => setActiveSeason(s)}
                      className={`px-6 py-2 rounded-2xl text-xs font-bold transition-all ${activeSeason === s ? 'bg-white text-purple-700' : 'bg-white/10 text-white'}`}
                    >
                      Temporada {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">Aulas da Temporada {activeSeason}</h5>
              {currentLessons.map(lesson => {
                const isLocked = lesson.premium && !state.settings.isPremium;
                const isDone = state.completedLessons.includes(lesson.id);
                
                return (
                  <button 
                    key={lesson.id}
                    onClick={() => isLocked ? alert("Esta aula é exclusiva do Plano Nível Rei!") : setSelectedLesson(lesson)}
                    className={`w-full p-5 rounded-[32px] border transition-all flex items-center justify-between text-left group active:scale-95 ${
                      isLocked 
                      ? 'bg-gray-100 dark:bg-slate-900 border-gray-200 dark:border-slate-800 opacity-60' 
                      : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 hover:shadow-md'
                    }`}
                  >
                    <div className="flex-1 pr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-daily-green opacity-60">#{lesson.id}</span>
                        <h5 className={`font-bold text-sm ${isLocked ? 'text-gray-400' : 'text-daily-blue dark:text-white'}`}>{lesson.title}</h5>
                        {lesson.premium && <Crown size={12} className="text-daily-orange" />}
                        {isDone && <CheckCircle size={14} className="text-daily-green" />}
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1 italic">{lesson.desc}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isLocked ? 'bg-gray-200 text-gray-400' : 'bg-daily-green/10 text-daily-green group-hover:bg-daily-green group-hover:text-white shadow-sm'
                    }`}>
                      {isLocked ? <Lock size={20} /> : <Play size={20} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="animate-fade-in space-y-6">
            <button 
              onClick={() => {
                stopAudio();
                setSelectedLesson(null);
              }} 
              className="flex items-center gap-2 text-daily-green font-bold text-xs uppercase tracking-widest mb-2"
            >
              <ChevronLeft size={16} /> Voltar para lista
            </button>
            
            <div className="bg-white dark:bg-slate-800 p-8 rounded-[48px] shadow-sm border border-gray-100 dark:border-slate-700 min-h-[450px] flex flex-col">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <span className="text-[10px] font-bold text-daily-green uppercase tracking-widest bg-daily-green/10 px-3 py-1 rounded-full mb-3 inline-block">
                    Temporada {selectedLesson.season} • Aula {selectedLesson.id}
                  </span>
                  <h3 className="text-2xl font-poppins text-daily-blue dark:text-white leading-tight">{selectedLesson.title}</h3>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-2xl flex items-center justify-center">
                  <Volume2 size={24} />
                </div>
              </div>

              <div className="flex-1">
                <p className="text-gray-700 dark:text-gray-200 leading-relaxed text-lg font-medium italic mb-10">
                  {selectedLesson.content}
                </p>
                
                {/* Audio Player UI */}
                <div className="bg-gray-50 dark:bg-slate-900/50 p-6 rounded-[32px] border border-gray-100 dark:border-slate-700 mb-6">
                  <div className="flex items-center gap-4 mb-4">
                    <button 
                      disabled={isLoadingAudio}
                      onClick={playAudio}
                      className={`w-12 h-12 text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-all ${
                        isLoadingAudio ? 'bg-gray-400' : 'bg-daily-green'
                      }`}
                    >
                      {isLoadingAudio ? <Loader2 size={20} className="animate-spin" /> : (isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />)}
                    </button>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Voz: {state.settings.voiceMode}</span>
                        <span className="text-[10px] font-bold text-gray-400">{Math.round(audioProgress)}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-daily-green transition-all duration-100 shadow-[0_0_8px_#2ECC71]" style={{ width: `${audioProgress}%` }}></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center gap-1.5 h-6 items-end">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                      <div 
                        key={i} 
                        className={`w-1 bg-daily-green/40 rounded-full transition-all duration-150 ${isPlaying ? 'animate-pulse' : ''}`}
                        style={{ height: isPlaying ? `${10 + Math.random() * 90}%` : '15%' }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-50 dark:border-slate-700 flex flex-col items-center">
                <Sparkles size={28} className="text-daily-orange mb-3 opacity-40" />
                <p className="text-[9px] text-center text-gray-400 font-bold uppercase tracking-[0.2em] mb-6">Educação Financeira Personalizada</p>
                
                <button 
                  onClick={() => {
                    stopAudio();
                    dispatch.completeLesson(selectedLesson.id);
                    setSelectedLesson(null);
                  }} 
                  className="w-full py-4.5 bg-daily-green text-white font-poppins rounded-2xl shadow-xl shadow-daily-green/20 hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  Concluir Aula <CheckCircle size={20} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonsScreen;
