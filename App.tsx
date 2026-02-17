import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, BookOpen, List, HelpCircle, User, ArrowLeft, Heart, Edit3, Volume2, Play, Pause, CheckCircle, Loader2, Share2, Quote } from 'lucide-react';
import { getDailyContent, generateAudioSpeech } from './geminiService';
import { DailyStudy, Verse, QuizQuestion, UserProfile, StudyPlan } from './types';
import { decode, decodeAudioData } from './audioUtils';

// Helper for native sharing
const shareContent = async (title: string, text: string) => {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url: window.location.href });
    } catch (err) {
      console.error("Erro ao compartilhar:", err);
    }
  } else {
    try {
      await navigator.clipboard.writeText(text);
      alert("Copiado para a área de transferência!");
    } catch (err) {
      console.error("Erro ao copiar:", err);
    }
  }
};

// Components
const Layout: React.FC<{ children: React.ReactNode; title?: string; showBack?: boolean }> = ({ children, title, showBack }) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-start">
      <div className="w-full max-w-4xl min-h-screen bg-stone-50 flex flex-col shadow-2xl relative">
        <header className="bg-white/90 backdrop-blur-md sticky top-0 z-50 px-4 md:px-8 py-4 flex items-center justify-between border-b border-stone-100 safe-top">
          <div className="flex items-center gap-3 md:gap-5">
            {showBack && (
              <button onClick={() => navigate(-1)} className="p-2 hover:bg-stone-100 rounded-full transition-colors active:scale-90">
                <ArrowLeft size={22} className="text-stone-600" />
              </button>
            )}
            <h1 className="text-xl md:text-2xl font-bold text-stone-800 font-serif tracking-tight">
              {title || "Estudo Bíblico"}
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full border border-amber-100">
             <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">Pão Diário</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-sm">
            <span className="text-sm font-bold">✝</span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-10 pb-28 md:pb-32 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="max-w-2xl mx-auto w-full">
            {children}
          </div>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 w-full flex justify-center z-50 px-2 pb-2 md:pb-6 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-lg border border-stone-200/50 shadow-2xl rounded-2xl md:rounded-3xl w-full max-w-lg px-4 md:px-8 py-3 flex justify-between items-center pointer-events-auto">
            <NavLink to="/" icon={<Home size={22} />} label="Início" active={location.pathname === '/'} />
            <NavLink to="/plans" icon={<List size={22} />} label="Planos" active={location.pathname === '/plans'} />
            <NavLink to="/quiz" icon={<HelpCircle size={22} />} label="Quiz" active={location.pathname === '/quiz'} />
            <NavLink to="/profile" icon={<User size={22} />} label="Perfil" active={location.pathname === '/profile'} />
          </div>
        </nav>
      </div>
    </div>
  );
};

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string; active: boolean }> = ({ to, icon, label, active }) => (
  <Link to={to} className={`flex flex-col items-center gap-1.5 transition-all group active:scale-90 ${active ? 'text-amber-600' : 'text-stone-400 hover:text-stone-600'}`}>
    <div className={`p-2 rounded-xl transition-all ${active ? 'bg-amber-100/50 shadow-sm' : 'group-hover:bg-stone-100'}`}>
      {icon}
    </div>
    <span className={`text-[10px] font-bold uppercase tracking-widest transition-opacity ${active ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}>
      {label}
    </span>
  </Link>
);

// Screens
const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<{ study: DailyStudy; verse: Verse } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = localStorage.getItem('daily_content');
    if (cached) {
      const parsed = JSON.parse(cached);
      const date = new Date(parsed.study.date).toDateString();
      if (date === new Date().toDateString()) {
        setData(parsed);
        setLoading(false);
        return;
      }
    }
    
    getDailyContent().then(res => {
      setData(res);
      localStorage.setItem('daily_content', JSON.stringify(res));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleShareVerse = () => {
    if (!data) return;
    const text = `Versículo do Dia:\n\n"${data.verse.text}"\n— ${data.verse.reference}\n\nApp Estudo Bíblico Diário`;
    shareContent("Versículo do Dia", text);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-amber-500">✝</div>
      </div>
      <p className="text-stone-500 font-medium italic animate-pulse">Buscando alimento espiritual...</p>
    </div>
  );

  return (
    <div className="space-y-8 md:space-y-12">
      <section className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-[2rem] p-8 md:p-10 shadow-sm border border-amber-100 relative group overflow-hidden">
        <Quote className="absolute -right-6 -bottom-6 text-amber-200/30 rotate-12" size={160} />
        <div className="flex justify-between items-start mb-6 relative z-10">
          <span className="text-amber-800 text-[10px] font-bold uppercase tracking-[0.2em] bg-white/60 px-3 py-1 rounded-full">Promessa Diária</span>
          <button onClick={handleShareVerse} className="p-2.5 bg-white rounded-full hover:bg-amber-100 transition-all text-amber-700 active:scale-90 shadow-sm">
            <Share2 size={18} />
          </button>
        </div>
        <blockquote className="text-stone-900 text-2xl md:text-3xl font-serif italic leading-relaxed mb-6 relative z-10">
          "{data?.verse.text}"
        </blockquote>
        <cite className="text-amber-700 font-bold not-italic text-lg relative z-10">— {data?.verse.reference}</cite>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        <section className="md:col-span-2">
          <div className="flex items-center justify-between mb-5 px-2">
            <h2 className="text-xl font-bold text-stone-800">Devocional</h2>
            <span className="px-3 py-1 bg-sky-50 text-sky-600 text-[10px] font-bold rounded-full border border-sky-100 uppercase tracking-widest">
              {data?.study.theme}
            </span>
          </div>
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100 space-y-5 transition-all hover:shadow-md">
            <h3 className="text-2xl font-bold text-stone-800 font-serif leading-tight">{data?.study.title}</h3>
            <p className="text-stone-500 line-clamp-2 leading-relaxed italic text-base">
              "{data?.study.bibleText}"
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link to="/study" className="flex-1 flex items-center justify-center gap-2 bg-amber-600 text-white py-4 rounded-2xl font-bold text-sm hover:bg-amber-700 active:scale-95 transition-all shadow-lg shadow-amber-200">
                <BookOpen size={18} />
                Ler Estudo Completo
              </Link>
              <Link to="/audio" className="sm:w-32 flex items-center justify-center gap-2 bg-stone-100 text-stone-800 py-4 rounded-2xl font-bold text-sm hover:bg-stone-200 active:scale-95 transition-all">
                <Volume2 size={18} />
                Ouvir
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-white p-6 rounded-3xl border border-stone-100 flex items-center justify-between hover:border-amber-200 transition-colors group cursor-pointer" onClick={() => navigate('/quiz')}>
           <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                 <HelpCircle size={28} />
              </div>
              <div>
                 <h4 className="font-bold text-stone-800 text-lg">Quiz</h4>
                 <p className="text-xs text-stone-400 font-medium tracking-wide">TESTE SEU CONHECIMENTO</p>
              </div>
           </div>
           <div className="p-2 bg-stone-50 rounded-xl text-stone-300 group-hover:text-amber-500 transition-all">
              <CheckCircle size={24} />
           </div>
        </section>

        <section className="bg-stone-900 p-6 rounded-3xl flex items-center justify-between hover:bg-black transition-colors group cursor-pointer" onClick={() => navigate('/plans')}>
           <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-amber-400 group-hover:rotate-6 transition-transform">
                 <List size={28} />
              </div>
              <div>
                 <h4 className="font-bold text-white text-lg">Planos</h4>
                 <p className="text-xs text-stone-400 font-medium tracking-wide">PLANO DE LEITURA</p>
              </div>
           </div>
           <div className="p-2 bg-white/5 rounded-xl text-stone-600 group-hover:text-amber-400 transition-all">
              <ArrowLeft size={24} className="rotate-180" />
           </div>
        </section>
      </div>
    </div>
  );
};

const StudyDetail: React.FC = () => {
  const [data, setData] = useState<{ study: DailyStudy; verse: Verse } | null>(null);
  const [note, setNote] = useState("");
  const [favorited, setFavorited] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const cached = localStorage.getItem('daily_content');
    if (cached) setData(JSON.parse(cached));
    
    const profile = JSON.parse(localStorage.getItem('user_profile') || '{}');
    if (profile.favorites?.includes(JSON.parse(cached || '{}').study?.id)) setFavorited(true);
    setNote(profile.notes?.[JSON.parse(cached || '{}').study?.id] || "");

    return () => sourceNodeRef.current?.stop();
  }, []);

  const saveNote = (val: string) => {
    setNote(val);
    const profile = JSON.parse(localStorage.getItem('user_profile') || '{"notes":{}, "favorites":[]}');
    profile.notes = { ...profile.notes, [data!.study.id]: val };
    localStorage.setItem('user_profile', JSON.stringify(profile));
  };

  const toggleFavorite = () => {
    const profile = JSON.parse(localStorage.getItem('user_profile') || '{"notes":{}, "favorites":[]}');
    if (!profile.favorites) profile.favorites = [];
    const isFav = profile.favorites.includes(data!.study.id);
    if (isFav) {
      profile.favorites = profile.favorites.filter((id: string) => id !== data!.study.id);
    } else {
      profile.favorites.push(data!.study.id);
    }
    localStorage.setItem('user_profile', JSON.stringify(profile));
    setFavorited(!isFav);
  };

  const handleToggleAudio = async () => {
    if (isPlaying) {
      sourceNodeRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    setIsAudioLoading(true);
    try {
      const text = `Devocional de hoje. Título: ${data?.study.title}. Texto base: ${data?.study.bibleText}. Reflexão: ${data?.study.explanation}`;
      const base64 = await generateAudioSpeech(text);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const ctx = audioCtxRef.current;
        const buffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => setIsPlaying(false);
        source.start();
        sourceNodeRef.current = source;
        setIsPlaying(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAudioLoading(false);
    }
  };

  if (!data) return null;

  return (
    <div className="pb-10 space-y-10">
      <div className="flex items-center justify-between sticky top-20 z-40 py-2">
        <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-4 py-1.5 rounded-full uppercase tracking-widest border border-amber-100 shadow-sm">Estudo Bíblico</span>
        <div className="flex gap-2 bg-white/80 backdrop-blur-md p-1 rounded-full border border-stone-100 shadow-sm">
            <button onClick={() => shareContent(data.study.title, data.study.explanation)} className="p-2.5 rounded-full bg-stone-50 text-stone-500 hover:text-amber-600 transition-all"><Share2 size={18} /></button>
            <button onClick={handleToggleAudio} disabled={isAudioLoading} className={`p-2.5 rounded-full flex items-center justify-center transition-all ${isPlaying ? 'bg-amber-600 text-white shadow-lg shadow-amber-200' : 'bg-stone-50 text-stone-500'}`}>
                {isAudioLoading ? <Loader2 size={18} className="animate-spin" /> : (isPlaying ? <Pause size={18} /> : <Volume2 size={18} />)}
            </button>
            <button onClick={toggleFavorite} className={`p-2.5 rounded-full transition-all ${favorited ? 'text-rose-500 bg-rose-50' : 'text-stone-300 bg-stone-50'}`}>
                <Heart size={18} fill={favorited ? "currentColor" : "none"} />
            </button>
        </div>
      </div>

      <article className="space-y-12">
        <header className="space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold text-stone-900 font-serif leading-tight">{data.study.title}</h1>
          <div className="p-8 bg-stone-100 rounded-[2.5rem] border border-stone-200 relative">
            <Quote className="absolute -top-4 -right-4 text-stone-300 opacity-20 rotate-12" size={120} />
            <p className="text-stone-800 text-xl md:text-2xl italic font-medium leading-relaxed relative z-10">"{data.study.bibleText}"</p>
          </div>
        </header>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-stone-800 flex items-center gap-3">
            <div className="w-2 h-8 bg-amber-500 rounded-full"></div>
            Reflexão
          </h2>
          <p className="text-stone-700 leading-loose text-lg md:text-xl whitespace-pre-line font-light tracking-wide">{data.study.explanation}</p>
        </section>

        <section className="bg-sky-50 rounded-[2.5rem] p-8 md:p-10 border border-sky-100 space-y-6 shadow-sm">
          <h2 className="text-2xl font-bold text-sky-800">Aplicação Prática</h2>
          <p className="text-sky-700/80 leading-relaxed italic text-lg">{data.study.application}</p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-stone-800 flex items-center gap-3">
            <div className="w-2 h-8 bg-stone-800 rounded-full"></div>
            Oração
          </h2>
          <div className="p-10 bg-white rounded-[2.5rem] border border-stone-100 shadow-sm relative overflow-hidden text-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-amber-400"></div>
            <p className="italic text-stone-600 leading-loose text-xl">
              {data.study.prayer}
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-xs font-bold text-stone-400 uppercase tracking-[0.3em] flex items-center gap-2 px-2">
            <Edit3 size={14} /> Diário Espiritual
          </label>
          <textarea 
            value={note}
            onChange={(e) => saveNote(e.target.value)}
            placeholder="O que Deus revelou a você hoje? Anote aqui..."
            className="w-full h-64 bg-white border border-stone-200 rounded-[2rem] p-8 focus:ring-8 focus:ring-amber-50 focus:border-amber-400 outline-none transition-all resize-none text-stone-700 shadow-inner text-lg leading-relaxed"
          ></textarea>
        </section>
      </article>
      
      <div className="pt-8">
         <button onClick={() => navigate('/audio')} className="w-full flex items-center justify-center gap-3 py-6 bg-stone-900 text-white rounded-[2rem] font-bold shadow-2xl active:scale-95 transition-all text-sm uppercase tracking-[0.2em]">
            <Volume2 size={24} />
            Versão em Áudio
         </button>
      </div>
    </div>
  );
};

const QuizScreen: React.FC = () => {
  const [data, setData] = useState<{ quiz: QuizQuestion } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    const cached = localStorage.getItem('daily_content');
    if (cached) setData(JSON.parse(cached));
  }, []);

  if (!data) return null;

  const handleSelect = (idx: number) => {
    if (showExplanation) return;
    setSelected(idx);
    setShowExplanation(true);
  };

  return (
    <div className="space-y-10 pb-10">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-bold text-stone-800 font-serif">Quiz Bíblico</h2>
        <p className="text-stone-500 text-sm italic tracking-wide">Desafie seu conhecimento diariamente.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-stone-100 shadow-sm space-y-8">
        <p className="text-xl md:text-2xl font-bold text-stone-800 leading-tight">{data.quiz.question}</p>
        <div className="space-y-4">
          {data.quiz.options.map((opt, idx) => {
            let style = "border-stone-100 bg-stone-50 text-stone-700 hover:border-amber-200";
            if (showExplanation) {
              if (idx === data.quiz.correctAnswerIndex) style = "border-green-200 bg-green-50 text-green-700 ring-4 ring-green-100";
              else if (idx === selected) style = "border-rose-200 bg-rose-50 text-rose-700 ring-4 ring-rose-100";
            } else if (selected === idx) {
              style = "border-amber-200 bg-amber-50 text-amber-700 ring-4 ring-amber-100";
            }

            return (
              <button 
                key={idx}
                disabled={showExplanation}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left p-6 rounded-2xl border-2 font-medium transition-all active:scale-[0.98] flex items-center gap-4 ${style}`}
              >
                <span className="w-10 h-10 rounded-full bg-white/50 border border-current/20 flex items-center justify-center text-sm shrink-0 font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-base md:text-lg">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {showExplanation && (
        <div className="bg-amber-50 rounded-[2rem] p-8 border border-amber-100 animate-in zoom-in duration-300">
          <div className="flex items-center gap-2 mb-4 text-amber-800">
             <CheckCircle size={20} />
             <h4 className="font-bold uppercase tracking-widest text-xs">Saiba Mais</h4>
          </div>
          <p className="text-amber-700/80 leading-loose italic text-lg">{data.quiz.explanation}</p>
          <button 
            onClick={() => { setSelected(null); setShowExplanation(false); }}
            className="w-full mt-8 py-5 bg-amber-600 text-white font-bold rounded-2xl hover:bg-amber-700 active:scale-95 transition-all shadow-xl shadow-amber-200 uppercase text-xs tracking-[0.2em]"
          >
            Volte amanhã!
          </button>
        </div>
      )}
    </div>
  );
};

const PlansScreen: React.FC = () => {
  const plans: StudyPlan[] = [
    { id: '1', title: 'Fortalecendo a Fé', durationDays: 7, theme: 'Fé', progress: 45, description: 'Um mergulho profundo no que significa confiar em Deus em meio às tempestades.' },
    { id: '2', title: 'Vencendo a Ansiedade', durationDays: 14, theme: 'Ansiedade', progress: 10, description: 'Encontre descanso verdadeiro nas promessas inabaláveis do Senhor.' },
    { id: '3', title: 'Descobrindo o Propósito', durationDays: 30, theme: 'Propósito', progress: 0, description: 'Entenda os planos eternos que Ele desenhou para você.' },
    { id: '4', title: 'Foco na Família', durationDays: 7, theme: 'Família', progress: 0, description: 'Princípios bíblicos práticos para um lar abençoado e em paz.' },
  ];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-stone-800 font-serif">Planos de Leitura</h2>
        <p className="text-stone-500 text-sm italic tracking-wide">Cresça um pouco mais a cada dia.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map(plan => (
          <div key={plan.id} className="bg-white p-6 md:p-8 rounded-[2rem] border border-stone-100 shadow-sm space-y-5 hover:border-amber-200 transition-all">
            <div className="flex justify-between items-start">
              <span className="text-[9px] font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full uppercase tracking-widest border border-sky-100">{plan.theme}</span>
              <span className="text-[10px] text-stone-400 font-bold bg-stone-50 px-2 py-1 rounded-lg">{plan.durationDays} DIAS</span>
            </div>
            <h3 className="text-xl font-bold text-stone-800 leading-tight">{plan.title}</h3>
            <p className="text-sm text-stone-500 leading-relaxed line-clamp-2">{plan.description}</p>
            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-[9px] font-bold text-stone-400 uppercase tracking-widest">
                <span>Progresso</span>
                <span>{plan.progress}%</span>
              </div>
              <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full transition-all duration-1000" style={{ width: `${plan.progress}%` }}></div>
              </div>
            </div>
            <button className="w-full py-4 bg-stone-50 text-stone-700 font-bold text-xs uppercase tracking-widest rounded-xl active:scale-[0.98] transition-all border border-stone-100 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-100">
              {plan.progress > 0 ? 'Continuar' : 'Iniciar'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfileScreen: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    name: "Irmão/Irmã em Cristo",
    streak: 7,
    completedStudies: 24,
    favorites: [],
    notes: {}
  });

  useEffect(() => {
    const saved = localStorage.getItem('user_profile');
    if (saved) setProfile(JSON.parse(saved));
  }, []);

  return (
    <div className="space-y-10 pb-10">
      <header className="flex flex-col items-center gap-6 py-8 md:py-12">
        <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-tr from-amber-100 to-orange-50 flex items-center justify-center text-6xl shadow-inner border-4 border-white">
          👤
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-stone-800 font-serif">{profile.name}</h2>
          <p className="text-amber-600 text-xs font-bold uppercase tracking-[0.3em]">Discípulo do Senhor</p>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[2rem] border border-stone-100 text-center space-y-2 shadow-sm">
          <span className="text-3xl font-bold text-amber-600">{profile.streak} 🔥</span>
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">DIAS SEGUIDOS</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-stone-100 text-center space-y-2 shadow-sm">
          <span className="text-3xl font-bold text-sky-600">{profile.completedStudies} ✨</span>
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">ESTUDOS LIDOS</p>
        </div>
      </div>

      <section className="bg-stone-900 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-1000"></div>
        <h4 className="font-bold mb-4 flex items-center gap-3 text-amber-400 uppercase tracking-widest text-xs">
           Uma Promessa para sua Vida
        </h4>
        <p className="text-stone-300 text-lg md:text-xl font-serif leading-relaxed mb-6 italic">
          "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho."
        </p>
        <span className="text-xs font-bold text-amber-400 tracking-widest">— Salmos 119:105</span>
      </section>

      <button className="w-full py-6 text-stone-400 text-xs font-bold uppercase tracking-widest hover:text-rose-500 transition-colors" onClick={() => { localStorage.clear(); window.location.reload(); }}>
         Sair (Limpar Dados)
      </button>
    </div>
  );
};

const AudioPlayerScreen: React.FC = () => {
  const [data, setData] = useState<{ study: DailyStudy } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);

  useEffect(() => {
    const cached = localStorage.getItem('daily_content');
    if (cached) setData(JSON.parse(cached));
    return () => sourceNodeRef.current?.stop();
  }, []);

  useEffect(() => {
    let interval: any;
    if (playing) {
      interval = setInterval(() => {
        if (!audioCtxRef.current) return;
        const now = audioCtxRef.current.currentTime;
        const elapsed = (now - startTimeRef.current);
        setCurrentTime(elapsed);
        setProgress((elapsed / duration) * 100);
        if (elapsed >= duration) {
            setPlaying(false);
            setProgress(100);
            clearInterval(interval);
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [playing, duration]);

  const handlePlayPause = async () => {
    if (playing) {
      pauseTimeRef.current = audioCtxRef.current!.currentTime - startTimeRef.current;
      sourceNodeRef.current?.stop();
      setPlaying(false);
      return;
    }

    if (audioBufferRef.current) {
      playBuffer(audioBufferRef.current, pauseTimeRef.current);
      return;
    }

    setLoading(true);
    try {
      const text = `Devocional Bíblico. ${data?.study.title}. ${data?.study.explanation}`;
      const base64 = await generateAudioSpeech(text);
      if (base64) {
        if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const ctx = audioCtxRef.current;
        const buffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
        audioBufferRef.current = buffer;
        setDuration(buffer.duration);
        playBuffer(buffer, 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const playBuffer = (buffer: AudioBuffer, offset: number) => {
    const ctx = audioCtxRef.current!;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    startTimeRef.current = ctx.currentTime - offset;
    source.start(0, offset);
    sourceNodeRef.current = source;
    setPlaying(true);
  };

  const formatTime = (time: number) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  if (!data) return null;

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] space-y-12 px-4 md:px-0">
      <div className="text-center space-y-8">
        <div className="w-64 h-64 md:w-80 md:h-80 bg-white rounded-[3rem] flex items-center justify-center text-amber-600 shadow-2xl relative overflow-hidden mx-auto border border-stone-100">
          <div className={`absolute inset-0 bg-amber-500/5 ${playing ? 'animate-pulse' : ''}`}></div>
          <Volume2 size={120} className={`relative z-10 transition-all duration-1000 ${playing ? 'scale-110 drop-shadow-2xl' : 'scale-90 opacity-40'}`} />
        </div>
        <div className="space-y-3">
          <h2 className="text-3xl md:text-4xl font-bold text-stone-800 px-4 leading-tight font-serif">{data.study.title}</h2>
          <p className="text-amber-600 text-[10px] font-bold uppercase tracking-[0.4em]">{duration > 0 ? `Devocional • ${formatTime(duration)}` : 'Sintonizando Áudio...'}</p>
        </div>
      </div>

      <div className="w-full max-w-md space-y-8 px-8">
        <div className="space-y-4">
          <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden shadow-inner">
            <div className="h-full bg-amber-500 rounded-full transition-all duration-300 shadow-lg" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="flex justify-between text-[10px] font-bold text-stone-400 uppercase tracking-widest">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-10">
          <button 
            onClick={handlePlayPause} 
            disabled={loading}
            className="w-28 h-28 bg-stone-900 text-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-all disabled:opacity-50 hover:bg-black group"
          >
            {loading ? <Loader2 size={40} className="animate-spin" /> : (playing ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2 group-hover:scale-110 transition-transform" />)}
          </button>
        </div>
      </div>

      <p className="text-stone-400 text-xs italic text-center px-10 leading-loose max-w-xs">
        "Inclina o teu ouvido e ouve as palavras dos sábios, e aplica o teu coração ao meu conhecimento."
      </p>
    </div>
  );
};

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout><HomeScreen /></Layout>} />
        <Route path="/study" element={<Layout title="Devocional" showBack><StudyDetail /></Layout>} />
        <Route path="/audio" element={<Layout title="Meditação em Áudio" showBack><AudioPlayerScreen /></Layout>} />
        <Route path="/plans" element={<Layout title="Meu Caminho"><PlansScreen /></Layout>} />
        <Route path="/quiz" element={<Layout title="Conhecimento"><QuizScreen /></Layout>} />
        <Route path="/profile" element={<Layout title="Minha Jornada"><ProfileScreen /></Layout>} />
      </Routes>
    </HashRouter>
  );
}