import React, { useState } from 'react';
import { Truck } from '../types';
import { TRUCK_DIMENSIONS } from '../constants';
import { Layers, Cuboid, Scale, ArrowRight, BoxSelect } from 'lucide-react';

interface Props {
  truck: Truck;
}

const TruckVisualizer: React.FC<Props> = ({ truck }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [maxLayerHeight, setMaxLayerHeight] = useState<number>(TRUCK_DIMENSIONS.height);
  
  // Scale factor for visualization
  const SCALE = 45; 
  
  // Dimensions for Top View
  const topViewWidth = TRUCK_DIMENSIONS.length * SCALE;
  const topViewHeight = TRUCK_DIMENSIONS.width * SCALE;

  // Dimensions for Side View
  const sideViewWidth = TRUCK_DIMENSIONS.length * SCALE;
  const sideViewHeight = TRUCK_DIMENSIONS.height * SCALE;

  // Filter items based on layer slider
  const visibleItems = truck.items.filter(i => i.position.z < maxLayerHeight);
  
  // Sort items for the manifest list: Bottom to Top (Z), then Front to Back (Y)
  const sortedManifestItems = [...truck.items].sort((a, b) => {
    if (Math.abs(a.position.z - b.position.z) > 0.1) return a.position.z - b.position.z; 
    return a.position.y - b.position.y;
  });

  // Sort items for Side View depth (Back to Front relative to camera looking from side)
  // We sort by X so items 'behind' are rendered first
  const sideViewItems = [...visibleItems].sort((a, b) => a.position.x - b.position.x);

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-sm flex flex-col lg:flex-row transition-all duration-300 hover:shadow-lg hover:border-slate-600">
       
       {/* Left Column: Interactive Visual Maps */}
       <div className="p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-700 flex-1 flex flex-col min-w-0">
          
          {/* Header Controls */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
             <div>
                <h3 className="font-bold text-lg text-white flex items-center gap-2">
                  <span className="bg-blue-600 text-xs px-2 py-0.5 rounded text-white">#{truck.id}</span>
                  Standard Trailer
                </h3>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                   <BoxSelect size={12}/> {truck.items.length} items loaded • Hover map for details
                </p>
             </div>
             
             {/* Layer Control Slider */}
             <div className="flex items-center gap-3 bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-700 w-full md:w-auto">
                <Layers size={16} className="text-blue-400 flex-shrink-0"/>
                <div className="flex flex-col w-full md:w-48">
                   <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-wider mb-1">
                      <span>Floor</span>
                      <span>Max Height ({maxLayerHeight.toFixed(1)}m)</span>
                   </div>
                   <input 
                    type="range" 
                    min="0.1" 
                    max={TRUCK_DIMENSIONS.height} 
                    step="0.1" 
                    value={maxLayerHeight}
                    onChange={(e) => setMaxLayerHeight(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
             </div>
          </div>

          {/* === TOP VIEW (PLAN) === */}
          <div className="mb-2 flex items-center gap-2">
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-800 border border-slate-700 px-2 py-1 rounded">Top View (Floor Plan)</div>
          </div>
          <div className="overflow-x-auto pb-6 pt-2 flex items-center justify-start xl:justify-center bg-slate-900/30 rounded-lg border border-dashed border-slate-700/50 p-4 custom-scrollbar mb-6">
            <div className="relative pl-14 pr-8 py-2"> 
                {/* Visual Cabin (Top) */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-12 z-0 flex flex-col items-end" style={{ height: `${topViewHeight * 0.8}px` }}>
                    <div className="w-10 h-full bg-slate-700 rounded-l-xl rounded-r-sm border-2 border-slate-600 relative shadow-xl">
                        <div className="absolute top-1 bottom-1 left-2 w-3 bg-slate-800/60 rounded-sm border border-slate-500/30"></div>
                        <div className="absolute -top-3 right-1 w-2 h-4 bg-slate-700 border border-slate-600 rounded-sm transform -rotate-12"></div>
                        <div className="absolute -bottom-3 right-1 w-2 h-4 bg-slate-700 border border-slate-600 rounded-sm transform rotate-12"></div>
                    </div>
                    <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-8 bg-slate-800 border-x border-slate-600 z-0"></div>
                </div>

                {/* Trailer Body (Top) */}
                <div className="relative bg-slate-900 border-y-2 border-x-4 border-slate-600 rounded-sm shadow-2xl shrink-0 z-10" style={{ width: `${topViewWidth}px`, height: `${topViewHeight}px` }}>
                    <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: `${SCALE}px ${SCALE}px` }}></div>
                    {/* Items Render Top View */}
                    {visibleItems.map((item) => {
                        const isHovered = hoveredId === item.id;
                        return (
                            <div
                                key={item.id}
                                onMouseEnter={() => setHoveredId(item.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                className={`absolute border transition-all duration-200 cursor-pointer flex items-center justify-center text-[10px] font-bold text-white/90 overflow-hidden group
                                    ${isHovered ? 'z-[100] ring-2 ring-white shadow-[0_0_15px_rgba(0,0,0,0.5)]' : 'z-10 hover:z-50'}
                                `}
                                style={{
                                    left: `${item.position.y * SCALE}px`,
                                    top: `${item.position.x * SCALE}px`,
                                    width: `${item.dimensions.length * SCALE}px`,
                                    height: `${item.dimensions.width * SCALE}px`,
                                    backgroundColor: item.color,
                                    opacity: isHovered ? 1 : 0.85 + (item.position.z * 0.05),
                                    transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                                }}
                            >
                                {(item.dimensions.length * SCALE > 25 && item.dimensions.width * SCALE > 15) && (
                                    <span className="pointer-events-none drop-shadow-md truncate px-1 opacity-90 group-hover:opacity-100 select-none">{item.name}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
                
                {/* Rear Doors Top View */}
                <div className="absolute -right-2 top-0 bottom-0 flex flex-col justify-between opacity-50 pointer-events-none" style={{ height: `${topViewHeight}px` }}>
                   <div className="h-full border-l-2 border-dashed border-slate-500 flex items-center pl-2">
                       <ArrowRight className="text-slate-500 w-4 h-4" />
                   </div>
                </div>
            </div>
          </div>

          {/* === SIDE VIEW (ELEVATION) === */}
          <div className="mb-2 flex items-center gap-2">
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-800 border border-slate-700 px-2 py-1 rounded">Side View (Elevation)</div>
          </div>
          <div className="overflow-x-auto pb-6 pt-2 flex items-center justify-start xl:justify-center bg-slate-900/30 rounded-lg border border-dashed border-slate-700/50 p-4 custom-scrollbar">
            {/* Wrapper for Side View with padding for Cab and Wheels */}
            <div className="relative pl-14 pr-8 pb-3 pt-4">
                
                {/* Visual Cabin (Side Profile) */}
                <div 
                    className="absolute left-0 bottom-[14px] w-12 z-20 flex flex-col justify-end items-end"
                    style={{ height: `${sideViewHeight * 0.9}px` }} 
                >
                    <div className="w-10 h-3/4 bg-slate-700 rounded-tl-md rounded-bl-sm border-2 border-slate-600 relative shadow-lg">
                        {/* Side Window */}
                        <div className="absolute top-2 right-1 w-5 h-8 bg-slate-800/60 rounded-sm border border-slate-500/30"></div>
                        {/* Door Handle */}
                        <div className="absolute top-12 right-2 w-2 h-1 bg-slate-900 rounded-full opacity-50"></div>
                    </div>
                    {/* Front Wheel (Cabin) */}
                    <div className="absolute -bottom-3 right-1 w-8 h-8 bg-black rounded-full border-4 border-slate-800 shadow-lg z-30 flex items-center justify-center">
                        <div className="w-2 h-2 bg-slate-600 rounded-full"></div>
                    </div>
                </div>

                {/* Trailer Body (Side Profile) */}
                <div 
                    className="relative bg-slate-900/50 border-2 border-slate-600 rounded-sm shadow-xl shrink-0 z-10"
                    style={{ width: `${sideViewWidth}px`, height: `${sideViewHeight}px` }}
                >
                    {/* Grid Lines */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: `${SCALE}px ${SCALE}px` }}></div>
                    
                    {/* Rear Wheels (Trailer) */}
                    <div className="absolute -bottom-5 right-6 flex gap-1 z-20">
                         <div className="w-8 h-8 bg-black rounded-full border-4 border-slate-800 shadow-lg flex items-center justify-center">
                            <div className="w-2 h-2 bg-slate-600 rounded-full"></div>
                         </div>
                         <div className="w-8 h-8 bg-black rounded-full border-4 border-slate-800 shadow-lg flex items-center justify-center">
                            <div className="w-2 h-2 bg-slate-600 rounded-full"></div>
                         </div>
                    </div>
                    
                    {/* Ground Line */}
                    <div className="absolute -bottom-5 -left-16 -right-10 h-1 bg-slate-700/30 rounded-full"></div>

                    {/* Items Render Side View */}
                    {sideViewItems.map((item) => {
                        const isHovered = hoveredId === item.id;
                        return (
                            <div
                                key={'side-' + item.id}
                                onMouseEnter={() => setHoveredId(item.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                className={`absolute border transition-all duration-200 cursor-pointer flex items-center justify-center overflow-hidden
                                    ${isHovered ? 'z-[100] ring-2 ring-white shadow-[0_0_15px_rgba(0,0,0,0.5)] opacity-100' : 'z-10 hover:z-50'}
                                `}
                                style={{
                                    left: `${item.position.y * SCALE}px`,
                                    bottom: `${item.position.z * SCALE}px`, // From floor up
                                    width: `${item.dimensions.length * SCALE}px`,
                                    height: `${item.dimensions.height * SCALE}px`,
                                    backgroundColor: item.color,
                                    // Use slightly lower opacity for side view to see overlapping items behind
                                    opacity: isHovered ? 1 : 0.7,
                                    borderColor: 'rgba(255,255,255,0.2)',
                                }}
                            >
                                {/* Only show text if item is large enough */}
                                {(item.dimensions.length * SCALE > 25 && item.dimensions.height * SCALE > 15) && (
                                    <span className="text-[8px] font-bold text-white/90 pointer-events-none drop-shadow-md truncate px-1 select-none">
                                        {item.name}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-4 md:gap-6 text-xs text-slate-500 justify-center">
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-slate-900 border border-slate-600"></div> Empty Space
             </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 opacity-90 rounded-sm"></div> Cargo Item
             </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-indigo-500 opacity-90 rounded-sm border border-white/20"></div> Highlighted
             </div>
          </div>
       </div>

       {/* Right Column: Detailed Cargo Manifest */}
       <div className="w-full lg:w-80 xl:w-96 bg-slate-900 flex flex-col h-[600px] lg:h-auto border-t lg:border-t-0 border-slate-700 shrink-0">
          <div className="p-4 border-b border-slate-700 bg-slate-800/80 backdrop-blur flex justify-between items-center sticky top-0 z-10">
             <div>
                <h4 className="font-semibold text-slate-200 text-sm">Cargo Manifest</h4>
                <p className="text-[10px] text-slate-500">Sorted bottom-to-top</p>
             </div>
             <div className="text-right text-[10px] text-slate-400 bg-slate-950/50 px-2 py-1 rounded border border-slate-800">
                <div className="flex justify-between gap-3">
                   <span>Weight:</span>
                   <span className={truck.totalWeight > 22000 ? "text-red-400 font-bold" : "text-green-400"}>
                      {(truck.totalWeight/1000).toFixed(1)}t
                   </span>
                </div>
                <div className="flex justify-between gap-3">
                   <span>Volume:</span>
                   <span className="text-slate-300">{truck.currentVolume.toFixed(1)} m³</span>
                </div>
             </div>
          </div>
          
          <div className="overflow-y-auto flex-1 p-2 space-y-2 custom-scrollbar">
             {sortedManifestItems.map((item) => {
                const isHidden = item.position.z >= maxLayerHeight;
                const isHovered = hoveredId === item.id;
                
                if (isHidden) return null;

                return (
                    <div 
                        key={'list-' + item.id}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        className={`p-3 rounded-xl border text-xs transition-all cursor-pointer flex gap-3 relative group
                            ${isHovered 
                                ? 'bg-slate-800 border-indigo-500 ring-1 ring-indigo-500 shadow-xl translate-x-1 z-10' 
                                : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'}
                        `}
                    >
                        {/* Color indicator strip */}
                        <div 
                            className="w-1.5 rounded-full flex-shrink-0 self-stretch my-0.5 group-hover:scale-110 transition-transform shadow-sm" 
                            style={{ backgroundColor: item.color, boxShadow: `0 0 10px ${item.color}40` }}
                        />
                        
                        <div className="flex-1 min-w-0 flex flex-col gap-2">
                            {/* Header: Name and Position Badge */}
                            <div className="flex justify-between items-start gap-2">
                                <span className={`font-bold text-sm truncate leading-tight ${isHovered ? 'text-white' : 'text-slate-200'}`} title={item.name}>
                                    {item.name}
                                </span>
                                {item.position.z > 0 && (
                                    <span className="bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap border border-indigo-500/30 flex items-center gap-1">
                                         <Layers size={10} /> +{item.position.z.toFixed(1)}m
                                    </span>
                                )}
                            </div>
                            
                            {/* Specs Grid - Prominent Display */}
                            <div className="grid grid-cols-4 gap-2">
                                <div className="bg-slate-950/60 rounded-md p-1.5 border border-slate-700/50 flex flex-col items-center justify-center">
                                    <span className="text-[9px] uppercase font-bold text-slate-500 mb-0.5">Length</span>
                                    <span className="text-xs font-mono font-bold text-blue-100">{item.dimensions.length}</span>
                                </div>
                                <div className="bg-slate-900/60 rounded-md p-1.5 border border-slate-700/50 flex flex-col items-center justify-center">
                                    <span className="text-[9px] uppercase font-bold text-slate-500 mb-0.5">Width</span>
                                    <span className="text-xs font-mono font-bold text-blue-100">{item.dimensions.width}</span>
                                </div>
                                <div className="bg-slate-900/60 rounded-md p-1.5 border border-slate-700/50 flex flex-col items-center justify-center">
                                    <span className="text-[9px] uppercase font-bold text-slate-500 mb-0.5">Height</span>
                                    <span className="text-xs font-mono font-bold text-blue-100">{item.dimensions.height}</span>
                                </div>
                                <div className="bg-slate-900/60 rounded-md p-1.5 border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-2 h-2 bg-emerald-500/20 rounded-bl"></div>
                                    <span className="text-[9px] uppercase font-bold text-slate-500 mb-0.5">Weight</span>
                                    <span className="text-xs font-mono font-bold text-emerald-100">{item.weight}<span className="text-[9px] ml-0.5 font-normal text-emerald-400/70">kg</span></span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
             })}
             
             {visibleItems.length === 0 && (
                <div className="text-center py-10 text-slate-500 text-xs italic">
                   All items hidden by height filter.
                </div>
             )}
          </div>
       </div>
    </div>
  );
};

export default TruckVisualizer;