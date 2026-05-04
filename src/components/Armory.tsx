import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  Search, 
  Filter, 
  Trash2, 
  ExternalLink, 
  Map, 
  Sword, 
  Shirt, 
  Wrench,
  Clock,
  Tag,
  Box,
  Zap,
  HardDrive,
  TrendingUp
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

type AssetCategory = 'map' | 'weapon' | 'clothing' | 'utility';

interface Asset {
  id: string;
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
  createdAt: string;
}

const CATEGORY_ICONS = {
  map: Map,
  weapon: Sword,
  clothing: Shirt,
  utility: Wrench
};

export default function Armory() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<AssetCategory | 'all'>('all');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'assets'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Asset));
      setAssets(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'assets');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('PROTOCOL_DELETION: Are you sure you want to scrub this blueprint?')) return;
    try {
      await deleteDoc(doc(db, 'assets', id));
      if (selectedAsset?.id === id) setSelectedAsset(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `assets/${id}`);
    }
  };

  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         a.purpose.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || a.category === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex h-[calc(100vh-12rem)] cp-border bg-cp-darker/80 overflow-hidden">
      {/* Left List View */}
      <div className="w-1/3 border-r border-slate-800 flex flex-col bg-black/40">
        <div className="p-4 border-b border-slate-800 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="SEARCH_ARCHIVE..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/60 border border-slate-800 p-2 pl-10 text-xs font-mono text-cyan-400 focus:border-cyan-500 outline-none transition-all"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {(['all', 'map', 'weapon', 'clothing', 'utility'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all whitespace-nowrap ${
                  filter === cat ? 'bg-cyan-500 text-black border-cyan-500' : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-2">
          {loading ? (
            <div className="text-center py-10 animate-pulse text-slate-500 font-mono text-xs">QUERYING_DB...</div>
          ) : filteredAssets.length === 0 ? (
            <div className="text-center py-10 text-slate-600 font-mono text-xs italic">NO_BLUEPRINTS_FOUND</div>
          ) : (
            filteredAssets.map(asset => {
              const Icon = CATEGORY_ICONS[asset.category];
              return (
                <button
                  key={asset.id}
                  onClick={() => setSelectedAsset(asset)}
                  className={`w-full p-4 rounded-xl border text-left transition-all group relative overflow-hidden ${
                    selectedAsset?.id === asset.id 
                    ? 'bg-cyan-500/10 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                    : 'bg-slate-900/30 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-black/40 border border-slate-800">
                        <Icon className={selectedAsset?.id === asset.id ? 'text-cyan-400' : 'text-slate-500'} size={16} />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors uppercase tracking-tight">
                          {asset.name}
                        </h4>
                        <p className="text-[10px] font-mono text-slate-500 uppercase">{asset.category}</p>
                      </div>
                    </div>
                    <button 
                      onClick={(e) => handleDelete(asset.id, e)}
                      className="p-2 text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="flex gap-1">
                    <div className="h-1 flex-grow bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500/30" style={{ width: `${asset.properties.power}%` }} />
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Detail View */}
      <div className="flex-grow bg-[#050508] relative overflow-hidden flex flex-col p-10">
        <AnimatePresence mode="wait">
          {selectedAsset ? (
            <motion.div 
              key={selectedAsset.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="relative z-10 flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-cyan-500 text-black text-[9px] font-black uppercase tracking-[0.2em] rounded">
                      BLUEPRINT_SECURED
                    </span>
                    <span className="text-slate-500 font-mono text-[10px]">ID: {selectedAsset.id.slice(0, 8)}...</span>
                  </div>
                  <h2 className="text-5xl font-black text-white italic uppercase tracking-tighter mb-4">
                    {selectedAsset.name}
                  </h2>
                  <p className="text-slate-400 max-w-xl text-lg font-light italic border-l-2 border-cyan-500/30 pl-6">
                    "{selectedAsset.purpose}"
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 text-right">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Clock size={14} />
                    <span className="text-[10px] font-mono">{new Date(selectedAsset.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div 
                    className="w-12 h-12 rounded-xl border-2 shadow-lg"
                    style={{ backgroundColor: selectedAsset.color, borderColor: 'white' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 flex-grow">
                {/* Visualizer Frame */}
                <div className="relative rounded-[2rem] border border-cyan-500/20 bg-black/60 flex items-center justify-center p-10 overflow-hidden group">
                  <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#00f0ff 1px, transparent 1px), linear-gradient(90deg, #00f0ff 1px, transparent 1px)', backgroundSize: '15px 15px' }} />
                  
                  <svg width="300" height="300" viewBox="0 0 100 100" className="drop-shadow-[0_0_30px_var(--glow-color)] transition-all duration-700" style={{ '--glow-color': selectedAsset.color } as any}>
                    <defs>
                      <filter id="assetGlow">
                        <feGaussianBlur stdDeviation="1.5" result="blur"/>
                        <feMerge>
                          <feMergeNode in="blur"/>
                          <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                      </filter>
                    </defs>
                    <g filter="url(#assetGlow)">
                      {selectedAsset.category === 'weapon' && (
                        <path 
                          d={`M20,50 L40,${50 - (selectedAsset.properties.scale/4)} L80,50 L40,${50 + (selectedAsset.properties.scale/4)} Z`} 
                          fill="none" stroke={selectedAsset.color} strokeWidth={selectedAsset.properties.complexity / 15} 
                        />
                      )}
                      {selectedAsset.category === 'map' && (
                        <rect 
                          x="25" y="25" width="50" height="50" rx="4"
                          fill="none" stroke={selectedAsset.color} strokeWidth="2"
                          transform={`rotate(${selectedAsset.properties.complexity * 3.6} 50 50)`}
                        />
                      )}
                      {selectedAsset.category === 'clothing' && (
                        <path 
                          d="M30,20 L70,20 L80,50 L70,80 L30,80 L20,50 Z" 
                          fill="none" stroke={selectedAsset.color} strokeWidth="3"
                        />
                      )}
                      {selectedAsset.category === 'utility' && (
                        <circle 
                          cx="50" cy="50" r={15 + (selectedAsset.properties.scale / 4)} 
                          fill="none" stroke={selectedAsset.color} strokeWidth={selectedAsset.properties.power / 10} 
                        />
                      )}
                    </g>
                  </svg>

                  <div className="absolute bottom-6 left-6 flex gap-4 text-[9px] font-mono text-cyan-400/60 uppercase">
                    <span>POLYGONS: {Math.floor(selectedAsset.properties.complexity * 140)}</span>
                    <span>RENDER_STABLE</span>
                  </div>
                </div>

                {/* Specs */}
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Scale Factor', value: selectedAsset.properties.scale, icon: Tag },
                      { label: 'Detail Depth', value: selectedAsset.properties.complexity, icon: Box },
                      { label: 'Neural Power', value: selectedAsset.properties.power, icon: Zap },
                      { label: 'Material Mass', value: selectedAsset.properties.weight, icon: HardDrive },
                    ].map(spec => (
                      <div key={spec.label} className="p-4 rounded-2xl bg-white/5 border border-slate-800">
                        <div className="flex items-center gap-2 mb-2 text-slate-500 uppercase text-[9px] font-bold tracking-widest">
                          <spec.icon size={12} /> {spec.label}
                        </div>
                        <div className="text-2xl font-black text-white font-mono">{spec.value}%</div>
                        <div className="w-full h-1 bg-slate-800 rounded-full mt-3">
                          <div 
                            className="h-full bg-cyan-500" 
                            style={{ width: `${spec.value}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-6 rounded-3xl border border-amber-500/20 bg-amber-500/5 relative overflow-hidden group">
                    <div className="absolute -top-4 -right-4 w-20 h-20 bg-amber-500/10 blur-3xl rounded-full" />
                    <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <TrendingUp size={14} /> Deployment Insight
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-light italic">
                      This {selectedAsset.category} blueprint is optimized for Aetherium Nexus v1.0. 
                      Neural stability indexed at {((selectedAsset.properties.power + selectedAsset.properties.complexity)/2).toFixed(1)}%. 
                      Ready for world-injection protocol.
                    </p>
                  </div>

                  <button className="w-full cp-button py-4 flex items-center justify-center gap-3">
                    <ExternalLink size={18} />
                    Deploy to Neural Session
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="relative mb-8">
                <Package className="w-24 h-24 text-slate-800" />
                <div className="absolute inset-0 bg-cyan-500/5 blur-3xl rounded-full" />
              </div>
              <h3 className="text-2xl font-black text-slate-700 uppercase tracking-tighter">Archive Selection Required</h3>
              <p className="text-slate-600 max-w-sm mt-2 text-sm font-light">
                Secure link established with the asset archive. Select a blueprint to view technical specifications.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
