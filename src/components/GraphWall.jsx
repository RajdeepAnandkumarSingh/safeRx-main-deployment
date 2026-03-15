import React from 'react';

const graph1Blocks = [
  { backgroundPosition: '0% 0%', backgroundSize: '250%' },      
  { backgroundPosition: '100% 0%', backgroundSize: '300%' },    
  { backgroundPosition: '50% 50%', backgroundSize: '250%' },    
  { backgroundPosition: '0% 100%', backgroundSize: '200%' },    
  { backgroundPosition: '100% 100%', backgroundSize: '150%' },  
];

const GraphColumn = ({ speed = '20s', reverse = false, items }) => {
  return (
    <div className="relative h-full overflow-hidden flex flex-col">
      <div 
        className={`flex flex-col gap-3 w-full ${reverse ? 'animate-vertical-loop-reverse' : 'animate-vertical-loop'}`}
        style={{ '--duration': speed }}
      >
        {[...items, ...items].map((item, i) => (
          <div key={i} className="w-full h-[140px] md:h-[180px] rounded-xl shadow-2xl bg-[#111827] border border-white/5 overflow-hidden flex-shrink-0 relative group">
            <div className="absolute inset-0 bg-cover bg-no-repeat transition-transform duration-1000 group-hover:scale-110 opacity-80 group-hover:opacity-100" 
                 style={item.isGraph2 
                    ? { backgroundImage: `url(/graphs/graph2.png)`, backgroundSize: 'cover', backgroundPosition: 'center' } 
                    : { backgroundImage: `url(/graphs/graph1.jpg)`, ...item.style }} 
            />
            {}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const GraphWall = () => {
  const col1Items = [
    { style: graph1Blocks[0] },
    { isGraph2: true },
    { style: graph1Blocks[3] },
    { style: graph1Blocks[1] },
  ];
  const col2Items = [
    { style: graph1Blocks[1] },
    { style: graph1Blocks[4] },
    { style: graph1Blocks[2] },
    { isGraph2: true },
  ];
  const col3Items = [
    { style: graph1Blocks[2] },
    { isGraph2: true },
    { style: graph1Blocks[0] },
    { style: graph1Blocks[4] },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 h-full overflow-hidden relative p-4 bg-[#064e3b]">
      <GraphColumn speed="40s" items={col1Items} />
      <GraphColumn speed="30s" reverse={true} items={col2Items} />
      <GraphColumn speed="45s" items={col3Items} />

      {}
      <div className="absolute inset-x-0 top-0 h-20 pointer-events-none bg-gradient-to-b from-[#064e3b] to-transparent z-10" />
      <div className="absolute inset-x-0 bottom-0 h-20 pointer-events-none bg-gradient-to-t from-[#064e3b] to-transparent z-10" />
    </div>
  );
};

export default GraphWall;
