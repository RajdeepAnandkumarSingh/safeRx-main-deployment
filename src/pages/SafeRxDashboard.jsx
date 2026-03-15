import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Select from 'react-select';
import { Network, Activity, Home, Search, Loader2 } from 'lucide-react';

const mockDrugOptions = [
  { value: 'lisinopril', label: 'Lisinopril' },
  { value: 'amlodipine', label: 'Amlodipine' },
  { value: 'metoprolol', label: 'Metoprolol' },
  { value: 'furosemide', label: 'Furosemide' },
  { value: 'simvastatin', label: 'Simvastatin' },
  { value: 'metformin', label: 'Metformin' },
];

const SafeRxDashboard = () => {
  const [activeTab, setActiveTab] = useState('search'); 
  const [manualDrug, setManualDrug] = useState('');
  const [selectedDrugs, setSelectedDrugs] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const performAnalysis = async (updatedDrugs) => {
    if (!updatedDrugs || updatedDrugs.length < 1) {
      setAnalysisResult(null);
      return;
    }

    setIsAnalyzing(true);
    try {
      const drugNames = updatedDrugs.map(d => d.value).join(',');
      const response = await fetch(`http://localhost:8000/test-graphrag?drugs=${encodeURIComponent(drugNames)}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();

      if (data.status === 'success') {
        setAnalysisResult(data);
      } else {
         setAnalysisResult({
           status: "error",
           drugs_analyzed: updatedDrugs.map(d => d.value),
           graph_nodes_retrieved: [],
           featherless_reasoning: data.message || "An unknown error occurred during analysis."
         });
      }
    } catch (error) {
      console.error("Failed to fetch GraphRAG data:", error);
      setAnalysisResult({
        status: "error",
        drugs_analyzed: updatedDrugs.map(d => d.value),
        graph_nodes_retrieved: [],
        featherless_reasoning: "Error connecting to the SafeRx backend. Please ensure the Python server is running."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDrugChange = (selectedOptions) => {
    const newSelection = selectedOptions || [];
    setSelectedDrugs(newSelection);
    performAnalysis(newSelection);
  };

  const handeManualAdd = () => {
    if (!manualDrug.trim()) return;
    const drugToken = manualDrug.trim();
    const newDrug = { value: drugToken.toLowerCase(), label: drugToken };

    if (selectedDrugs.some(d => d.value === newDrug.value)) {
      setManualDrug('');
      return;
    }

    const newSelection = [...selectedDrugs, newDrug];
    setSelectedDrugs(newSelection);
    setManualDrug('');
    performAnalysis(newSelection);
  };

  const removeDrug = (drugValue) => {
    const newSelection = selectedDrugs.filter(d => d.value !== drugValue);
    setSelectedDrugs(newSelection);
    performAnalysis(newSelection);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#b4beaf] via-[#f0fdf4] to-[#b4beaf] flex flex-col font-sans text-slate-800">
      {}
      <header className="bg-white/40 backdrop-blur-md border-b border-white/50 px-6 py-4 flex items-center justify-between shadow-sm z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tighter text-slate-800">SafeRx <span className="text-blue-600">Clinical</span></span>
        </div>
        <Link to="/" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-all bg-white/50 hover:bg-white px-4 py-2 rounded-lg font-bold border border-white/80 shadow-sm">
          <Home className="w-4 h-4" />
          Exit to Portal
        </Link>
      </header>

      {}
      <div className="flex-1 flex overflow-hidden">

        {}
        <aside className="w-80 bg-white/20 backdrop-blur-2xl border-r border-white/50 shadow-sm flex flex-col z-20">
          <div className="p-6 border-b border-white/30 bg-white/10">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
              Patient Regimen
            </h2>

            {}
            <div className="flex bg-white/40 p-1 rounded-xl mb-6 border border-white/60 shadow-inner">
               <button 
                 onClick={() => setActiveTab('search')}
                 className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-black rounded-lg transition-all ${activeTab === 'search' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 Catalogue
               </button>
               <button 
                 onClick={() => setActiveTab('manual')}
                 className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-black rounded-lg transition-all ${activeTab === 'manual' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 Manual
               </button>
            </div>

            {activeTab === 'search' ? (
              <Select
                isMulti
                name="drugs"
                options={mockDrugOptions}
                className="basic-multi-select text-sm"
                classNamePrefix="select"
                placeholder="Search medications..."
                onChange={handleDrugChange}
                value={selectedDrugs.filter(d => mockDrugOptions.some(opt => opt.value === d.value))}
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: 'rgba(255,255,255,0.4)',
                    borderColor: state.isFocused ? '#3b82f6' : 'rgba(255,255,255,0.6)',
                    boxShadow: 'none',
                    '&:hover': {
                      borderColor: '#3b82f6'
                    }
                  }),
                  menu: (base) => ({
                    ...base,
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    zIndex: 50
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused ? '#f0f9ff' : 'transparent',
                    color: state.isFocused ? '#0284c7' : '#475569',
                    fontWeight: state.isFocused ? 'bold' : 'normal'
                  }),
                  multiValue: (base) => ({
                    ...base,
                    backgroundColor: '#dbeafe',
                    borderRadius: '4px'
                  }),
                  multiValueLabel: (base) => ({
                    ...base,
                    color: '#1e40af',
                    fontWeight: 'bold'
                  })
                }}
              />
            ) : (
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={manualDrug}
                  onChange={(e) => setManualDrug(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handeManualAdd()}
                  placeholder="Enter name..."
                  className="flex-1 text-sm bg-white/40 border border-white/60 rounded-xl px-4 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-all shadow-inner"
                />
                <button 
                  onClick={handeManualAdd}
                  className="bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg active:scale-95"
                >
                  <Activity className="w-4 h-4" />
                </button>
              </div>
            )}

            <p className="text-[9px] text-slate-500 mt-4 uppercase tracking-tighter font-bold">
              * Verification via Harvard PrimeKG Clinical Engine
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
             {selectedDrugs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-6 opacity-30">
                   <Network className="w-16 h-16 mb-4 text-slate-600" />
                   <p className="text-xs text-slate-600 font-bold uppercase tracking-widest">Awaiting Regimen Entry</p>
                </div>
             ) : (
                <div className="space-y-3">
                  {selectedDrugs.map((drug) => (
                    <div key={drug.value} className="bg-white/60 p-4 rounded-2xl border border-white shadow-sm flex items-center gap-4 animate-fade-in-up group relative hover:bg-white transition-all">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600 transition-colors">
                         <Activity className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 text-sm truncate">{drug.label}</h4>
                        <div className="flex items-center gap-2 mt-1">
                           <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                           <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Clinical Status: Active</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => removeDrug(drug.value)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all p-2 bg-white rounded-lg border border-slate-100 shadow-sm"
                      >
                         <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                         </svg>
                      </button>
                    </div>
                  ))}
                </div>
             )}
          </div>
        </aside>

        {}
        <main className="flex-1 relative overflow-hidden flex flex-col">
          {}
          <div className="absolute inset-0 z-0 opacity-20">
             <div className="absolute inset-0 bg-[linear-gradient(to_right,#64748b_1px,transparent_1px),linear-gradient(to_bottom,#64748b_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          </div>

          <div className="p-6 relative z-10 flex justify-between items-center border-b border-white/40 bg-white/20 backdrop-blur-md">
             <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tighter flex items-center gap-2">
                   <Network className="w-6 h-6 text-emerald-600" />
                   INTERACTION_MAP_V2.5
                </h1>
                <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest mt-0.5">Real-time GraphRAG Visualization</p>
             </div>
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/60 border border-white/50 shadow-sm">
                   <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                   <span className="text-[10px] text-slate-700 font-black uppercase tracking-widest">Server_Status: Online</span>
                </div>
                {analysisResult && (
                   <button className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase px-6 py-2.5 rounded-full transition-all shadow-md active:scale-95">
                      Export Clinical Summary
                   </button>
                )}
             </div>
          </div>

          <div className="flex-1 relative flex items-center justify-center p-12">
             {!analysisResult && !isAnalyzing && selectedDrugs.length === 0 ? (
                <div className="text-center relative z-10 animate-fade-in">
                   <div className="w-24 h-24 bg-white/40 backdrop-blur-md rounded-3xl border border-white/60 flex items-center justify-center mx-auto mb-6 shadow-sm">
                      <Activity className="w-12 h-12 text-slate-300 animate-pulse" />
                   </div>
                   <h2 className="text-2xl font-black text-slate-800 tracking-tighter mb-2 italic">AWAITING_INPUT</h2>
                   <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">Select multiple medications to begin cross-regimen graph analysis</p>
                </div>
             ) : (
                <div className="w-full h-full relative z-10 bg-white/30 rounded-[3rem] border border-white/60 shadow-inner overflow-hidden flex items-center justify-center backdrop-blur-sm">
                      {}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                         <defs>
                            <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto">
                               <polygon points="0 0, 6 2, 0 4" fill="#ef4444" />
                            </marker>
                         </defs>

                         {}
                         {(() => {
                            const renderedPairs = new Set();
                            return analysisResult?.graph_nodes_retrieved?.map((path, idx) => {
                                let d1, d2;

                                if (path.includes(' AND ')) {
                                    const parts = path.split(' AND ');
                                    d1 = parts[0].split(' ')[0].toLowerCase();
                                    d2 = parts[1].split(' ')[0].toLowerCase();
                                } else {

                                    const parts = path.split(' (');
                                    d1 = parts[0].toLowerCase();
                                    d2 = path.split(') ').length > 1 ? path.split(') ')[1].toLowerCase() : '';
                                }

                                if (!d1 || !d2) return null;
                                const pairKey = [d1, d2].sort().join('-');

                                if (renderedPairs.has(pairKey)) return null;
                                renderedPairs.add(pairKey);

                                const idx1 = selectedDrugs.findIndex(d => d.value.toLowerCase() === d1 || d.label.toLowerCase() === d1);
                                const idx2 = selectedDrugs.findIndex(d => d.value.toLowerCase() === d2 || d.label.toLowerCase() === d2);

                                if (idx1 === -1 || idx2 === -1) return null;

                                const pos1 = [{x:50,y:50},{x:20,y:25},{x:80,y:25},{x:20,y:75},{x:80,y:75},{x:50,y:15}][idx1 % 6];
                                const pos2 = [{x:50,y:50},{x:20,y:25},{x:80,y:25},{x:20,y:75},{x:80,y:75},{x:50,y:15}][idx2 % 6];

                                return (
                                  <line 
                                    key={`line-${pairKey}`} 
                                    x1={`${pos1.x}%`} y1={`${pos1.y}%`} 
                                    x2={`${pos2.x}%`} y2={`${pos2.y}%`} 
                                    stroke="#ef4444" 
                                    strokeWidth="3" 
                                    strokeDasharray="8,8"
                                    className="animate-pulse"
                                  />
                                );
                            });
                         })()}
                      </svg>

                      {}
                      {selectedDrugs.map((drug, idx) => {
                         const pos = [{x:50,y:50},{x:20,y:25},{x:80,y:25},{x:20,y:75},{x:80,y:75},{x:50,y:15}][idx % 6];
                         const hasInteraction = analysisResult?.graph_nodes_retrieved?.some(p => p.toLowerCase().includes(drug.value.toLowerCase()) || p.toLowerCase().includes(drug.label.toLowerCase()));

                         return (
                           <div 
                             key={drug.value}
                             style={{ top: `${pos.y}%`, left: `${pos.x}%` }}
                             className={`absolute transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-[2.5rem] flex items-center justify-center shadow-xl transition-all z-20 cursor-pointer overflow-hidden group ${
                               hasInteraction 
                               ? 'bg-red-50 border-2 border-red-500 ring-8 ring-red-500/10' 
                               : isAnalyzing ? 'bg-amber-50 border-2 border-amber-400/40' : 'bg-white border-2 border-slate-200'
                             }`}
                           >
                             <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-50"></div>
                             <div className="text-center p-4 relative z-10">
                                <span className={`block text-[8px] uppercase tracking-widest font-black mb-2 ${hasInteraction ? 'text-red-600' : 'text-slate-400'}`}>
                                  {hasInteraction ? '!! TOX_PATH !!' : 'SECURE_NODE'}
                                </span>
                                <span className="font-bold text-slate-800 text-sm sm:text-base leading-tight block truncate max-w-[7rem]">
                                   {drug.label}
                                </span>
                             </div>
                           </div>
                         );
                      })}

                      {}
                      {(() => {
                          const seenNodes = new Set();
                          return analysisResult?.graph_nodes_retrieved?.map((path, idx) => {
                              let d1, d2, sharedNodeLabel, relType;

                              if (path.includes(' AND ')) {

                                  const parts = path.split(' AND ');
                                  d1 = parts[0].split(' ')[0].toLowerCase();
                                  d2 = parts[1].split(' ')[0].toLowerCase();

                                  const relMatch = parts[0].match(/\((.*?)\)/);
                                  relType = relMatch ? relMatch[1] : 'Shared Link';
                                  sharedNodeLabel = parts[0].split(') ')[1] || 'Path';
                              } else {

                                  const parts = path.split(' (');
                                  d1 = parts[0].toLowerCase();
                                  const secondHalf = path.split(') ');
                                  relType = secondHalf[0].split('(')[1] || 'Interaction';
                                  d2 = secondHalf[1] ? secondHalf[1].toLowerCase() : '';
                                  sharedNodeLabel = 'Direct Interaction';
                              }

                              if (!d1 || !d2) return null;
                              const nodeKey = [d1, d2, sharedNodeLabel.toLowerCase()].sort().join('|');
                              if (seenNodes.has(nodeKey)) return null;
                              seenNodes.add(nodeKey);

                              const idx1 = selectedDrugs.findIndex(d => d.value.toLowerCase() === d1 || d.label.toLowerCase() === d1);
                              const idx2 = selectedDrugs.findIndex(d => d.value.toLowerCase() === d2 || d.label.toLowerCase() === d2);

                              if (idx1 === -1 || idx2 === -1) return null;

                              const pos1 = [{x:50,y:50},{x:20,y:25},{x:80,y:25},{x:20,y:75},{x:80,y:75},{x:50,y:15}][idx1 % 6];
                              const pos2 = [{x:50,y:50},{x:20,y:25},{x:80,y:25},{x:20,y:75},{x:80,y:75},{x:50,y:15}][idx2 % 6];

                              const midX = (pos1.x + pos2.x) / 2;
                              const midY = (pos1.y + pos2.y) / 2;

                              return (
                                <div 
                                  key={nodeKey}
                                  style={{ top: `${midY}%`, left: `${midX}%` }}
                                  className="absolute transform -translate-x-1/2 -translate-y-1/2 min-w-[7rem] bg-white border-2 border-red-500 rounded-2xl px-4 py-2 shadow-lg z-30 transition-all hover:scale-110 hover:border-red-600 backdrop-blur-md"
                                >
                                   <span className="block text-[8px] text-red-600 font-black uppercase text-center mb-1 tracking-tighter italic">{relType}</span>
                                   <span className="block text-[10px] text-slate-900 font-bold text-center leading-tight">{sharedNodeLabel}</span>
                                </div>
                              );
                          });
                      })()}

                      {}
                      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-40">
                         {isAnalyzing ? (
                            <div className="bg-white/90 backdrop-blur-xl text-slate-800 px-8 py-4 rounded-3xl border border-slate-200 flex items-center gap-4 shadow-xl">
                               <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                               <div className="flex flex-col">
                                  <span className="text-xs font-black uppercase tracking-widest text-slate-900">GraphRAG_ENGINE_V2_ACTIVE</span>
                                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Parsing Clinical Relationships...</span>
                                </div>
                            </div>
                         ) : analysisResult?.graph_nodes_retrieved?.length > 0 ? (
                            <div className="bg-red-600 text-white px-8 py-4 rounded-3xl flex items-center gap-4 shadow-xl border-2 border-red-400 animate-fade-in-up">
                               <Activity className="w-5 h-5 animate-pulse" />
                               <div className="flex flex-col">
                                  <span className="text-sm font-black uppercase tracking-tighter">Clinical Conflict Detected</span>
                                  <span className="text-[10px] text-red-100 font-bold uppercase opacity-80">{analysisResult.graph_nodes_retrieved.length} Biological Pathway(s) Compromised</span>
                               </div>
                            </div>
                         ) : selectedDrugs.length > 0 && (
                            <div className="bg-emerald-600 text-white px-8 py-4 rounded-3xl flex items-center gap-4 shadow-xl animate-fade-in-up">
                               <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></div>
                               <div className="flex flex-col">
                                  <span className="text-sm font-black uppercase tracking-tighter">Regimen Verified</span>
                                  <span className="text-[10px] text-emerald-100 font-bold uppercase">No Cascade Risks Detected in Neo4j Corpus</span>
                               </div>
                            </div>
                         )}
                      </div>
                </div>
             )}

          </div>
        </main>

        {}
        <aside className="w-96 bg-white/20 backdrop-blur-2xl border-l border-white/50 shadow-sm flex flex-col z-20">
          <div className="bg-slate-900 p-6 shadow-md text-white">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              AI Clinical Analysis
            </h2>
            <p className="text-slate-400 text-xs mt-2 opacity-80 uppercase tracking-widest font-black">SafeRx Engine v2.4</p>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-white/10 relative">
             {selectedDrugs.length === 0 ? (
               <div className="text-center opacity-30 mt-20">
                  <Activity className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                  <p className="text-slate-600 text-xs font-black uppercase tracking-widest">Awaiting Analysis Data</p>
               </div>
             ) : isAnalyzing ? (
               <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Activity className="w-6 h-6 text-blue-500 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <p className="text-slate-800 font-black text-xs uppercase tracking-widest">SafeRx_Engine_Thinking</p>
                    <p className="text-slate-500 text-[10px] font-bold mt-2 uppercase tracking-tighter">Cross-referencing PrimeKG Nodes...</p>
                  </div>
               </div>
             ) : (
               <div className="space-y-6 animate-fade-in-up">
                  {}
                  {analysisResult ? (
                     <>
                        <div className="bg-emerald-50 border border-emerald-200 backdrop-blur-md shadow-sm rounded-2xl p-5 mb-4">
                           <h4 className="font-black text-emerald-700 text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                             <Activity className="w-4 h-4" />
                             Analysis_Success
                           </h4>
                           <p className="text-slate-700 text-[11px] font-bold leading-relaxed">
                              Corpus scan identified <span className="text-emerald-700">{analysisResult.graph_nodes_retrieved?.length || 0} biological path(s)</span> across the active regimen.
                           </p>
                        </div>

                        <div className="bg-white/80 border border-white rounded-2xl p-5 shadow-sm text-slate-800">
                           <h4 className="font-black text-[10px] text-blue-600 uppercase tracking-[0.2em] mb-4 border-b border-slate-100 pb-3 flex justify-between items-center">
                             <span>Clinical_Reasoning</span>
                             <span className="text-slate-400 bg-slate-50 px-2 py-0.5 rounded text-[8px]">{selectedDrugs[selectedDrugs.length-1]?.label}</span>
                           </h4>
                           <div className="text-xs leading-[1.8] font-medium text-slate-700">
                              {analysisResult.featherless_reasoning.split('\n').map((line, i) => {
                                 const trimmed = line.trim();
                                 if (!trimmed) return null;

                                 if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
                                     return (
                                       <div key={i} className="flex gap-3 items-start mt-3 bg-blue-50/50 p-3 rounded-xl border border-blue-100/50 group hover:bg-blue-50 transition-all">
                                         <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0 shadow-[0_0_8px_rgba(59,130,246,0.3)]"></div>
                                         <span className="group-hover:text-slate-900 transition-colors">{trimmed.substring(1).trim()}</span>
                                       </div>
                                     );
                                 } 

                                 else if (trimmed.match(/^\d+\./)) {
                                     const numObj = trimmed.split('.')[0];
                                     const text = trimmed.substring(trimmed.indexOf('.') + 1).trim();
                                     return (
                                       <div key={i} className="flex gap-3 items-start mt-6 first:mt-2">
                                         <span className="text-blue-600 font-black text-sm tabular-nums">{numObj}.</span>
                                         <span className="font-black text-slate-900 text-xs uppercase tracking-wide border-b border-slate-200 pb-1 flex-1">{text}</span>
                                       </div>
                                     );
                                 }

                                 return <p key={i} className={i > 0 ? "mt-4 opacity-80" : "font-bold text-slate-900 italic"}>{trimmed}</p>;
                              })}
                           </div>
                        </div>

                        <div className="pt-4 px-2">
                           <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-loose text-center">
                              Disclaimer: This AI-generated insight is for clinical assistance only and must be verified by a licensed pharmacist or physician.
                           </p>
                        </div>
                     </>
                  ) : (
                     <div className="text-center opacity-30 mt-20">
                        <Activity className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                        <p className="text-slate-600 text-[10px] font-black uppercase tracking-widest">Regimen Verification Required</p>
                     </div>
                  )}
               </div>
             )}
          </div>
        </aside>

      </div>
    </div>
  );
};

export default SafeRxDashboard;
