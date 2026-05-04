import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Hammer, 
  Map, 
  Sword, 
  Shirt, 
  Wrench, 
  Save, 
  Box, 
  Palette, 
  Hash, 
  Tag, 
  Layers,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

type AssetCategory = 'map' | 'weapon' | 'clothing' | 'utility';

interface AssetBlueprint {
  name: string;
  category: AssetCategory;
  purpose: string;
  color: string;
  properties: {
    scale: number;
    complexity: number;
    power: number;
    weight: number;
  };
  moulding: {
    points: { x: number; y: number }[];
  };
}

export default function AssetForge() {
  const [activeCategory, setActiveCategory] = useState<AssetCategory>('weapon');
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [color, setColor] = useState('#00F0FF');
  const [properties, setProperties] = useState({
    scale: 50,
    complexity: 50,
    power: 50,
    weight: 50
  });
  const [isSaving, setIsSaving] = useState(false);
  const [blueprintLog, setBlueprintLog] = useState<string[]>(['SENSEI_FORGE_OS_v2.0.1_INITIALIZED', 'AWAITING_BLUEPRINT_INPUT...']);

  const addLog = (msg: string) => {
    setBlueprintLog(prev => [...prev, msg].slice(-5));
  };

  const handleSave = async () => {
    if (!auth.currentUser) return;
    if (!name || !purpose) {
      addLog('ERROR: BLUEPRINT_IDENTITY_REQUIRED');
      return;
    }

    setIsSaving(true);
    addLog('INFO: COMMITTING_TO_NEURAL_NETWORK...');

    try {
      await addDoc(collection(db, 'assets'), {
        uid: auth.currentUser.uid,
        name,
        category: activeCategory,
        purpose,
        color,
        properties,
        createdAt: new Date().toISOString()
      });
      addLog('SUCCESS: ASSET_LOCKED_IN_DATAFORTRESS');
      setName('');
      setPurpose('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'assets');
      addLog('ERROR: FORGE_FAILED. TRACE_DETECTED.');
    } finally {
      setIsSaving(false);
    }
  };

  const CATEGORIES: { id: AssetCategory; icon: any; label: string; description: string }[] = [
    { id: 'map', icon: Map, label: 'World Map', description: 'Design sectors, terrain, and district layouts.' },
    { id: 'weapon', icon: Sword, label: 'Weaponry', description: 'Forge blades, firearms, or neural disruptors.' },
    { id: 'clothing', icon: Shirt, label: 'Apparel', description: 'Craft tech-enabled gear and protective suits.' },
    { id: 'utility', icon: Wrench, label: 'Utilities', description: 'Build tools, gadgets, and cybernetic parts.' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] cp-border bg-cp-darker/80 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-cp-cyan/30 flex items-center justify-between bg-cp-cyan/5">
        <div className="flex items-center gap-4">
          <Hammer className="w-8 h-8 text-cp-yellow" />
          <div>
            <h2 className="text-2xl font-display font-black uppercase tracking-wider text-white italic">
              Asset Forge // Neural CAD
            </h2>
            <p className="text-cp-cyan font-mono text-xs tracking-widest opacity-70">
              CREATE BLUEPRINTS FOR OPEN WORLD INTEGRATION
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {blueprintLog.map((log, i) => (
            <div key={i} className="text-[8px] font-mono text-gray-500 bg-black px-2 py-1 border border-white/5 uppercase">
              {log}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-grow overflow-hidden">
        {/* Left Sidebar - Category & Basic Identity */}
        <div className="w-80 border-r border-cp-cyan/20 p-6 flex flex-col gap-6 bg-black/20 overflow-y-auto">
          <section>
            <h3 className="text-xs font-bold text-cp-cyan uppercase tracking-widest mb-4 flex items-center gap-2">
              <Layers className="w-3 h-3" /> Select Category
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`p-3 text-left border transition-all flex items-center gap-3 ${
                    activeCategory === cat.id 
                    ? 'bg-cp-yellow text-black border-cp-yellow' 
                    : 'bg-black/40 text-cp-cyan border-cp-cyan/30 hover:border-cp-cyan/60'
                  }`}
                >
                  <cat.icon className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <div className="font-bold uppercase text-xs tracking-tighter">{cat.label}</div>
                    <div className={`text-[9px] leading-tight opacity-70 ${activeCategory === cat.id ? 'text-black' : 'text-gray-400'}`}>
                      {cat.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-cp-cyan uppercase tracking-widest flex items-center gap-2">
              <Tag className="w-3 h-3" /> Identity
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-500 uppercase font-bold mb-1 ml-1">Asset Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="EX: MANTIS_PRO_V3"
                  className="w-full bg-black/60 border border-cp-cyan/30 p-2 text-cp-cyan font-mono text-sm focus:border-cp-yellow outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 uppercase font-bold mb-1 ml-1">Purpose / Bio</label>
                <textarea 
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Describe its tactical role..."
                  rows={3}
                  className="w-full bg-black/60 border border-cp-cyan/30 p-2 text-cp-cyan font-mono text-xs focus:border-cp-yellow outline-none transition-colors resize-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Center - Visual Moulding Area */}
        <div className="flex-grow p-8 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] relative overflow-hidden flex flex-col">
          <div className="absolute inset-0 bg-gradient-to-br from-cp-cyan/5 via-transparent to-cp-yellow/5 pointer-events-none" />
          
          <div className="flex items-center justify-between mb-6 z-10">
            <div className="flex items-center gap-4 text-white">
              <Box className="w-6 h-6 text-cp-cyan" />
              <h3 className="text-lg font-display font-bold uppercase tracking-widest leading-none">Moulding & Visualization</h3>
            </div>
            <div className="flex items-center gap-2 py-1 px-3 bg-black/60 border border-cp-cyan/30 rounded-full font-mono text-[10px] text-cp-cyan">
              <Sparkles className="w-3 h-3 animate-pulse" /> RENDER_MODE: WIREFRAME_BLUEPRINT
            </div>
          </div>

          {/* Asset Visual Placeholder */}
          <div className="flex-grow cp-border bg-black/60 relative flex items-center justify-center p-12 group">
             {/* Grid lines */}
             <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#00f0ff 1px, transparent 1px), linear-gradient(90deg, #00f0ff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
             
             <motion.div 
               key={activeCategory}
               initial={{ opacity: 0, scale: 0.8 }}
               animate={{ opacity: 1, scale: 1 }}
               className="relative"
             >
                {/* Visual Representation based on properties */}
                <svg width="300" height="300" viewBox="0 0 100 100" className="drop-shadow-[0_0_15px_var(--cp-color)]" style={{ '--cp-color': color } as any}>
                  <defs>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  
                  {activeCategory === 'weapon' && (
                    <motion.path 
                      d={`M20,50 L40,${50 - (properties.scale/4)} L80,50 L40,${50 + (properties.scale/4)} Z`} 
                      fill="none" 
                      stroke={color} 
                      strokeWidth={properties.complexity / 20}
                      animate={{ scale: 0.8 + (properties.scale / 500) }}
                      filter="url(#glow)"
                    />
                  )}
                  {activeCategory === 'map' && (
                    <motion.rect 
                      x="20" y="20" width="60" height="60" 
                      fill="none" 
                      stroke={color} 
                      strokeWidth="2"
                      animate={{ rotate: properties.complexity * 3.6 }}
                      filter="url(#glow)"
                    />
                  )}
                  {activeCategory === 'clothing' && (
                    <motion.path 
                      d="M30,20 L70,20 L80,50 L70,80 L30,80 L20,50 Z" 
                      fill="none" 
                      stroke={color} 
                      strokeWidth="3"
                      animate={{ rx: properties.weight }}
                      filter="url(#glow)"
                    />
                  )}
                  {activeCategory === 'utility' && (
                    <motion.circle 
                      cx="50" cy="50" r="30" 
                      fill="none" 
                      stroke={color} 
                      strokeWidth={properties.power / 10}
                      animate={{ r: 20 + (properties.scale / 5) }}
                      filter="url(#glow)"
                    />
                  )}
                </svg>

                {/* Geometric accents */}
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40">
                  <div className="absolute -top-10 -left-10 text-[10px] text-cp-cyan font-mono">X: {properties.scale}.000</div>
                  <div className="absolute -bottom-10 -right-10 text-[10px] text-cp-cyan font-mono">PWR: {properties.power}MW</div>
                </div>
             </motion.div>

             <div className="absolute bottom-4 right-4 flex gap-2">
                <div className="px-2 py-1 bg-cp-cyan/20 border border-cp-cyan/40 text-cp-cyan text-[10px] font-mono">VERTICES: {Math.floor(properties.complexity * 12.5)}</div>
                <div className="px-2 py-1 bg-cp-cyan/20 border border-cp-cyan/40 text-cp-cyan text-[10px] font-mono">MASS: {properties.weight}KG</div>
             </div>
          </div>
        </div>

        {/* Right Sidebar - Properties & Colouring */}
        <div className="w-80 border-l border-cp-cyan/20 p-6 flex flex-col gap-6 bg-black/20 overflow-y-auto">
          <section>
            <h3 className="text-xs font-bold text-cp-cyan uppercase tracking-widest mb-4 flex items-center gap-2">
              <Palette className="w-3 h-3" /> Colouring
            </h3>
            <div className="grid grid-cols-5 gap-2 mb-4">
              {['#00F0FF', '#FF003C', '#FFF000', '#BFFF00', '#FF00FF', '#00FF41', '#FF6600', '#FFFFFF', '#666666', '#333333'].map(c => (
                <button 
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-full aspect-square border-2 transition-all ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-gray-500" />
              <input 
                type="text" 
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="flex-grow bg-black/60 border border-cp-cyan/30 p-1 text-center font-mono text-xs text-cp-cyan uppercase"
              />
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-xs font-bold text-cp-cyan uppercase tracking-widest mb-4 flex items-center gap-2">
              <Wrench className="w-3 h-3" /> Physical Moulding
            </h3>
            
            {[
              { id: 'scale', label: 'Scale Factor', icon: Sparkles },
              { id: 'complexity', label: 'Detail Complexity', icon: Layers },
              { id: 'power', label: 'Neural Power', icon: Hash },
              { id: 'weight', label: 'Material Weight', icon: Box },
            ].map(prop => (
              <div key={prop.id}>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] text-gray-400 uppercase font-bold flex items-center gap-2">
                    <prop.icon className="w-3 h-3" /> {prop.label}
                  </label>
                  <span className="text-cp-cyan font-mono text-xs">{properties[prop.id as keyof typeof properties]}%</span>
                </div>
                <input 
                  type="range"
                  min="1"
                  max="100"
                  value={properties[prop.id as keyof typeof properties]}
                  onChange={(e) => setProperties({...properties, [prop.id]: parseInt(e.target.value)})}
                  className="w-full h-1 bg-cp-cyan/10 appearance-none cursor-pointer outline-none border-none accent-cp-cyan"
                />
              </div>
            ))}
          </section>

          <div className="mt-auto pt-6 flex flex-col gap-3">
             <button
               onClick={handleSave}
               disabled={isSaving}
               className={`cp-button w-full py-4 flex items-center justify-center gap-3 text-lg group ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
             >
               {isSaving ? (
                 <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" />
               ) : (
                 <>
                   <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
                   Lock Blueprint
                 </>
               )}
             </button>
             <div className="text-[9px] text-center text-gray-500 font-mono italic">
               * Blueprints saved are immediate for use in neural simulation.
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
