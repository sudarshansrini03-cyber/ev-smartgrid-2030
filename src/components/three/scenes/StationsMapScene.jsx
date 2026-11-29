import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import RegionalGridTerrain from './RegionalGridTerrain';
import { SleekEVModel } from '../SharedModels';
import { STATIONS_DATA, getVehicleBayInfo } from '../../../data/initialData';

function RotatingSolarCanopy() {
  const panelRef = useRef();
  useFrame(({ clock }) => {
    if (panelRef.current) {
      panelRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.35;
    }
  });
  return (
    <group ref={panelRef} position={[0, 1.38, 0]}>
      <mesh rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[2.1, 0.06, 1.4]} />
        <meshStandardMaterial color="#0284C7" emissive="#F59E0B" emissiveIntensity={0.2} metalness={0.65} roughness={0.18} />
      </mesh>
      <mesh rotation={[0.25, 0, 0]} position={[0, -0.04, 0]}>
        <boxGeometry args={[2.18, 0.04, 1.48]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.25} />
      </mesh>
    </group>
  );
}

export default function StationsMapScene({
  selectedStationId,
  onSelectStation,
  vehicles = [],
  selectedVehicleId,
}) {
  return (
    <group>
      <RegionalGridTerrain />

      {STATIONS_DATA.map((st) => {
        const isSelected = selectedStationId === st.id;
        const accent = st.id === 'A' ? '#10B981' : st.id === 'B' ? '#0284C7' : '#F59E0B';

        // Fleet vehicles parked in this station hub
        const assignedVehicles = vehicles.filter(
          (v, idx) => getVehicleBayInfo(v, idx).stationId === st.id
        );

        return (
          <group
            key={st.id}
            position={[st.coords3d[0], 0.28, st.coords3d[2]]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStation(st);
            }}
          >
            {/* Base Station Pad (widened for clean multi-bay parking) */}
            <mesh position={[0, 0.05, 0]} receiveShadow castShadow>
              <boxGeometry args={[3.2, 0.1, 2.5]} />
              <meshStandardMaterial
                color={isSelected ? '#F0FDF4' : '#FFFFFF'}
                roughness={0.5}
              />
            </mesh>

            {/* Selection Highlight Border */}
            <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.72, 1.84, 36]} />
              <meshBasicMaterial color={accent} transparent opacity={isSelected ? 0.95 : 0.4} />
            </mesh>

            {/* Architectural Station Canopy / Pylon */}
            <mesh position={[-0.85, 0.65, -0.7]} castShadow>
              <boxGeometry args={[0.16, 1.25, 0.16]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.28} />
            </mesh>
            <mesh position={[0.85, 0.65, -0.7]} castShadow>
              <boxGeometry args={[0.16, 1.25, 0.16]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.28} />
            </mesh>

            {st.hasSolarRoof ? (
              <RotatingSolarCanopy />
            ) : (
              <mesh position={[0, 1.28, -0.35]} castShadow>
                <boxGeometry args={[2.35, 0.12, 1.25]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.12} />
              </mesh>
            )}

            {/* Miniature 3D Charging Stalls */}
            {[-0.8, 0, 0.8].map((sx, idx) => (
              <group key={idx} position={[sx, 0.25, -0.9]}>
                <mesh castShadow>
                  <boxGeometry args={[0.14, 0.42, 0.12]} />
                  <meshStandardMaterial color="#F1F5F9" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.12, 0.065]}>
                  <boxGeometry args={[0.08, 0.14, 0.02]} />
                  <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.8} />
                </mesh>
              </group>
            ))}

            {/* Real .GLB Supercars Parked in Assigned Bays (highlighted if active) */}
            {assignedVehicles.slice(0, 3).map((ev, slotIdx) => {
              const isOccupiedActive = ev.id === selectedVehicleId;
              const bayInfo = getVehicleBayInfo(ev);
              const totalSlots = Math.min(3, assignedVehicles.length);
              const xOffset = totalSlots === 1 ? 0 : (slotIdx - (totalSlots - 1) / 2) * 1.05;

              return (
                <group key={ev.id} position={[xOffset, 0.1, 0.42]}>
                  {/* Highlighted Bay Floor Ring for active vehicle */}
                  {isOccupiedActive && (
                    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                      <ringGeometry args={[0.42, 0.52, 32]} />
                      <meshBasicMaterial color="#0284C7" transparent opacity={0.9} />
                    </mesh>
                  )}
                  <SleekEVModel
                    soc={ev.soc}
                    isCharging={ev.status === 'Charging'}
                    modelName={ev.model}
                    scale={0.32}
                    compact={!isOccupiedActive && vehicles.indexOf(ev) >= 4}
                    rotation={[0, Math.PI / 2, 0]}
                  />
                  {isOccupiedActive && (
                    <Html position={[0, 1.05, 0]} center distanceFactor={13}>
                      <div className="pointer-events-none whitespace-nowrap rounded-lg border border-sky-300 bg-sky-600 px-2.5 py-0.5 text-center text-[10px] font-extrabold text-white shadow-md">
                        {bayInfo.bayCode} · {ev.id} ({ev.chargeRate} kW)
                      </div>
                    </Html>
                  )}
                </group>
              );
            })}

            {/* Crisp White World-Space Badge */}
            <Html position={[0, 2.25, 0]} center distanceFactor={14}>
              <button
                onClick={() => onSelectStation(st)}
                className={`group flex flex-col items-center rounded-xl border px-3 py-1.5 text-left shadow-md backdrop-blur-xl transition-all hover:scale-105 ${
                  isSelected
                    ? 'border-emerald-400 bg-white/95 ring-2 ring-emerald-500/25'
                    : 'border-slate-200/90 bg-white/85'
                }`}
              >
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span className="text-[11px] font-bold text-slate-900">
                    Station {st.id} · {st.shortName}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 whitespace-nowrap text-[10px] font-medium text-slate-600">
                  <span className="font-semibold text-emerald-600">{st.freeChargers} Free</span>
                  <span>•</span>
                  <span>Queue: {st.queue} EVs</span>
                </div>
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
