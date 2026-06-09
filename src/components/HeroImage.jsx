import React from 'react';
import { motion } from 'framer-motion';
import { Network, Cpu, Code2, Bot, Workflow } from 'lucide-react';

const HeroImage = () => {
  // Nodes representing different areas of expertise
  const nodes = [
    { icon: Network, label: 'Integration', delay: 0, x: -120, y: -100 },
    { icon: Workflow, label: 'Pipelines', delay: 0.2, x: 120, y: -80 },
    { icon: Code2, label: 'Testing', delay: 0.4, x: -140, y: 80 },
    { icon: Cpu, label: 'Automation', delay: 0.6, x: 130, y: 100 },
  ];

  return (
    <div className="relative w-full h-[500px] flex items-center justify-center">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
      
      {/* Main Container */}
      <div className="relative w-full max-w-md aspect-square">
        
        {/* SVG Connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 400 400">
           {nodes.map((node, i) => (
             <motion.line
               key={`line-${i}`}
               x1="200" y1="200"
               x2={200 + node.x} y2={200 + node.y}
               stroke="url(#gradient)"
               strokeWidth="2"
               initial={{ pathLength: 0, opacity: 0 }}
               animate={{ pathLength: 1, opacity: 0.3 }}
               transition={{ duration: 1.5, delay: node.delay + 0.5, ease: "easeOut" }}
             />
           ))}
           <defs>
             <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
               <stop offset="0%" stopColor="#3b82f6" />
               <stop offset="100%" stopColor="#06b6d4" />
             </linearGradient>
           </defs>
        </svg>

        {/* Orbiting particles along the paths */}
        {nodes.map((node, i) => (
           <motion.div
             key={`particle-${i}`}
             className="absolute left-1/2 top-1/2 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee] z-10"
             initial={{ x: 0, y: 0, opacity: 0 }}
             animate={{ 
               x: [0, node.x], 
               y: [0, node.y],
               opacity: [0, 1, 0]
             }}
             transition={{ 
               duration: 2.5, 
               repeat: Infinity, 
               delay: node.delay,
               ease: "easeInOut"
             }}
           />
        ))}

        {/* Central Hub (AI/Core) */}
        <motion.div 
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          animate={{ y: [-5, 5, -5] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="relative flex items-center justify-center w-24 h-24 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <motion.div 
              className="absolute inset-0 rounded-2xl border border-cyan-400/50"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <Bot className="w-12 h-12 text-cyan-400" />
          </div>
        </motion.div>

        {/* Floating Satellite Nodes */}
        {nodes.map((node, i) => (
          <motion.div
            key={`node-${i}`}
            className="absolute left-1/2 top-1/2 z-20"
            style={{ marginLeft: node.x - 32, marginTop: node.y - 32 }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: node.delay + 1, type: "spring" }}
          >
            <motion.div
              animate={{ y: [-3, 3, -3] }}
              transition={{ duration: 3, repeat: Infinity, delay: node.delay, ease: "easeInOut" }}
              className="group relative flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-slate-800/80 backdrop-blur-md border border-slate-700 hover:border-cyan-500/50 transition-colors shadow-lg cursor-pointer"
            >
              <node.icon className="w-6 h-6 text-blue-400 group-hover:text-cyan-300 transition-colors" />
              
              {/* Hover Tooltip */}
              <div className="absolute -bottom-8 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium text-cyan-200 bg-slate-900/90 px-2 py-1 rounded border border-cyan-900/50 whitespace-nowrap">
                {node.label}
              </div>
            </motion.div>
          </motion.div>
        ))}

      </div>
    </div>
  );
};

export default HeroImage;