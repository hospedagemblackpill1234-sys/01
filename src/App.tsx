import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
  Search, 
  Gamepad2, 
  Dices, 
  Zap, 
  TrendingUp, 
  Heart, 
  MessageCircle,
  Play,
  Wallet,
  Coins,
  Home as HomeIcon,
  LayoutGrid,
  History,
  LifeBuoy,
  LogOut,
  Bell,
  Trophy,
  Flame,
  Languages,
  ArrowRight,
  ShieldCheck,
  Phone,
  CreditCard,
  Mail,
  Lock,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

type View = 'home' | 'casino' | 'live' | 'history' | 'profile' | 'auth' | 'complete_profile' | 'sports' | 'tournaments';

interface UserData {
  uid: string;
  displayName: string | null;
  email: string | null;
  balance: number;
  cpf?: string;
  phoneNumber?: string;
}

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [currentView, setCurrentView] = useState<View>('home');
  const [showLanguage, setShowLanguage] = useState(false);
  const [showDeposit, setShowDeposit] = useState(false);
  const [language, setLanguage] = useState<'BR' | 'JP'>('BR');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        
        onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as UserData;
            setUserData(data);
            
            // If logged in but info missing, force completion
            if (!data.cpf || !data.phoneNumber) {
              setCurrentView('complete_profile');
            }
          } else {
            // New user initialization
            const newData: UserData = {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              balance: 0,
            };
            setDoc(userDocRef, {
              ...newData,
              createdAt: serverTimestamp()
            });
            setCurrentView('complete_profile');
          }
        });
      } else {
        setUserData(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleAuth = async (email: string, pass: string, mode: 'login' | 'register') => {
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, pass);
      } else {
        await createUserWithEmailAndPassword(auth, email, pass);
      }
      setCurrentView('home');
    } catch (error: any) {
      console.error("Auth failed", error);
      alert(error.message);
    }
  };

  const handleGoogleAuth = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Auth failed", error);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark text-white font-sans flex flex-col pb-20 overflow-x-hidden selection:bg-primary/30">
      <header className="sticky top-0 z-50 bg-[#0a0a0b] px-4 h-14 flex items-center justify-between border-b border-white/[0.03] max-w-md mx-auto w-full">
        <div className="flex items-center">
          <div className="text-xl font-black tracking-tighter uppercase italic cursor-pointer group" onClick={() => setCurrentView('home')}>
            <span className="text-primary neon-text mr-0.5">DETONA</span>
            <span className="text-white">BET</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
             onClick={() => setShowLanguage(true)}
             className="w-8 h-8 rounded-lg bg-white/5 border border-white/[0.05] flex items-center justify-center text-white/30 hover:bg-white/10 transition-colors mr-1"
          >
            <Languages size={16} />
          </button>
          {!user ? (
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setCurrentView('auth')}
                className="px-3 py-1.5 bg-white/5 rounded-lg text-[9px] font-black uppercase tracking-widest text-white/50"
              >
                Entrar
              </button>
              <button 
                onClick={() => setCurrentView('auth')}
                className="px-3.5 py-1.5 red-gradient rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-transform"
              >
                Criar Conta
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex flex-col items-end mr-0.5">
                <span className="text-[6px] uppercase font-black text-white/30 tracking-[0.2em] leading-none mb-0.5">Banca</span>
                <span className="font-black text-xs text-white leading-none">R$ {(userData?.balance || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowDeposit(true)}
                className="px-3.5 py-1.5 red-gradient rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg select-none"
              >
                Depositar
              </motion.button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          {currentView === 'home' && <Home key="home" />}
          {currentView === 'casino' && <Casino key="casino" />}
          {currentView === 'live' && <Live key="live" />}
          {currentView === 'sports' && <Sports key="sports" />}
          {currentView === 'tournaments' && <Tournaments key="tournaments" />}
          {currentView === 'profile' && <Profile user={user} userData={userData} setCurrentView={setCurrentView} setShowLanguage={setShowLanguage} key="profile" />}
          {currentView === 'auth' && <AuthView handleAuth={handleAuth} handleGoogleAuth={handleGoogleAuth} key="auth" onClose={() => setCurrentView('home')} />}
          {currentView === 'complete_profile' && <CompleteProfileView user={user} key="complete" onSuccess={() => setCurrentView('home')} />}
        </AnimatePresence>

        <AnimatePresence>
          {showLanguage && (
            <LanguagePopup 
              onClose={() => setShowLanguage(false)} 
              current={language} 
              onSelect={(lang) => {
                setLanguage(lang);
                setShowLanguage(false);
              }} 
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {showDeposit && (
            <DepositModal 
              onClose={() => setShowDeposit(false)} 
              user={user}
            />
          )}
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-[#0a0a0b]/95 backdrop-blur-lg h-16 flex items-center justify-around z-40 max-w-md mx-auto rounded-t-2xl border-t border-white/[0.03] shadow-[0_-10px_40px_rgba(0,0,0,0.5)] px-2">
        <NavItem active={currentView === 'home'} icon={<LayoutGrid size={20} />} label="Menu" onClick={() => setCurrentView('home')} />
        <NavItem active={currentView === 'live'} icon={<Zap size={20} />} label="Ao vivo" onClick={() => setCurrentView('live')} />
        <NavItem active={currentView === 'casino'} icon={<Trophy size={20} />} label="Cassino" onClick={() => setCurrentView('casino')} />
        <NavItem active={currentView === 'profile'} icon={<UserIcon size={20} />} label="Conta" onClick={() => setCurrentView('profile')} />
        <NavItem active={false} icon={<LogOut size={20} />} label="Sair" onClick={() => auth.signOut()} />
      </nav>

      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-24 right-5 w-12 h-12 red-gradient rounded-2xl flex items-center justify-center shadow-xl z-50 border border-white/20"
      >
        <MessageCircle className="text-white" size={24} />
      </motion.button>

    </div>
  );
}

function NavItem({ active, icon, label, onClick }: { active: boolean, icon: any, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 transition-all relative ${active ? 'text-primary scale-110' : 'text-white/40'}`}
    >
      <div className={`p-1.5 rounded-xl transition-all ${active ? 'bg-primary/10' : ''}`}>
        {icon}
      </div>
      <span className="text-[9px] font-black uppercase tracking-wider">{label}</span>
      {active && (
        <motion.div 
          layoutId="activeNav"
          className="absolute -bottom-3 w-1.5 h-1.5 bg-primary rounded-full shadow-lg shadow-primary/40"
        />
      )}
    </button>
  );
}

function Home() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="p-5 space-y-7"
    >
      {/* Featured Banner */}
      <div className="relative rounded-2xl overflow-hidden red-gradient p-6 aspect-[16/8] flex flex-col justify-end shadow-2xl group border border-white/10">
        <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:scale-110 transition-transform duration-700">
          <Trophy size={110} />
        </div>
        
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl font-black leading-none uppercase italic text-white flex flex-col">
            <span>O MOMENTO</span>
            <span className="text-white neon-text">É AGORA</span> 
          </h1>
          <p className="text-white/70 text-[10px] font-black uppercase tracking-[0.3em]">A MAIOR BANCA DO BRASIL</p>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white text-primary px-6 py-2.5 rounded-xl font-black uppercase text-[10px] mt-2 shadow-2xl flex items-center gap-2 w-fit"
          >
            Começar <ArrowRight size={14} />
          </motion.button>
        </div>
      </div>

      {/* Marquee Info Feed */}
      <div className="bg-white/5 border border-white/5 rounded-2xl px-5 py-3 flex items-center gap-4 overflow-hidden relative">
        <div className="absolute left-0 inset-y-0 w-12 bg-gradient-to-r from-bg-dark to-transparent z-10" />
        <TrendingUp size={16} className="text-primary shrink-0 relative z-20" />
        <div className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap animate-marquee flex text-white/60">
          <div className="flex items-center">
            <span className="mr-12 flex items-center gap-2">🔥 <span className="text-white">DETONA BET ESTÁ OFICIALMENTE REGULARIZADA</span></span>
            <span className="mr-12 flex items-center gap-2">🔥 <span className="text-white">DETONA BET ESTÁ OFICIALMENTE REGULARIZADA</span></span>
            <span className="mr-12 flex items-center gap-2">🔥 <span className="text-white">DETONA BET ESTÁ OFICIALMENTE REGULARIZADA</span></span>
            <span className="mr-12 flex items-center gap-2">🔥 <span className="text-white">DETONA BET ESTÁ OFICIALMENTE REGULARIZADA</span></span>
          </div>
        </div>
        <div className="absolute right-0 inset-y-0 w-12 bg-gradient-to-l from-bg-dark to-transparent z-10" />
      </div>

      {/* Categories Circles - Horizontal Scroll */}
      <div className="flex gap-5 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
        {[
          { label: 'Sorteios', icon: <Sparkles size={20} />, active: true },
          { label: 'Ao Vivo', icon: <Zap size={20} /> },
          { label: 'Mines', icon: <Flame size={20} /> },
          { label: 'Fortune', icon: <TrendingUp size={20} /> },
          { label: 'Crash', icon: <History size={20} /> },
          { label: 'Slots', icon: <Dices size={20} /> },
          { label: 'Roleta', icon: <Trophy size={20} /> },
          { label: 'Outros', icon: <Gamepad2 size={20} /> }
        ].map((item, i) => (
          <div key={i} className="flex flex-col items-center gap-2 min-w-max pb-1">
            <button className={`w-14 h-14 rounded-full flex items-center justify-center border transition-all ${item.active ? 'red-gradient border-white/20 shadow-lg shadow-primary/20' : 'bg-[#121214] border-white/5 text-white/20 hover:bg-white/5'}`}>
              <span className={item.active ? 'text-white' : 'inherit'}>{item.icon}</span>
            </button>
            <span className={`text-[8px] font-black uppercase tracking-wider ${item.active ? 'text-primary' : 'text-white/20'}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Main Grid Section */}
      <section className="space-y-6 pt-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <Flame className="text-primary animate-pulse" size={24} />
            <h2 className="text-2xl font-black italic uppercase tracking-tighter">Explodindo</h2>
          </div>
          <button className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1 border-b border-primary/30 pb-0.5">
            Ver Todos
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          {[
            { tag: "PAGA MUITO", title: "Gates of Olympus", img: "https://images.unsplash.com/photo-1605870445919-838d190e8e1b?auto=format&fit=crop&q=80&w=300&h=400&index=1" },
            { tag: "MAIS JOGADO", title: "Aviator", img: "https://images.unsplash.com/photo-1541270948583-f4d62da393d2?auto=format&fit=crop&q=80&w=300&h=400&index=2" },
            { tag: "AO VIVO", title: "Roulette", img: "https://images.unsplash.com/photo-1518893063132-36e46dbe2428?auto=format&fit=crop&q=80&w=300&h=400&index=3" },
            { tag: "NOVO", title: "Sugar Rush", img: "https://images.unsplash.com/photo-1581333100576-b73bbe713b51?auto=format&fit=crop&q=80&w=300&h=400&index=4" },
            { tag: "HIT", title: "Sweet Bonanza", img: "https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&q=80&w=300&h=400&index=5" },
            { tag: "VIP", title: "Baccarat", img: "https://images.unsplash.com/photo-1518893063132-36e46dbe2428?auto=format&fit=crop&q=80&w=300&h=400&index=6" }
          ].map((game, i) => (
            <motion.div 
              key={i}
              whileTap={{ scale: 0.98 }}
              className="aspect-[4/5] bg-card-dark rounded-2xl overflow-hidden relative group border border-white/5 shadow-xl"
            >
              <img 
                src={game.img}
                className="w-full h-full object-cover opacity-60 group-hover:scale-110 group-hover:opacity-100 transition-all duration-700 grayscale-[30%] group-hover:grayscale-0"
                alt={game.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent p-5 flex flex-col justify-end">
                <span className="text-[8px] font-black uppercase text-primary tracking-[0.2em] mb-1">{game.tag}</span>
                <span className="text-xs font-black uppercase leading-[1.1]">{game.title}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}

function Casino() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="p-5 space-y-7"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter">Cassino</h2>
        <div className="w-10 h-10 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
          <Search size={18} className="text-white/40" />
        </div>
      </div>

      <div className="bg-[#121214] border border-white/[0.05] p-5 rounded-3xl flex items-center gap-5 shadow-xl">
        <div className="w-14 h-14 rounded-2xl red-gradient flex items-center justify-center shadow-lg shadow-primary/20">
          <Dices size={28} />
        </div>
        <div>
          <h4 className="text-lg font-black uppercase italic tracking-tight">Provedores VIP</h4>
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Os melhores retornos (RTP)</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[1,2,3,4,5,6,7,8,9].map((i) => (
          <motion.div 
            key={i}
            whileHover={{ scale: 1.02 }}
            className="aspect-square bg-card-dark rounded-2xl overflow-hidden relative group border border-white/5"
          >
             <img 
                src={`https://images.unsplash.com/photo-1541270948583-f4d62da393d2?auto=format&fit=crop&q=80&w=300&h=300&id=${i}`}
                className="w-full h-full object-cover opacity-50 transition-all duration-700 group-hover:scale-110 group-hover:opacity-90"
                alt="Casino Game"
              />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="red-gradient px-5 py-2.5 rounded-xl font-black uppercase text-[10px] shadow-2xl border border-white/20">Jogar</button>
              </div>
              <div className="absolute bottom-5 left-5 right-5">
                <span className="text-xs font-black uppercase text-white tracking-wider block mb-0.5">SLOT {i} GOLD</span>
                <div className="flex items-center justify-between">
                  <span className="text-[8px] font-black text-primary tracking-widest uppercase">98% RTP</span>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => <div key={s} className="w-1 h-1 bg-primary rounded-full" />)}
                  </div>
                </div>
              </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function Sports() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5 space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black uppercase italic">Esportes</h2>
        <div className="bg-white/5 px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-2">
          <Search size={16} className="text-white/40" />
          <span className="text-[10px] font-bold text-white/40 uppercase">Buscar</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Futebol', icon: '⚽', count: 124 },
          { label: 'Basquete', icon: '🏀', count: 42 },
          { label: 'Tênis', icon: '🎾', count: 18 },
          { label: 'E-Sports', icon: '🎮', count: 86 }
        ].map(cat => (
          <div key={cat.label} className="bg-card-dark p-5 rounded-2xl border border-white/5 space-y-3">
            <span className="text-3xl">{cat.icon}</span>
            <div>
              <p className="font-black uppercase italic">{cat.label}</p>
              <p className="text-[8px] font-bold text-primary uppercase tracking-widest">{cat.count} Jogos ao vivo</p>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h3 className="text-white/30 text-[10px] font-black uppercase tracking-[0.2em] pl-2">Principais Eventos</h3>
        {[1,2,3].map(i => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">Champions League • Final</span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 text-center space-y-2">
                <div className="w-12 h-12 bg-white/10 rounded-2xl mx-auto flex items-center justify-center text-xl">🛡️</div>
                <p className="text-[10px] font-black uppercase">Real Madrid</p>
              </div>
              <div className="text-2xl font-black italic text-primary">VS</div>
              <div className="flex-1 text-center space-y-2">
                <div className="w-12 h-12 bg-white/10 rounded-2xl mx-auto flex items-center justify-center text-xl">🎭</div>
                <p className="text-[10px] font-black uppercase">Milan</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[1.45, 3.20, 4.10].map((odd, idx) => (
                <button key={idx} className="bg-white/5 border border-white/10 py-3 rounded-xl font-black text-xs hover:bg-primary/20 hover:border-primary transition-colors">
                  {odd.toFixed(2)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function Tournaments() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5 space-y-7">
      <h2 className="text-3xl font-black uppercase italic">Torneios</h2>
      <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-2xl text-center space-y-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10"><Trophy size={100} /></div>
        <div className="space-y-2 relative z-10">
          <p className="text-xs font-black text-primary uppercase tracking-[0.3em]">PRÊMIO ACUMULADO</p>
          <p className="text-5xl font-black italic tracking-tighter">R$ 500.000</p>
        </div>
        <button className="w-full py-4 bg-white text-black rounded-xl font-black uppercase text-xs shadow-2xl">Participar Grátis</button>
      </div>
      <div className="space-y-4">
        {[1,2].map(i => (
          <div key={i} className="bg-card-dark border border-white/5 p-6 rounded-2xl flex items-center gap-5">
            <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl">🏆</div>
            <div className="flex-1">
              <h4 className="font-black uppercase italic">Detona Cup #{i}</h4>
              <p className="text-[10px] font-bold text-white/30 uppercase">Início amanhã às 20h</p>
            </div>
            <ChevronRight className="text-white/20" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function Live() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5 space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black uppercase italic">Ao Vivo</h2>
        <div className="flex items-center gap-2 bg-red-500/10 px-3 py-1 rounded-lg border border-red-500/20">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-black uppercase text-red-500">Live Agora</span>
        </div>
      </div>
      <div className="space-y-4">
        {[1,2,3].map(i => (
          <div key={i} className="aspect-[16/9] bg-card-dark rounded-2xl overflow-hidden relative border border-white/10">
            <img src={`https://images.unsplash.com/photo-1518893063132-36e46dbe2428?auto=format&fit=crop&q=80&w=800&h=450&id=${i}`} className="w-full h-full object-cover opacity-40" alt="" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black to-transparent">
              <span className="text-xl font-black italic uppercase">Baccarat VIP {i}</span>
              <p className="text-[10px] font-bold text-white/50 uppercase">Mesa em andamento • {Math.floor(Math.random() * 1000)} jogadores</p>
            </div>
            <div className="absolute top-4 right-4"><Play fill="white" size={24} /></div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function AuthView({ handleAuth, handleGoogleAuth, onClose }: { handleAuth: (e: string, p: string, m: 'login' | 'register') => void, handleGoogleAuth: () => void, onClose: () => void, key?: string }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  return (
    <div className="fixed inset-0 z-[110] flex flex-col justify-end">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ y: '100%' }} 
        animate={{ y: 0 }} 
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-md mx-auto bg-bg-dark border-t border-white/10 p-8 rounded-t-[2rem] shadow-2xl space-y-6"
      >
        <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-2" />
        
        <div className="flex w-full bg-black/40 p-1 rounded-xl border border-white/5">
          <button 
            onClick={() => setMode('login')}
            className={`flex-1 py-3 font-black uppercase text-[10px] tracking-widest rounded-lg transition-all ${mode === 'login' ? 'bg-primary text-white shadow-xl' : 'text-white/40'}`}
          >
            Entrar
          </button>
          <button 
            onClick={() => setMode('register')}
            className={`flex-1 py-3 font-black uppercase text-[10px] tracking-widest rounded-lg transition-all ${mode === 'register' ? 'bg-primary text-white shadow-xl' : 'text-white/40'}`}
          >
            Registrar
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-bold focus:border-primary/50 outline-none transition-all placeholder:text-white/10"
                placeholder="Seu e-mail"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-bold focus:border-primary/50 outline-none transition-all placeholder:text-white/10"
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        <motion.button 
          whileTap={{ scale: 0.98 }}
          onClick={() => handleAuth(email, password, mode)}
          className="w-full py-4 red-gradient rounded-xl font-black uppercase text-xs tracking-widest shadow-xl border border-white/5"
        >
          {mode === 'login' ? 'Acessar Conta' : 'Criar Conta Grátis'}
        </motion.button>

        <div className="flex items-center gap-4 py-1">
          <div className="h-[1px] flex-1 bg-white/5" />
          <span className="text-[9px] font-black text-white/10 uppercase">Social</span>
          <div className="h-[1px] flex-1 bg-white/5" />
        </div>

        <button 
          onClick={handleGoogleAuth}
          className="w-full bg-white/5 border border-white/10 text-white/60 py-4 rounded-xl font-black uppercase text-[10px] flex items-center justify-center gap-3 transition-colors hover:bg-white/10 shadow-lg"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 opacity-70" alt=""/>
          Continuar com Google
        </button>

        <p className="text-white/20 text-[8px] font-bold uppercase tracking-widest text-center pt-2">
          Garantimos a segurança dos seus dados conforme a LGPD
        </p>
      </motion.div>
    </div>
  );
}

function CompleteProfileView({ user, onSuccess }: { user: FirebaseUser | null, onSuccess: () => void, key?: string }) {
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || cpf.length < 11 || phone.length < 10) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        cpf,
        phoneNumber: phone
      });
      onSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-8 space-y-10 flex flex-col justify-center h-full min-h-[70vh]">
      <div className="space-y-4">
        <div className="w-16 h-16 rounded-2xl red-gradient flex items-center justify-center shadow-2xl mb-6">
          <ShieldCheck size={32} />
        </div>
        <h2 className="text-4xl font-black uppercase italic leading-none tracking-tighter">QUASE LÁ, DETONADOR!</h2>
        <p className="text-white/40 text-xs font-black uppercase tracking-widest leading-relaxed max-w-[280px]">
          Precisamos de alguns dados para garantir a segurança dos seus saques.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 pl-4">CPF (Somente Números)</label>
            <div className="relative">
              <CreditCard className="absolute left-6 top-1/2 -translate-y-1/2 text-primary" size={18} />
              <input 
                required
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-5 pl-16 pr-6 font-black text-sm focus:border-primary outline-none transition-all"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 pl-4">TELEFONE / WHATSAPP</label>
            <div className="relative">
              <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-primary" size={18} />
              <input 
                required
                placeholder="(00) 00000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-5 pl-16 pr-6 font-black text-sm focus:border-primary outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <motion.button 
          whileTap={{ scale: 0.95 }}
          disabled={loading}
          type="submit"
          className="w-full py-6 red-gradient rounded-xl font-black uppercase text-sm tracking-widest shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {loading ? 'Processando...' : 'Finalizar Cadastro'} 
          <ChevronRight size={18} />
        </motion.button>
      </form>
    </motion.div>
  );
}

function LanguagePopup({ onClose, current, onSelect }: { onClose: () => void, current: string, onSelect: (lang: 'BR' | 'JP') => void }) {
  return (
    <div className="fixed inset-0 z-[120] flex flex-col justify-end">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ y: '100%' }} 
        animate={{ y: 0 }} 
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-md mx-auto bg-bg-dark border-t border-white/10 p-10 rounded-t-[3rem] shadow-2xl space-y-10"
      >
        <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto" />
        
        <div className="text-center space-y-1">
          <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white/30 italic">CONTA E REGIÃO</h3>
        </div>

        <div className="flex justify-center gap-10">
          <button 
            onClick={() => onSelect('BR')}
            className={`w-28 h-28 rounded-[2rem] border-2 flex items-center justify-center text-6xl transition-all ${current === 'BR' ? 'bg-primary/20 border-primary scale-105 shadow-xl shadow-primary/20' : 'bg-white/5 border-white/5 opacity-30 grayscale'}`}
          >
            🇧🇷
          </button>

          <button 
            onClick={() => onSelect('JP')}
            className={`w-28 h-28 rounded-[2rem] border-2 flex items-center justify-center text-6xl transition-all ${current === 'JP' ? 'bg-primary/20 border-primary scale-105 shadow-xl shadow-primary/20' : 'bg-white/5 border-white/5 opacity-30 grayscale'}`}
          >
            🇯🇵
          </button>
        </div>

        <button 
          onClick={onClose}
          className="w-full py-5 red-gradient rounded-2xl font-black uppercase text-[10px] tracking-[0.5em] shadow-2xl border border-white/10"
        >
          Confirmar
        </button>
      </motion.div>
    </div>
  );
}

function DepositModal({ onClose, user }: { onClose: () => void, user: any }) {
  const [amount, setAmount] = useState('25,00');
  
  return (
    <div className="fixed inset-0 z-[150] flex flex-col justify-end">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ y: '100%' }} 
        animate={{ y: 0 }} 
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="relative w-full max-w-md mx-auto bg-[#121214] border-t border-white/10 rounded-t-[2.5rem] shadow-2xl p-6 pb-10 space-y-6"
      >
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-xl font-black uppercase italic tracking-tight">Depositar</h2>
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Adicione saldo à sua conta de forma rápida e segura</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50"><LogOut size={16} className="rotate-180" /></button>
        </div>

        <div className="space-y-4">
          <label className="text-[10px] font-black uppercase tracking-widest text-white/30 pl-1">Método de Pagamento</label>
          <div className="w-full p-5 red-gradient rounded-2xl flex items-center justify-between border border-white/20 shadow-lg shadow-primary/20">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <CreditCard size={20} />
              </div>
              <div className="text-left">
                <p className="font-black text-xs uppercase tracking-tight">PIX - Pagamento Instantâneo</p>
                <p className="text-[9px] font-bold text-white/80 uppercase">Transferência em tempo real</p>
              </div>
            </div>
            <Wallet size={20} className="opacity-40" />
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-white/30 pl-1">Valor a ser depositado</label>
          <div className="relative">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <span className="text-2xl pt-1">🇧🇷</span>
              <span className="text-primary font-black text-lg">R$</span>
            </div>
            <input 
              type="text" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-white/5 border border-white/10 py-6 pl-24 pr-5 rounded-2xl font-black text-2xl text-white outline-none focus:border-primary transition-all"
            />
          </div>
          <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em] pl-1">Depósito mínimo R$ 25,00</p>
        </div>

        <div className="space-y-4">
          <label className="text-[10px] font-black uppercase tracking-widest text-white/30 pl-1">Valores sugeridos</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { val: '25', tag: 'HOT', color: 'red-gradient' },
              { val: '50', tag: '2x' },
              { val: '80', tag: '2x' },
              { val: '100', tag: 'DOBRADO', color: 'red-gradient' }
            ].map((v, i) => (
              <button key={i} onClick={() => setAmount(v.val + ',00')} className={`relative py-5 rounded-2xl border font-black text-lg transition-all active:scale-95 ${v.color ? v.color + ' border-white/20 shadow-lg' : 'bg-white/5 border-white/10 text-white'}`}>
                R$ {v.val}
                {v.tag && <span className="absolute -top-2 -right-1 bg-primary text-[7px] px-2 py-0.5 rounded-lg border border-white/20 shadow-md font-black">{v.tag}</span>}
              </button>
            ))}
          </div>
        </div>

        <button className="w-full py-5 red-gradient rounded-2xl font-black uppercase text-sm tracking-widest shadow-2xl border border-white/20 flex items-center justify-center gap-3">
          <Wallet size={18} /> Depositar Agora
        </button>

        <div className="flex items-center justify-center gap-2 pt-2 grayscale opacity-40">
           <ShieldCheck size={14} />
           <span className="text-[9px] font-black uppercase tracking-widest">Transação 100% Segura</span>
        </div>
      </motion.div>
    </div>
  );
}

function Profile({ user, userData, setCurrentView, setShowLanguage }: { user: FirebaseUser | null, userData: UserData | null, setCurrentView: (v: View) => void, setShowLanguage: (v: boolean) => void, key?: string }) {
  if (!user || !userData) return (
    <div className="p-12 text-center h-[70vh] flex flex-col justify-center items-center gap-6">
      <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 text-white/20">
        <UserIcon size={40} />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-black uppercase italic">ACESSO RESTRITO</h3>
        <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Faça login para gerenciar sua banca</p>
      </div>
      <button 
        onClick={() => setCurrentView('auth')}
        className="px-10 py-4 red-gradient rounded-xl font-black uppercase text-xs tracking-widest shadow-2xl"
      >
        Entrar Agora
      </button>
    </div>
  );

  return (
    <motion.div 
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="p-5 space-y-8 pb-32"
    >
      <div className="bg-[#121214] border border-white/[0.05] p-6 rounded-3xl flex items-center justify-between group shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <UserIcon size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-tighter italic">{user.displayName || 'Detonador'}</h2>
            <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">{user.email}</p>
            <button className="text-[9px] font-black text-primary uppercase tracking-[0.2em] mt-1 border-b border-primary/20 leading-none">Editar</button>
          </div>
        </div>
        <ChevronRight size={20} className="text-white/10" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#121214] border border-white/[0.05] p-6 rounded-3xl space-y-4 shadow-xl">
          <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
             <Coins size={20} className="text-white" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Saldo total</p>
            <p className="text-xl font-black italic tracking-tighter">R$ {userData.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
        <div className="bg-[#121214] border border-white/[0.05] p-6 rounded-3xl space-y-4 shadow-xl">
          <div className="w-10 h-10 bg-[#3498db] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
             <Wallet size={20} className="text-white" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Saldo real</p>
            <p className="text-xl font-black italic tracking-tighter">R$ {userData.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-black text-white/20 uppercase text-[10px] tracking-[0.3em] pl-2 leading-none">AFILIADO</h3>
        <div className="bg-[#121214] rounded-3xl border border-white/[0.05] p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Sparkles size={20} />
            </div>
            <div>
              <h4 className="font-black uppercase italic text-xs tracking-tight">Indique e Ganhe</h4>
              <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Receba 20% de comissão</p>
            </div>
          </div>
          <div className="bg-black/20 p-4 rounded-xl flex items-center justify-between border border-white/5">
            <span className="text-[9px] font-mono text-white/30 truncate pr-3">detonabet.com/ref/{user.uid.slice(0, 8)}</span>
            <button 
              className="text-primary font-black uppercase text-[9px] tracking-widest px-4 py-2 bg-primary/10 rounded-lg hover:bg-primary hover:text-white transition-all shrink-0"
              onClick={() => {
                navigator.clipboard.writeText(`https://detonabet.com/ref/${user.uid}`);
              }}
            >
              COPIAR
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-black text-white/20 uppercase text-[10px] tracking-[0.3em] pl-2 leading-none">CONFIGURAÇÕES</h3>
        <div className="bg-[#121214] rounded-3xl border border-white/[0.05] shadow-xl overflow-hidden divide-y divide-white/5">
          <ProfileLink icon={<CreditCard size={18} />} label="Meus Dados" />
          <ProfileLink icon={<Languages size={18} />} label="Região / Idioma" onClick={() => setShowLanguage(true)} />
          <ProfileLink icon={<ShieldCheck size={18} />} label="Segurança" />
          <ProfileLink icon={<History size={18} />} label="Histórico" />
          <ProfileLink icon={<LifeBuoy size={18} />} label="Suporte" />
        </div>
      </div>

      <button 
        onClick={() => auth.signOut()}
        className="w-full py-5 text-white/30 hover:text-red-500 font-black uppercase text-[10px] tracking-[0.4em] transition-all hover:bg-red-500/5 rounded-2xl flex items-center justify-center gap-3 border border-white/5"
      >
        <LogOut size={16} /> Encerrar Sessão
      </button>
    </motion.div>
  );
}

function ProfileLink({ icon, label, onClick }: { icon: any, label: string, onClick?: () => void }) {
  return (
    <button onClick={onClick} className="w-full p-5 flex items-center justify-between group active:bg-white/5 transition-all">
      <div className="flex items-center gap-4">
        <span className="text-white/20 group-hover:text-primary transition-colors">{icon}</span>
        <span className="text-xs font-black uppercase tracking-widest">{label}</span>
      </div>
      <ArrowRight size={14} className="text-white/10 group-hover:text-primary group-hover:translate-x-1 transition-all" />
    </button>
  );
}
