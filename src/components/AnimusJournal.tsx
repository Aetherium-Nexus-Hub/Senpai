import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Trash2, Cpu, Database, Network, Clock, ShieldAlert,
  Save, RefreshCw, Layers, CheckCircle, Flame, Star, Zap,
  Compass, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, addDoc, onSnapshot, query, where, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

type CodexCategory = 'system_sync' | 'neural_memory' | 'aether_resonance' | 'chronos_drift' | 'isu_fragment';

interface MemoryLog {
  id: string;
  uid: string;
  text: string;
  category: CodexCategory;
  coherence: number;
  createdAt: string;
}

interface Material {
  id: string;
  notation: string;
  name: string;
  isFilled: boolean;
  status: 'stable' | 'active' | 'overclocked' | 'inert';
  color: string;
  power: number;
}

const CATEGORY_STYLES: Record<CodexCategory, { label: string, color: string, badge: string }> = {
  system_sync: { label: 'SYSTEM_SYNC', color: '#00f2ff', badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' },
  neural_memory: { label: 'NEURAL_MEMORY', color: '#9d4edd', badge: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
  aether_resonance: { label: 'AETHER_RESONANCE', color: '#f72585', badge: 'bg-pink-500/10 text-pink-400 border-pink-500/30' },
  chronos_drift: { label: 'CHRONOS_DRIFT', color: '#ffcc00', badge: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' },
  isu_fragment: { label: 'ISU_FRAGMENT', color: '#4cc9f0', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/30' }
};

const INITIAL_MATERIALS: Material[] = [
  { id: '1', notation: 'Au', name: 'Aether-Gold', isFilled: true, status: 'stable', color: '#ffcc00', power: 85 },
  { id: '2', notation: '+', name: 'Open Lattice Slot', isFilled: false, status: 'inert', color: 'rgba(0, 242, 255, 0.1)', power: 0 },
  { id: '3', notation: '+', name: 'Open Lattice Slot', isFilled: false, status: 'inert', color: 'rgba(0, 242, 255, 0.1)', power: 0 },
  { id: '4', notation: '+', name: 'Open Lattice Slot', isFilled: false, status: 'inert', color: 'rgba(0, 242, 255, 0.1)', power: 0 },
  { id: '5', notation: 'Is', name: 'Isu Artifact', isFilled: true, status: 'active', color: '#00f2ff', power: 99 },
  { id: '6', notation: '+', name: 'Open Lattice Slot', isFilled: false, status: 'inert', color: 'rgba(0, 242, 255, 0.1)', power: 0 }
];

export default function AnimusJournal() {
  const [memories, setMemories] = useState<MemoryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeText, setActiveText] = useState('');
  const [activeCategory, setActiveCategory] = useState<CodexCategory>('system_sync');
  const [coherence, setCoherence] = useState(1.622);
  const [isCommiting, setIsCommiting] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [countdownStr, setCountdownStr] = useState('--D : --H : --M');
  const [clockStr, setClockStr] = useState('-- : -- : --');

  // Materials Local State
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS);
  const [selectedMaterialSlot, setSelectedMaterialSlot] = useState<number | null>(null);

  // New Material form inputs
  const [newNotation, setNewNotation] = useState('');
  const [newName, setNewName] = useState('');
  const [newStatus, setNewStatus] = useState<'stable' | 'active' | 'overclocked'>('stable');
  const [newColor, setNewColor] = useState('#ffcc00');
  const [newPower, setNewPower] = useState(75);

  // 1. Live Countdown and Clock Updates
  useEffect(() => {
    const updateTimeAndCountdown = () => {
      // Countdown to May 14, 2027 (ensures future date for valid computation)
      const targetDate = new Date("May 14, 2027 00:00:00").getTime(); 
      const now = new Date().getTime(); 
      const distance = targetDate - now; 
      
      if (distance < 0) {
        setCountdownStr("00D : 00H : 00M");
      } else {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24)); 
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)); 
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)); 
        setCountdownStr(`${days.toString().padStart(2, '0')}D : ${hours.toString().padStart(2, '0')}H : ${minutes.toString().padStart(2, '0')}M`);
      }

      // Live Clock
      const clockNow = new Date();
      setClockStr(
        clockNow.getHours().toString().padStart(2, '0') + " : " + 
        clockNow.getMinutes().toString().padStart(2, '0') + " : " + 
        clockNow.getSeconds().toString().padStart(2, '0')
      );
    };

    updateTimeAndCountdown();
    const interval = setInterval(updateTimeAndCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // 2. Fetch Memories from Firestore for Logged-In User
  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'memories'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs: MemoryLog[] = [];
      snapshot.forEach((docSnap) => {
        logs.push({ id: docSnap.id, ...docSnap.data() } as MemoryLog);
      });
      setMemories(logs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'memories');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 3. Glitch Effect Trigger
  useEffect(() => {
    const glitchInterval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 250);
    }, 6000);
    return () => clearInterval(glitchInterval);
  }, []);

  // 4. Save Memory to Firestore
  const commitMemoryLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeText.trim()) return;
    if (!auth.currentUser) return;

    setIsCommiting(true);
    const path = 'memories';
    try {
      await addDoc(collection(db, path), {
        uid: auth.currentUser.uid,
        text: activeText,
        category: activeCategory,
        coherence: coherence,
        createdAt: new Date().toISOString()
      });
      setActiveText('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsCommiting(false);
    }
  };

  // 5. Delete Memory from Firestore
  const deleteMemoryLog = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('SCRUB_PROTOCOL: Purge this neural imprint from historical Codex database?')) return;

    const path = `memories/${id}`;
    try {
      await deleteDoc(doc(db, 'memories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // 6. Manage Lattice Materials
  const handleSlotClick = (index: number) => {
    setSelectedMaterialSlot(index);
    const existingMat = materials[index];
    if (existingMat && existingMat.isFilled) {
      setNewNotation(existingMat.notation);
      setNewName(existingMat.name);
      setNewStatus(existingMat.status as any);
      setNewColor(existingMat.color);
      setNewPower(existingMat.power);
    } else {
      setNewNotation('');
      setNewName('');
      setNewStatus('stable');
      setNewColor('#00f2ff');
      setNewPower(50);
    }
  };

  const saveMaterial = () => {
    if (selectedMaterialSlot === null) return;
    if (!newNotation.trim() || !newName.trim()) {
      alert('SYNTAX_ERROR: Name and notation are required.');
      return;
    }

    const updated = [...materials];
    updated[selectedMaterialSlot] = {
      id: String(selectedMaterialSlot + 1),
      notation: newNotation.substring(0, 2),
      name: newName,
      isFilled: true,
      status: newStatus,
      color: newColor,
      power: newPower
    };
    setMaterials(updated);
    setSelectedMaterialSlot(null);
  };

  const flushSlot = () => {
    if (selectedMaterialSlot === null) return;
    const updated = [...materials];
    updated[selectedMaterialSlot] = {
      id: String(selectedMaterialSlot + 1),
      notation: '+',
      name: 'Open Lattice Slot',
      isFilled: false,
      status: 'inert',
      color: 'rgba(0, 242, 255, 0.1)',
      power: 0
    };
    setMaterials(updated);
    setSelectedMaterialSlot(null);
  };

  // Coherence Rating Feedbacks
  const getCoherenceMessage = () => {
    if (coherence < 1.0) {
      return { msg: 'CRITICAL_STATE: Neural drift detected. Please realign lattice!', color: 'text-red-500 animate-pulse' };
    }
    if (Math.abs(coherence - 1.618) < 0.015 || Math.abs(coherence - 1.622) < 0.015) {
      return { msg: 'PERFECT_HARMONIC: Phi alignment stabilized.', color: 'text-yellow-400 font-bold' };
    }
    return { msg: `SYNCING: Coherence indexed at ${coherence.toFixed(3)} [PHI]`, color: 'text-cyan-400' };
  };

  const syncMessage = getCoherenceMessage();

  return (
    <div className="flex flex-col h-full bg-[#070b10] border border-cyan-500/10 rounded-3xl overflow-hidden relative p-6">
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-950/5 to-black/80 pointer-events-none" />
      <div className="scanline" />

      {/* Embedded Codex Header Frame matching original HTML */}
      <header className="relative flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-cyan-900/50 pb-4 z-10">
        <div>
          <h1 className={`font-display text-4xl font-extrabold tracking-widest text-[#00f2ff] uppercase transition-all duration-300 ${glitchActive ? 'glitch-text text-red-500' : ''}`} data-text="Aetherium Nexus">
            AETHERIUM NEXUS
          </h1>
          <p className="text-cyan-600/80 font-semibold text-xs tracking-[0.22em] mt-1 font-mono">
            CODEX_NOTEBOOK_INTEGRATED // V1.2
          </p>
          <div className="flex items-center space-x-6 mt-3 text-[11px] font-mono tracking-widest uppercase text-slate-400">
            <span>Observer ID: <span className="text-cyan-400 font-black">ObservX</span></span>
            <span>Coherence: <span className="text-yellow-400 font-black">{coherence.toFixed(3)} [PHI]</span></span>
          </div>
        </div>
        
        <div className="mt-4 md:mt-0 text-right flex flex-col items-start md:items-end font-mono">
          <div className="text-[10px] text-cyan-600 font-bold uppercase tracking-widest mb-1">Nexus Convergence In</div>
          <div className="font-display text-2xl font-black text-yellow-500 tracking-tight drop-shadow-[0_0_10px_rgba(234,179,8,0.2)]">
            {countdownStr}
          </div>
          <div className="text-xs text-slate-500 font-semibold mt-1 tracking-wider">{clockStr}</div>
        </div>
        
        {/* Dynamic sliding Coherence Bar Progress */}
        <div className="absolute bottom-0 left-0 w-full transform translate-y-[1px]">
          <div className="coherence-bar transition-all duration-500" style={{ width: `${Math.min(100, (coherence / 3) * 100)}%` }} />
        </div>
      </header>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 flex-grow overflow-hidden">
        
        {/* Left Side: Manifest & Controls */}
        <aside className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-2">
          
          {/* Diagnostics Panel */}
          <div className="border border-cyan-500/10 bg-[#091016]/90 p-5 rounded-2xl relative overflow-hidden">
            <h3 className="font-display text-[11px] font-black uppercase tracking-widest text-cyan-400 mb-4 border-b border-cyan-500/10 pb-2 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400 animate-spin" /> SYSTEM_SYNC
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400 uppercase">Neural Link</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> STABLE
                </span>
              </div>
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400 uppercase">Data Stream</span>
                <span className="text-yellow-400 flex items-center gap-1">
                  SECURED_LATTICE
                </span>
              </div>

              {/* Slider tuner */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>COHERENCE_TUNER</span>
                  <span className="text-yellow-500">{coherence.toFixed(3)} [PHI]</span>
                </div>
                <input 
                  type="range" 
                  min="0.4" 
                  max="3.0" 
                  step="0.001" 
                  value={coherence} 
                  onChange={(e) => setCoherence(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-900 cursor-pointer h-1.5 rounded-lg"
                />
              </div>

              {/* Status banner */}
              <div className={`p-2.5 rounded border border-cyan-500/5 bg-[#0a0f14] ${syncMessage.color} text-[10px] font-mono tracking-wider lowercase border-l-2 border-l-cyan-400`}>
                &gt; {syncMessage.msg}
              </div>
            </div>
          </div>

          {/* Material Manifest [M1] Grid */}
          <div className="border border-yellow-500/20 bg-[#0c1214]/90 p-5 rounded-2xl flex-grow flex flex-col relative overflow-hidden">
            <h3 className="font-display text-[11px] font-black uppercase tracking-widest text-[#ffcc00] mb-4 border-b border-yellow-500/10 pb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#ffcc00]" /> MATERIAL MANIFEST [M1]
            </h3>

            {/* Hexagonal Slots with clip-path */}
            <div className="grid grid-cols-3 gap-y-4 gap-x-2 place-items-center my-4">
              {materials.map((mat, i) => (
                <div 
                  key={mat.id}
                  onClick={() => handleSlotClick(i)}
                  className={`hexagon material-slot relative flex flex-col items-center justify-center w-[75px] h-[85px] cursor-pointer transition-all duration-300 ${
                    mat.isFilled ? 'filled' : ''
                  } ${selectedMaterialSlot === i ? 'scale-110 shadow-[0_0_20px_rgba(0,242,255,0.4)] border-amber-500' : ''}`}
                  style={{ 
                    clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
                    backgroundColor: mat.isFilled ? `${mat.color}15` : 'rgba(0,0,0,0.5)',
                    border: `1px solid ${selectedMaterialSlot === i ? '#ffcc00' : mat.color}`
                  }}
                >
                  <span 
                    className="font-display text-base font-black tracking-tight"
                    style={{ color: mat.isFilled ? mat.color : '#475569' }}
                  >
                    {mat.notation}
                  </span>
                  <span className="text-[7.5px] font-mono tracking-tighter uppercase font-semibold text-slate-500 mt-0.5 truncate max-w-[65px]">
                    {mat.isFilled ? mat.name.split(' ')[0] : 'EMPTY'}
                  </span>
                </div>
              ))}
            </div>

            {/* Material Action / Drawer (Inline inside slot panel) */}
            <AnimatePresence mode="wait">
              {selectedMaterialSlot !== null ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-4 p-4 rounded-xl border border-cyan-500/20 bg-black/90 space-y-3 font-mono text-xs z-10"
                >
                  <div className="flex justify-between items-center border-b border-cyan-500/20 pb-2">
                    <span className="text-[10px] font-bold text-[#ffcc00] tracking-wider uppercase">LATTICE_INTEGRATION_SLOT_0{selectedMaterialSlot + 1}</span>
                    <button onClick={() => setSelectedMaterialSlot(null)} className="text-slate-500 hover:text-white">[X]</button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase block mb-1">Notation (e.g., Au, Is)</label>
                      <input 
                        type="text" 
                        maxLength={2}
                        value={newNotation}
                        onChange={(e) => setNewNotation(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-cyan-400 p-1 rounded font-mono text-center text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase block mb-1">Material Name</label>
                      <input 
                        type="text" 
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 p-1 px-2 rounded font-mono text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase block mb-1">Status Phase</label>
                      <select 
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 text-xs text-orange-400 p-1 rounded outline-none"
                      >
                        <option value="stable">STABLE</option>
                        <option value="active">ACTIVE</option>
                        <option value="overclocked">OVERCLOCKED</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase block mb-1">Color Palette</label>
                      <input 
                        type="color" 
                        value={newColor}
                        onChange={(e) => setNewColor(e.target.value)}
                        className="w-full h-7 bg-transparent border-0 cursor-pointer outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[9px] text-slate-500 mb-1">
                      <span>POWER STABILITY</span>
                      <span className="text-cyan-400">{newPower}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="100" 
                      value={newPower} 
                      onChange={(e) => setNewPower(parseInt(e.target.value))}
                      className="w-full accent-yellow-400 bg-slate-900 cursor-pointer h-1"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button 
                      onClick={saveMaterial}
                      className="flex-1 py-1.5 bg-[#ffcc00] hover:bg-yellow-400 text-black font-black uppercase tracking-wider text-[10px] rounded transition-all"
                    >
                      INJECT_MATERIAL
                    </button>
                    {materials[selectedMaterialSlot]?.isFilled && (
                      <button 
                        onClick={flushSlot}
                        className="py-1.5 px-3 bg-red-950/40 hover:bg-red-500 text-red-400 hover:text-white font-black uppercase text-[10px] borer border-red-500/20 rounded transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> FLUSH
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <div className="text-center p-4 rounded-xl border border-dashed border-slate-800 text-[10px] font-mono text-slate-500 flex flex-col items-center gap-1.5">
                  <Flame className="w-5 h-5 text-slate-700 animate-pulse animate-duration-1000" />
                  <span>TAP_A_HEXAGON_SLOT_TO_ENGAGE_LATTICE</span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </aside>

        {/* Center/Right Panel: Codex Notebook & Historical Log Archive */}
        <section className="lg:col-span-8 flex flex-col gap-6 overflow-hidden">
          
          {/* Active Memory Log Form */}
          <div className="border border-cyan-500/10 bg-[#080d12]/95 p-6 rounded-2xl flex flex-col relative overflow-hidden flex-grow md:max-h-[55%]">
            <div className="absolute top-0 right-4 px-3 py-1 bg-cyan-900/40 text-[9px] text-cyan-400 uppercase tracking-widest rounded-b-md z-10 font-mono font-bold">
              Active Memory Log
            </div>

            <form onSubmit={commitMemoryLog} className="flex flex-col h-full space-y-4 pt-1">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between font-mono text-xs">
                
                {/* Category selectors */}
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(CATEGORY_STYLES) as CodexCategory[]).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all ${
                        activeCategory === cat 
                        ? 'bg-cyan-500 text-black border-cyan-500 font-extrabold shadow-[0_0_10px_rgba(6,182,212,0.2)]' 
                        : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:border-slate-700'
                      }`}
                    >
                      {CATEGORY_STYLES[cat].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Area */}
              <div className="flex-grow min-h-[140px] relative">
                <textarea 
                  value={activeText}
                  onChange={(e) => setActiveText(e.target.value)}
                  className="notebook-textarea w-full h-full text-slate-200 outline-none text-sm placeholder-slate-600 bg-black/60 border border-cyan-500/10 rounded-xl"
                  placeholder="Enter codex observations here... 
> Memory stream stable. 
> Awaiting input from Observer ObservX..."
                />
              </div>

              {/* Submit panel */}
              <div className="flex justify-between items-center bg-black/40 p-2.5 rounded-xl border border-slate-800/80">
                <div className="text-[10px] text-cyan-600 font-mono uppercase tracking-widest font-black flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  Aetherium_DB_Write_Ready
                </div>
                
                <button
                  type="submit"
                  disabled={isCommiting || !activeText.trim()}
                  className="px-6 py-2 border bg-cyan-500 hover:bg-[#00f2ff] text-black font-extrabold text-xs uppercase tracking-widest rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isCommiting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  COMMIT_MEMORY_LOG
                </button>
              </div>
            </form>
          </div>

          {/* Historical Neural Logs Grid */}
          <div className="border border-slate-800 bg-[#060a0f]/90 p-5 rounded-2xl flex-grow overflow-hidden flex flex-col">
            <h3 className="font-display text-[11px] font-black uppercase tracking-widest text-[#00f2ff]/60 mb-3 pb-2 border-b border-slate-800/80 flex items-center justify-between">
              <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> Neural Memory Archive</span>
              <span className="font-mono text-[9px] text-slate-500 uppercase">{memories.length} entries stored</span>
            </h3>

            <div className="flex-grow overflow-y-auto space-y-3 pr-2 scrollbar-thin">
              {loading ? (
                <div className="text-center py-6 text-xs font-mono text-slate-500 animate-pulse">
                  &gt; BUFFERING_HISTORIAL_LOGS...
                </div>
              ) : memories.length === 0 ? (
                <div className="text-center py-8 text-xs font-mono text-slate-500 italic">
                  &gt; NO_NEURAL_LOGS_FOUND_IN_ARCHIVE
                </div>
              ) : (
                <AnimatePresence>
                  {memories.map((log) => {
                    const style = CATEGORY_STYLES[log.category] || CATEGORY_STYLES.system_sync;
                    return (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="p-4 bg-slate-900/40 border border-slate-800/60 rounded-xl hover:border-cyan-500/20 transition-all flex flex-col gap-2.5 relative group"
                      >
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className={`px-2.5 py-0.5 rounded border ${style.badge} font-bold text-[9px]`}>
                            {style.label}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
                            <span className="text-yellow-500/80">{log.coherence.toFixed(2)} PHI</span>
                            <button
                              onClick={(e) => deleteMemoryLog(log.id, e)}
                              className="text-slate-600 hover:text-red-400 p-1 rounded transition-all opacity-0 group-hover:opacity-100"
                              title="Delete Neural Log"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-slate-300 font-mono text-xs whitespace-pre-wrap leading-relaxed border-l-2 border-slate-800 pl-3">
                          {log.text}
                        </p>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>

        </section>

      </div>

      <footer className="mt-6 pt-4 border-t border-cyan-900/30 flex justify-between items-center text-[10px] uppercase tracking-widest text-slate-500 font-mono">
        <div>STATUS: RECORDING</div>
        <div className="text-yellow-500 font-bold">PHI PROTOCOL ACTIVE</div>
        <div>ABSTERGO_NET // SECURE</div>
      </footer>
    </div>
  );
}
