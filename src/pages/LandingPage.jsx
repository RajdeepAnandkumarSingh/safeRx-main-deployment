import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import ScrollSequence from '../components/ScrollSequence';
import GraphWall from '../components/GraphWall';

function LandingPage() {
  const [currentFrame, setCurrentFrame] = useState(0);

  const PERSON_APPEARS_FRAME = 15; 

  const WARNING_SIGN_GONE_FRAME = 130; 

  const isPastSequence = currentFrame >= 155; 

  const isTextVisible = !isPastSequence && (currentFrame < PERSON_APPEARS_FRAME || currentFrame > WARNING_SIGN_GONE_FRAME);

  return (
    <div className="bg-[#f0fdf4] min-h-screen font-sans antialiased selection:bg-emerald-500/30">
      <Navbar />

      {}
      <div 
        className={`fixed top-0 left-0 w-full h-screen flex flex-col items-center justify-center pointer-events-none transition-all duration-1000 ${isPastSequence ? '-z-50 opacity-0' : 'z-10 opacity-100'}`}
        style={{ opacity: isTextVisible && !isPastSequence ? 1 : 0 }}
      >

        <h1 className="text-6xl md:text-8xl font-extrabold tracking-tighter mb-4 text-center text-white animate-fade-in-up drop-shadow-md">
          Experience <span className="text-blue-500 drop-shadow-md">SafeRx</span>
        </h1>
        <p className="text-xl md:text-2xl text-white/90 max-w-3xl text-center px-6 animate-fade-in-up animation-delay-200 drop-shadow">
          Scroll down to discover the seamless journey of digital healthcare through our interactive visual storytelling.
        </p>

        {}
        <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center opacity-70 animate-bounce text-white drop-shadow">
          <span className="text-sm font-medium tracking-widest uppercase mb-2">Scroll</span>
          <div className="w-0.5 h-12 bg-gradient-to-b from-white to-transparent"></div>
        </div>
      </div>

      {}
      <ScrollSequence onFrameChange={setCurrentFrame} />

      {}
      <div className="relative z-20 bg-white h-screen w-full overflow-hidden flex flex-col md:flex-row shadow-[0_-20px_40px_rgba(0,0,0,0.05)]">

        {}
        <div className="w-full md:w-[55%] flex flex-col justify-center px-6 md:px-12 lg:px-24 py-12 relative z-20 h-full">
          <div className="max-w-xl animate-fade-in-up">
             <span className="text-blue-600 font-bold uppercase tracking-[0.2em] text-xs md:text-sm mb-4 block">
               Graph Intelligence Engine for Medication Safety
             </span>
             <h2 className="text-4xl md:text-5xl lg:text-7xl font-extrabold mb-6 text-slate-900 leading-[1.05] tracking-tight">
               Deciphering <span className="text-[#059669]">"Invisible" Clinical Risks</span>
             </h2>
             <p className="text-slate-600 text-base md:text-lg font-medium leading-relaxed max-w-lg mb-6 opacity-80">
               SafeRx uses GraphRAG to ground every clinical alert in 4.3 million verified medical relationships from Harvard’s PrimeKG, detecting systemic risks like prescribing cascades where side effects are misdiagnosed.
             </p>

             <div className="flex flex-wrap gap-3 mb-8">
               <button className="bg-[#0e7490] hover:bg-[#0891b2] text-white font-bold py-3 px-8 rounded-lg transition-all shadow-md hover:shadow-cyan-900/10 active:scale-95 text-sm">
                 Explore Knowledge Graph
               </button>
               <button className="bg-white hover:bg-slate-50 text-[#0e7490] border border-slate-200 font-bold py-3 px-8 rounded-lg transition-all active:scale-95 text-sm">
                 Clinical Whitepaper
               </button>
             </div>

             {}
             <div className="grid grid-cols-3 gap-4 p-5 border border-slate-100 rounded-2xl bg-slate-50/50 backdrop-blur-sm shadow-sm">
               <div className="flex flex-col">
                 <span className="text-2xl md:text-3xl font-extrabold text-[#0e7490]">4.3M+</span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Biological Edges</span>
               </div>
               <div className="flex flex-col border-x border-slate-200 px-4">
                 <span className="text-2xl md:text-3xl font-extrabold text-[#059669]">Zero</span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Hallucination AI</span>
               </div>
               <div className="flex flex-col">
                 <span className="text-2xl md:text-3xl font-extrabold text-[#0891b2]">&lt;1s</span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Real-time Latency</span>
               </div>
             </div>
          </div>
        </div>

        {}
        <div className="w-full md:w-[45%] relative h-[400px] md:h-full bg-[#064e3b] flex items-center justify-center overflow-hidden">

          {}
          <div className="absolute top-0 left-0 h-full w-20 z-30 hidden md:block">
            <svg viewBox="0 0 100 1000" preserveAspectRatio="none" className="h-full w-full fill-white shadow-[-10px_0_15px_rgba(0,0,0,0.02)]">
              <path d="M100,0 C100,0 20,200 20,500 C20,800 100,1000 100,1000 L0,1000 L0,0 Z"></path>
            </svg>
          </div>

          <div className="w-full h-full transform scale-110 md:scale-125 lg:scale-135 origin-center">
            <GraphWall />
          </div>

          {}
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-black/30 pointer-events-none z-20"></div>
        </div>
      </div>

    </div>
  );
}

export default LandingPage;
