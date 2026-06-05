import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, Zap, BookOpen, Layers, Cpu, TrendingUp,
  LayoutDashboard, MessageSquare, Image as ImageIcon, 
  Mic, Hammer, Terminal, Activity, LogOut, ChevronRight,
  ShieldCheck, Hourglass, Sparkles, Database, Network,
  Package
} from 'lucide-react';
import { AuthButton, useAuth } from './components/Auth';
import Chatbot from './components/Chatbot';
import MediaGen from './components/MediaGen';
import AudioTools from './components/AudioTools';
import NetWatch from './components/NetWatch';
import AssetForge from './components/AssetForge';
import Armory from './components/Armory';
import AnimusJournal from './components/AnimusJournal';
import TelemetryChart from './components/TelemetryChart';

// --- CONFIGURATION & CONSTANTS ---
const HENS_DURATION = 90;

const FeatureCard = ({ icon: Icon, title, description, isUnique }: { icon: any, title: string, description: string, isUnique?: boolean }) => (
  <div className={`p-6 rounded-xl border ${isUnique ? 'border-amber-500/50 bg-amber-500/5' : 'border-slate-800 bg-slate-900/50'} transition-all hover:scale-105 group`}>
    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${isUnique ? 'bg-amber-500 text-black' : 'bg-slate-800 text-slate-300'}`}>
      <Icon size={24} className="group-hover:scale-110 transition-transform" />
    </div>
    <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    {isUnique && <span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-amber-500">Loreweaver Exclusive</span>}
  </div>
);

const App = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'protocol' | 'dashboard' | 'chat' | 'media' | 'audio' | 'net' | 'forge' | 'armory' | 'journal'>('protocol');
  const [isHensLocked, setIsHensLocked] = useState(false);
  const [hensTimer, setHensTimer] = useState(0);

  // Hardware Metrics simulation
  const [metrics, setMetrics] = useState({
    temp: 42,
    load: 14,
    fanRPM: 1200,
    uptime: '12d 04h 22m',
    storage: { used: 450, total: 2048 }
  });
  const [healthHistory, setHealthHistory] = useState<{ time: string, health: number }[]>([]);

  const triggerHENS = () => {
    if (isHensLocked) return;
    setIsHensLocked(true);
    setHensTimer(HENS_DURATION);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isHensLocked && hensTimer > 0) {
      interval = setInterval(() => {
        setHensTimer((prev) => prev - 1);
      }, 1000);
    } else if (hensTimer === 0) {
      setIsHensLocked(false);
    }
    return () => clearInterval(interval!);
  }, [isHensLocked, hensTimer]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
      const newHealth = Math.floor(Math.random() * 20) + 70; // 70-90 range
      
      setHealthHistory(prev => {
        const updated = [...prev, { time: timeStr, health: newHealth }];
        return updated.slice(-20); // Keep last 20 points
      });

      setMetrics(prev => ({
        ...prev,
        temp: Math.min(65, Math.max(38, prev.temp + (Math.random() - 0.5) * 2)),
        load: Math.min(100, Math.max(5, prev.load + (Math.random() - 0.5) * 8)),
        fanRPM: 1200 + (prev.load * 12)
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const TABS = [
    { id: 'protocol', label: 'Protocol', icon: BookOpen },
    { id: 'dashboard', label: 'Mission Control', icon: LayoutDashboard },
    { id: 'chat', label: 'Neural Chat', icon: MessageSquare },
    { id: 'media', label: 'Media Flow', icon: ImageIcon },
    { id: 'audio', label: 'Sonic Lab', icon: Mic },
    { id: 'forge', label: 'Asset Forge', icon: Hammer },
    { id: 'armory', label: 'Neural Armory', icon: Package },
    { id: 'journal', label: 'Animus Journal', icon: Database },
    { id: 'net', label: 'NetWatch', icon: Terminal },
  ];

  return (
    <div className="min-h-screen bg-[#07070a] text-slate-200 font-sans selection:bg-amber-500 selection:text-black">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-amber-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/5 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
      </div>

      {/* Persistent Top Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-slate-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <h1 className="text-lg font-black tracking-tighter text-white leading-tight uppercase italic">
              Aetherium <span className="text-amber-500">Nexus</span>
            </h1>
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isHensLocked ? 'bg-orange-500' : 'bg-emerald-500'}`} />
              <span className="text-[9px] font-mono tracking-[0.2em] text-slate-500 uppercase">Node-01 // Loreweaver Protocol</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Hardware Quick-Metrics (Desktop Only) */}
          <div className="hidden lg:flex items-center gap-4 font-mono text-[10px] text-slate-500 uppercase">
            <div className="flex flex-col items-end">
              <span>TEMP</span>
              <span className="text-cyan-400">{Math.round(metrics.temp)}°C</span>
            </div>
            <div className="flex flex-col items-end">
              <span>LOAD</span>
              <span className="text-amber-400">{Math.round(metrics.load)}%</span>
            </div>
            <div className="h-6 w-px bg-slate-800" />
            <div className="flex flex-col items-end">
              <span>UPTIME</span>
              <span className="text-white">{metrics.uptime}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <AuthButton />
             <button 
                onClick={triggerHENS}
                disabled={isHensLocked}
                className={`p-2 rounded-lg border transition-all ${
                  isHensLocked 
                  ? 'border-orange-500/50 bg-orange-950/20 text-orange-400' 
                  : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white hover:border-slate-600'
                }`}
                title="H.E.N.S. Protocol"
              >
                {isHensLocked ? <Hourglass className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
              </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="max-w-[1600px] mx-auto p-6 flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Tabs */}
        <aside className="lg:w-64 flex flex-col gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all border ${
                activeTab === tab.id 
                ? 'bg-amber-500 text-black border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]' 
                : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-900/50 hover:text-slate-300'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
          
          <div className="mt-8 p-4 rounded-2xl border border-slate-800 bg-slate-900/40">
             <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
               <Activity size={12} /> System Logs
             </h4>
             <div className="font-mono text-[9px] text-slate-400 space-y-1.5 opacity-70">
                <p className="text-emerald-500/80">[OK] LOREWEAVER_INIT</p>
                <p>[OK] NEXUS_CORE_ONLINE</p>
                <p>[WARN] VRAM_PEAK_DETECTED</p>
                <p className="animate-pulse">_</p>
             </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-grow">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'protocol' && (
                <div className="space-y-12">
                  <header className="mb-12">
                    <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-white to-orange-500 mb-4 tracking-tighter">
                      Architect & Loreweaver
                    </h2>
                    <p className="text-slate-400 max-w-2xl text-lg font-light leading-relaxed">
                      Beyond the Shopping Cart: Moving from hardware configuration to digital sovereignty.
                    </p>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                    <FeatureCard 
                      icon={Shield}
                      title="Deterministic Validation"
                      description="Like Evetech, we ensure physical compatibility, but we add 'Kinetic Shields' to verify VRAM requirements for AI workloads."
                    />
                    <FeatureCard 
                      icon={BookOpen}
                      title="Narrative Continuity"
                      isUnique
                      description="Your PC isn't just hardware; it's a 'Scout' or 'Observer' node with a history and a future story."
                    />
                    <FeatureCard 
                      icon={TrendingUp}
                      title="Upgrade Horizon"
                      isUnique
                      description="We track your path. If you buy a motherboard today, we calculate if it supports the 'Remnant' phase in 2027."
                    />
                  </div>

                  <div className="bg-[#0a0a0f] border border-slate-800 rounded-[2.5rem] p-10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[100px] pointer-events-none group-hover:bg-amber-500/10 transition-colors" />
                    <h3 className="text-3xl font-bold mb-8 flex items-center gap-3 text-white">
                      <Layers className="text-amber-500" />
                      Strategic Differentiation
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xs font-mono text-amber-500">01</div>
                        <h4 className="font-bold text-white uppercase tracking-wider text-sm">Context Injection</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">Retailers show you what they have. We take what they have and filter it through <strong>Your Goals</strong> using AI Studio JSON context.</p>
                      </div>

                      <div className="space-y-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xs font-mono text-amber-500">02</div>
                        <h4 className="font-bold text-white uppercase tracking-wider text-sm">Local Sovereignty</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">Retailers want to sell you more cloud services. We prioritize hardware that supports <strong>Local Inference</strong> and private data control.</p>
                      </div>

                      <div className="space-y-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xs font-mono text-amber-500">03</div>
                        <h4 className="font-bold text-white uppercase tracking-wider text-sm">Open Standards</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">Focus on Linux-friendly hardware and vendor-agnostic paths that the average retail tool often ignores in favor of 'Gaming' branding.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'dashboard' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                   <MetricBox title="System Temp" value={`${Math.round(metrics.temp)}°C`} trend="up" color="amber" />
                   <MetricBox title="Core Load" value={`${Math.round(metrics.load)}%`} trend="down" color="cyan" />
                   <MetricBox title="Fan Speed" value={`${Math.round(metrics.fanRPM)} RPM`} trend="stable" color="slate" />
                   <MetricBox title="Storage" value="82% Free" trend="up" color="emerald" />
                   
                   <div className="lg:col-span-4 mt-4">
                      <TelemetryChart data={healthHistory} />
                   </div>
                </div>
              )}

              {activeTab === 'chat' && (
                <div className="h-[calc(100vh-12rem)]">
                   {user ? <Chatbot /> : <AuthRequired />}
                </div>
              )}

              {activeTab === 'media' && (
                <div className="h-[calc(100vh-12rem)]">
                   {user ? <MediaGen /> : <AuthRequired />}
                </div>
              )}

              {activeTab === 'audio' && (
                <div className="h-[calc(100vh-12rem)]">
                   {user ? <AudioTools /> : <AuthRequired />}
                </div>
              )}

              {activeTab === 'forge' && (
                <div className="h-[calc(100vh-12rem)]">
                   {user ? <AssetForge /> : <AuthRequired />}
                </div>
              )}

              {activeTab === 'armory' && (
                <div className="h-[calc(100vh-12rem)]">
                   {user ? <Armory /> : <AuthRequired />}
                </div>
              )}

              {activeTab === 'journal' && (
                <div className="h-auto">
                   {user ? <AnimusJournal /> : <AuthRequired />}
                </div>
              )}

              {activeTab === 'net' && (
                <div className="h-[calc(100vh-12rem)]">
                   {user ? <NetWatch /> : <AuthRequired />}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <footer className="mt-12 mb-8 text-center text-slate-600 text-[10px] font-mono tracking-widest uppercase">
        Architect & Loreweaver Build System // Protocol 2026 // Aetherium Nexus v1.0.1
      </footer>
    </div>
  );
};

const MetricBox = ({ title, value, trend, color }: { title: string, value: string, trend: 'up' | 'down' | 'stable', color: 'amber' | 'cyan' | 'slate' | 'emerald' }) => {
  const colors = {
    amber: 'text-amber-500 border-amber-500/20 bg-amber-500/5',
    cyan: 'text-cyan-400 border-cyan-400/20 bg-cyan-400/5',
    slate: 'text-slate-400 border-slate-700 bg-slate-900/50',
    emerald: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5'
  };

  return (
    <div className={`p-5 rounded-2xl border ${colors[color]} backdrop-blur-sm`}>
      <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">{title}</p>
      <div className="flex items-baseline justify-between">
        <h4 className="text-2xl font-black font-mono">{value}</h4>
        <div className="text-[10px] font-mono opacity-80">
          {trend === 'up' && '▲'}
          {trend === 'down' && '▼'}
          {trend === 'stable' && '—'}
        </div>
      </div>
    </div>
  );
};

const AuthRequired = () => (
  <div className="flex flex-col items-center justify-center h-full bg-slate-900/20 border border-slate-800 rounded-3xl p-12 text-center">
    <Shield className="w-16 h-16 text-amber-500 mb-6 animate-pulse" />
    <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">Neural Link Required</h3>
    <p className="text-slate-500 max-w-sm mb-8 font-light">
      Access to this node requires active authentication via the Aetherium Nexus neural lattice.
    </p>
    <AuthButton />
  </div>
);

export default App;
