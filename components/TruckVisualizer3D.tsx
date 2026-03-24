import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera, Box, Text, GizmoHelper, GizmoViewport } from '@react-three/drei';
import { Truck, PlacedItem } from '../types';
import { TRUCK_DIMENSIONS } from '../constants';
import { motion } from 'framer-motion';
import { Layers, BoxSelect, Eye, EyeOff } from 'lucide-react';
import * as THREE from 'three';

interface Props {
  truck: Truck;
}

const TruckBox: React.FC<{ dimensions: typeof TRUCK_DIMENSIONS }> = ({ dimensions }) => {
  const cabWidth = 2.4;
  const cabLength = 2.5;
  const cabHeight = 2.8;
  const wheelRadius = 0.5;
  const wheelThickness = 0.3;
  const groundClearance = 0.8;
  
  return (
    <group position={[0, groundClearance, 0]}>
      {/* Truck Cab */}
      <group position={[-dimensions.length / 2 - cabLength / 2, cabHeight / 2, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[cabLength, cabHeight, cabWidth]} />
        <meshStandardMaterial 
          color="#404040" 
          roughness={0.6} 
          metalness={0.3}
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(cabLength, cabHeight, cabWidth)]} />
        <lineBasicMaterial color="#525252" depthTest={true} />
      </lineSegments>
        
        {/* Windshield */}
        <mesh position={[-cabLength / 2 + 0.1, cabHeight / 4, 0]}>
          <boxGeometry args={[0.1, cabHeight / 2, cabWidth * 0.8]} />
          <meshStandardMaterial color="#1a1a1a" transparent opacity={0.6} />
        </mesh>
        
        {/* Front Bumper */}
        <mesh position={[-cabLength / 2 - 0.2, -cabHeight / 2 + 0.3, 0]}>
          <boxGeometry args={[0.3, 0.4, cabWidth]} />
          <meshStandardMaterial color="#262626" />
        </mesh>
      </group>

      {/* Trailer/Container Body */}
      <group position={[0, dimensions.height / 2, 0]}>
        {/* Main container */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[dimensions.length, dimensions.height, dimensions.width]} />
          <meshStandardMaterial 
            color="#525252" 
            transparent 
            opacity={0.2} 
            side={THREE.DoubleSide}
            roughness={0.7}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>
        
        {/* Container edges */}
        <lineSegments renderOrder={1000}>
          <edgesGeometry args={[new THREE.BoxGeometry(dimensions.length, dimensions.height, dimensions.width)]} />
          <lineBasicMaterial color="#737373" linewidth={2} depthTest={true} />
        </lineSegments>
        
        {/* Container ribs (vertical lines for realism) */}
        {Array.from({ length: 8 }).map((_, i) => {
          const x = -dimensions.length / 2 + (i + 1) * (dimensions.length / 9);
          return (
            <group key={i}>
              <mesh position={[x, 0, dimensions.width / 2]}>
                <boxGeometry args={[0.05, dimensions.height, 0.05]} />
                <meshStandardMaterial color="#595959" />
              </mesh>
              <mesh position={[x, 0, -dimensions.width / 2]}>
                <boxGeometry args={[0.05, dimensions.height, 0.05]} />
                <meshStandardMaterial color="#595959" />
              </mesh>
            </group>
          );
        })}
        
        {/* Back door handles */}
        <mesh position={[dimensions.length / 2, 0, dimensions.width / 4]}>
          <boxGeometry args={[0.1, dimensions.height * 0.8, 0.05]} />
          <meshStandardMaterial color="#404040" />
        </mesh>
        <mesh position={[dimensions.length / 2, 0, -dimensions.width / 4]}>
          <boxGeometry args={[0.1, dimensions.height * 0.8, 0.05]} />
          <meshStandardMaterial color="#404040" />
        </mesh>
      </group>

      {/* Wheels - Front (Cab) */}
      <group position={[-dimensions.length / 2 - cabLength / 2, wheelRadius - groundClearance, 0]}>
        {/* Left front wheel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, cabWidth / 2 + wheelThickness / 2]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        {/* Right front wheel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -cabWidth / 2 - wheelThickness / 2]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
      </group>

      {/* Wheels - Rear (Trailer) - Double wheels */}
      <group position={[dimensions.length / 2 - 2, wheelRadius - groundClearance, 0]}>
        {/* Left rear wheels (double) */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, dimensions.width / 2 + wheelThickness / 2]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, dimensions.width / 2 + wheelThickness * 1.8]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        {/* Right rear wheels (double) */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -dimensions.width / 2 - wheelThickness / 2]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -dimensions.width / 2 - wheelThickness * 1.8]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
      </group>

      {/* Chassis/Frame */}
      <mesh position={[0, wheelRadius / 2 - groundClearance, 0]}>
        <boxGeometry args={[dimensions.length + cabLength, 0.2, 0.8]} />
        <meshStandardMaterial color="#262626" />
      </mesh>

      {/* Floor grid inside container for reference */}
      <gridHelper
        args={[Math.max(dimensions.length, dimensions.width), 10, '#404040', '#262626']}
        position={[0, 0.01 - groundClearance, 0]}
      />
    </group>
  );
};

const CargoBox: React.FC<{ 
  item: PlacedItem; 
  isHovered: boolean; 
  onHover: (id: string | null) => void;
  visible: boolean;
}> = ({ item, isHovered, onHover, visible }) => {
  if (!visible) return null;

  const groundClearance = 0.8;
  const posX = item.position.y - (TRUCK_DIMENSIONS.length / 2) + (item.dimensions.length / 2);
  const posY = item.position.z + (item.dimensions.height / 2) + groundClearance;
  const posZ = -(item.position.x - (TRUCK_DIMENSIONS.width / 2) + (item.dimensions.width / 2));

  const meshRef = React.useRef<THREE.Mesh>(null);

  return (
    <group position={[posX, posY, posZ]}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(item.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
        }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[item.dimensions.length, item.dimensions.height, item.dimensions.width]} />
        <meshStandardMaterial 
          color={item.color} 
          transparent 
          opacity={isHovered ? 0.95 : 0.85}
          roughness={0.5}
          metalness={0.1}
          emissive={isHovered ? item.color : '#000000'}
          emissiveIntensity={isHovered ? 0.4 : 0}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
      
      <lineSegments renderOrder={999} raycast={() => null}>
        <edgesGeometry args={[new THREE.BoxGeometry(item.dimensions.length, item.dimensions.height, item.dimensions.width)]} />
        <lineBasicMaterial 
          color={isHovered ? '#ffffff' : '#404040'} 
          transparent 
          opacity={isHovered ? 1 : 0.4} 
          depthTest={true}
        />
      </lineSegments>
      
      {isHovered && (
        <Text
          position={[0, item.dimensions.height / 2 + 0.6, 0]}
          fontSize={0.3}
          color="#ffffff"
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.03}
          outlineColor="#000000"
          raycast={() => null}
          renderOrder={10000}
          depthTest={false}
          material-depthWrite={false}
        >
          {item.name}
        </Text>
      )}
    </group>
  );
};

const TruckVisualizer3D: React.FC<Props> = ({ truck }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [maxLayerHeight, setMaxLayerHeight] = useState<number>(TRUCK_DIMENSIONS.height);
  const [show3D, setShow3D] = useState(true);
  
  const visibleItems = truck.items.filter(i => i.position.z < maxLayerHeight);
  
  const sortedManifestItems = [...truck.items].sort((a, b) => {
    if (Math.abs(a.position.z - b.position.z) > 0.1) return a.position.z - b.position.z; 
    return a.position.y - b.position.y;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden shadow-sm flex flex-col lg:flex-row transition-all duration-300 hover:shadow-lg hover:border-neutral-700"
    >
      <div className="p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-neutral-800 flex-1 flex flex-col min-w-0">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <span className="bg-neutral-700 text-xs px-2 py-0.5 rounded text-white">#{truck.id}</span>
              Standard Trailer
            </h3>
            <p className="text-xs text-neutral-400 mt-1 flex items-center gap-1">
              <BoxSelect size={12}/> {truck.items.length} items loaded
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShow3D(!show3D)}
              className="flex items-center gap-2 px-3 py-2 bg-neutral-950/50 rounded-lg border border-neutral-800 hover:bg-neutral-900 transition-colors text-sm"
            >
              {show3D ? <Eye size={16} /> : <EyeOff size={16} />}
              {show3D ? '3D View' : '2D View'}
            </button>
            
            <div className="flex items-center gap-3 bg-neutral-950/50 px-4 py-2 rounded-lg border border-neutral-800 w-full md:w-auto">
              <Layers size={16} className="text-neutral-400 flex-shrink-0"/>
              <div className="flex flex-col w-full md:w-48">
                <div className="flex justify-between text-[10px] text-neutral-400 uppercase tracking-wider mb-1">
                  <span>Floor</span>
                  <span>Height ({maxLayerHeight.toFixed(1)}m)</span>
                </div>
                <input 
                  type="range" 
                  min="0.1" 
                  max={TRUCK_DIMENSIONS.height} 
                  step="0.1" 
                  value={maxLayerHeight}
                  onChange={(e) => setMaxLayerHeight(parseFloat(e.target.value))}
                  className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-neutral-600"
                />
              </div>
            </div>
          </div>
        </div>

        {show3D ? (
          <div className="w-full h-[600px] bg-neutral-950/30 rounded-lg border border-dashed border-neutral-800/50 overflow-hidden">
            <Canvas 
              shadows 
              dpr={[1, 2]} 
              gl={{ 
                antialias: true,
                alpha: false,
                depth: true,
                stencil: false,
                powerPreference: 'high-performance',
              }}
            >
              <PerspectiveCamera makeDefault position={[-20, 8, 20]} fov={50} near={0.1} far={1000} />
              <OrbitControls 
                enableDamping 
                dampingFactor={0.05}
                minDistance={8}
                maxDistance={60}
                maxPolarAngle={Math.PI / 2.1}
                target={[-2, TRUCK_DIMENSIONS.height / 2, 0]}
              />
              
              <color attach="background" args={['#0a0a0a']} />
              <fog attach="fog" args={['#0a0a0a', 30, 80]} />
              
              <ambientLight intensity={0.5} />
              <directionalLight 
                position={[20, 20, 10]} 
                intensity={1.2} 
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-left={-15}
                shadow-camera-right={15}
                shadow-camera-top={15}
                shadow-camera-bottom={-15}
              />
              <hemisphereLight args={['#ffffff', '#404040', 0.3]} />
              <pointLight position={[-10, 10, -10]} intensity={0.3} color="#d4d4d4" />
              
              <Grid
                args={[30, 30]}
                cellSize={1}
                cellThickness={0.6}
                cellColor="#404040"
                sectionSize={5}
                sectionThickness={1.2}
                sectionColor="#525252"
                fadeDistance={40}
                fadeStrength={1}
                followCamera={false}
                infiniteGrid
              />
              
              <TruckBox dimensions={TRUCK_DIMENSIONS} />
              
              {visibleItems.map((item) => (
                <CargoBox
                  key={item.id}
                  item={item}
                  isHovered={hoveredId === item.id}
                  onHover={setHoveredId}
                  visible={true}
                />
              ))}
              
              <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
                <GizmoViewport 
                  axisColors={['#737373', '#737373', '#737373']}
                  labelColor="#a3a3a3"
                />
              </GizmoHelper>
            </Canvas>
          </div>
        ) : (
          <div className="text-center py-20 text-neutral-400">
            <p>2D view coming soon... Toggle 3D view to see the truck loading visualization.</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-4 md:gap-6 text-xs text-neutral-500 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-neutral-950 border border-neutral-700"></div> Empty Space
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-neutral-600 opacity-90 rounded-sm"></div> Cargo Item
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-neutral-500 opacity-90 rounded-sm border border-white/20"></div> Highlighted
          </div>
        </div>
      </div>

      <div className="w-full lg:w-80 xl:w-96 bg-neutral-950 flex flex-col h-[600px] lg:h-auto border-t lg:border-t-0 border-neutral-800 shrink-0">
        <div className="p-4 border-b border-neutral-800 bg-neutral-900/80 backdrop-blur flex justify-between items-center sticky top-0 z-10">
          <div>
            <h4 className="font-semibold text-neutral-200 text-sm">Cargo Manifest</h4>
            <p className="text-[10px] text-neutral-500">Sorted bottom-to-top</p>
          </div>
          <div className="text-right text-[10px] text-neutral-400 bg-neutral-950/50 px-2 py-1 rounded border border-neutral-900">
            <div className="flex justify-between gap-3">
              <span>Weight:</span>
              <span className={truck.totalWeight > 22000 ? "text-red-400 font-bold" : "text-green-400"}>
                {(truck.totalWeight/1000).toFixed(1)}t
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Volume:</span>
              <span className="text-neutral-300">{truck.currentVolume.toFixed(1)} m³</span>
            </div>
          </div>
        </div>
        
        <div className="overflow-y-auto flex-1 p-2 space-y-2 custom-scrollbar">
          {sortedManifestItems.map((item) => {
            const isHidden = item.position.z >= maxLayerHeight;
            const isHovered = hoveredId === item.id;
            
            if (isHidden) return null;

            return (
              <motion.div 
                key={'list-' + item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`p-3 rounded-xl border text-xs transition-all cursor-pointer flex gap-3 relative group
                  ${isHovered 
                    ? 'bg-neutral-900 border-neutral-600 ring-1 ring-neutral-600 shadow-xl translate-x-1 z-10' 
                    : 'bg-neutral-900/40 border-neutral-800/50 hover:bg-neutral-900 hover:border-neutral-700'}
                `}
              >
                <div 
                  className="w-1.5 rounded-full flex-shrink-0 self-stretch my-0.5 group-hover:scale-110 transition-transform shadow-sm" 
                  style={{ backgroundColor: item.color, boxShadow: `0 0 10px ${item.color}40` }}
                />
                
                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className={`font-bold text-sm truncate leading-tight ${isHovered ? 'text-white' : 'text-neutral-200'}`} title={item.name}>
                      {item.name}
                    </span>
                    {item.position.z > 0 && (
                      <span className="bg-neutral-700/20 text-neutral-300 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap border border-neutral-700/30 flex items-center gap-1">
                        <Layers size={10} /> +{item.position.z.toFixed(1)}m
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2">
                    <div className="bg-neutral-950/60 rounded-md p-1.5 border border-neutral-800/50 flex flex-col items-center justify-center">
                      <span className="text-[9px] uppercase font-bold text-neutral-500 mb-0.5">Length</span>
                      <span className="text-xs font-mono font-bold text-neutral-100">{item.dimensions.length}</span>
                    </div>
                    <div className="bg-neutral-950/60 rounded-md p-1.5 border border-neutral-800/50 flex flex-col items-center justify-center">
                      <span className="text-[9px] uppercase font-bold text-neutral-500 mb-0.5">Width</span>
                      <span className="text-xs font-mono font-bold text-neutral-100">{item.dimensions.width}</span>
                    </div>
                    <div className="bg-neutral-950/60 rounded-md p-1.5 border border-neutral-800/50 flex flex-col items-center justify-center">
                      <span className="text-[9px] uppercase font-bold text-neutral-500 mb-0.5">Height</span>
                      <span className="text-xs font-mono font-bold text-neutral-100">{item.dimensions.height}</span>
                    </div>
                    <div className="bg-neutral-950/60 rounded-md p-1.5 border border-neutral-800/50 flex flex-col items-center justify-center relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-2 h-2 bg-neutral-700/20 rounded-bl"></div>
                      <span className="text-[9px] uppercase font-bold text-neutral-500 mb-0.5">Weight</span>
                      <span className="text-xs font-mono font-bold text-emerald-100">{item.weight}<span className="text-[9px] ml-0.5 font-normal text-emerald-400/70">kg</span></span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
          
          {visibleItems.length === 0 && (
            <div className="text-center py-10 text-neutral-500 text-xs italic">
              All items hidden by height filter.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TruckVisualizer3D;
