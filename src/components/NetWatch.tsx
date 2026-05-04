import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Terminal, Shield, Cpu, Zap, Lock, Unlock, AlertTriangle } from 'lucide-react';

interface Node {
  id: number;
  type: 'data' | 'ice' | 'bridge' | 'core';
  status: 'locked' | 'breached' | 'failed';
  value: string;
}

export default function NetWatch() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [sequence, setSequence] = useState<string[]>([]);
  const [targetSequence, setTargetSequence] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGameActive, setIsGameActive] = useState(false);
  const [logs, setLogs] = useState<string[]>(['SENSEI_NET_WATCH_v1.0.4', 'SCANNING FOR NEARBY ACCESS POINTS...']);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const HEX_VALUES = ['1C', 'E9', '55', 'BD', '7A', 'FF'];

  const initGame = () => {
    const newNodes: Node[] = Array.from({ length: 16 }, (_, i) => ({
      id: i,
      type: Math.random() > 0.8 ? 'ice' : 'data',
      status: 'locked',
      value: HEX_VALUES[Math.floor(Math.random() * HEX_VALUES.length)]
    }));
    
    // Set a core node
    newNodes[Math.floor(Math.random() * 16)].type = 'core';
    
    setNodes(newNodes);
    setTargetSequence(Array.from({ length: 3 }, () => HEX_VALUES[Math.floor(Math.random() * HEX_VALUES.length)]));
    setSequence([]);
    setTimeLeft(30);
    setIsGameActive(true);
    setLogs(prev => [...prev, 'HOSTILE SUB-NETWORK DETECTED. INITIALIZING DAEMON...']);
  };

  useEffect(() => {
    if (isGameActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && isGameActive) {
      setIsGameActive(false);
      setLogs(prev => [...prev, 'ERROR: BREACH FAILED. TRACE DETECTED.']);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isGameActive, timeLeft]);

  const handleNodeClick = (node: Node) => {
    if (!isGameActive || node.status !== 'locked') return;

    const newNodes = [...nodes];
    const index = newNodes.findIndex(n => n.id === node.id);
    
    if (node.type === 'ice') {
      newNodes[index].status = 'failed';
      setLogs(prev => [...prev, `ICE TRIGGERED AT ${node.value}. SESSION COMPROMISED.`]);
      setIsGameActive(false);
    } else {
      newNodes[index].status = 'breached';
      const newSeq = [...sequence, node.value];
      setSequence(newSeq);
      setLogs(prev => [...prev, `BUFFER_WRITE: ${node.value}`]);

      // Check win condition
      if (newSeq.join('').includes(targetSequence.join(''))) {
        setLogs(prev => [...prev, 'ACCESS GRANTED. DATA STREAM OPENED.']);
        setIsGameActive(false);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }
    setNodes(newNodes);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] cp-border bg-cp-darker/80 p-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-display font-bold uppercase tracking-wider text-cp-red flex items-center gap-3">
          <Terminal className="w-6 h-6" /> NetWatch // Breach Protocol
        </h2>
        <div className="flex gap-4 font-mono text-sm">
          <div className="flex items-center gap-2 text-cp-cyan">
             <Shield className="w-4 h-4" /> TRACE: 0.00%
          </div>
          <div className={`flex items-center gap-2 ${timeLeft < 10 ? 'text-cp-red animate-pulse' : 'text-cp-yellow'}`}>
             <Lock className="w-4 h-4" /> TIME: {timeLeft}s
          </div>
        </div>
      </div>

      {!isGameActive && sequence.length === 0 ? (
        <div className="flex-grow flex items-center justify-center">
          <button 
            onClick={initGame}
            className="cp-button px-10 py-5 text-xl bg-cp-red hover:bg-cp-cyan hover:text-black transition-all"
          >
            Initialize Breach
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 flex-grow">
          {/* Matrix Grid */}
          <div className="md:col-span-7">
            <div className="grid grid-cols-4 gap-4">
              {nodes.map((node) => (
                <motion.button
                  key={node.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleNodeClick(node)}
                  className={`aspect-square flex items-center justify-center font-display font-bold text-lg border transition-all ${
                    node.status === 'breached' ? 'bg-cp-cyan text-black border-cp-cyan shadow-[0_0_15px_rgba(0,240,255,0.5)]' :
                    node.status === 'failed' ? 'bg-cp-red text-white border-cp-red shadow-[0_0_15px_rgba(255,0,60,0.5)]' :
                    'bg-black/50 text-cp-cyan border-cp-cyan/30 hover:border-cp-cyan'
                  }`}
                >
                  {node.id % 4 === 0 && node.status === 'locked' ? <Cpu className="w-4 h-4 absolute top-1 left-1 opacity-20" /> : null}
                  {node.value}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Buffer & Sequence Sidebar */}
          <div className="md:col-span-5 flex flex-col gap-6">
            <div className="cp-border p-4 bg-black/40">
              <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 tracking-widest flex items-center gap-2">
                <Unlock className="w-3 h-3" /> Target Sequence
              </h3>
              <div className="flex gap-2">
                {targetSequence.map((hex, i) => (
                  <div key={i} className="w-10 h-10 border border-cp-yellow flex items-center justify-center text-cp-yellow font-bold">
                    {hex}
                  </div>
                ))}
              </div>
              
              <h3 className="text-xs font-bold text-gray-500 uppercase mt-6 mb-3 tracking-widest flex items-center gap-2">
                <Zap className="w-3 h-3" /> Current Buffer
              </h3>
              <div className="flex gap-2 flex-wrap min-h-[40px]">
                {sequence.map((hex, i) => (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    key={i} 
                    className="w-10 h-10 bg-cp-cyan text-black flex items-center justify-center font-bold"
                  >
                    {hex}
                  </motion.div>
                ))}
                {sequence.length === 0 && <span className="text-gray-700 italic text-sm">Buffer Empty</span>}
              </div>
            </div>

            <div className="cp-border p-4 bg-black/60 flex-grow font-mono text-xs overflow-y-auto max-h-[250px]">
              {logs.map((log, i) => (
                <div key={i} className={`mb-1 ${log.includes('ERROR') ? 'text-cp-red' : log.includes('ACCESS') ? 'text-cp-cyan' : 'text-gray-400'}`}>
                   {'>'} {log}
                </div>
              ))}
              <div className="animate-pulse text-cp-cyan">_</div>
            </div>
            
            {(!isGameActive && sequence.length > 0) && (
              <button 
                onClick={initGame}
                className="cp-button w-full py-3 flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" /> Reset Net Node
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
