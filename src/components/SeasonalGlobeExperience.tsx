import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, PerspectiveCamera, Stars } from '@react-three/drei';
import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SEASON_THEMES, type Season } from '../data/seasons';
import { Hud } from './Hud';

type Planting = {
  id: string;
  position: [number, number, number];
  normal: [number, number, number];
  season: Season;
  delay: number;
  size: number;
};

const globeRadius = 1.85;
const maxPlantings = 48;

function latLngToVector(lat: number, lng: number, radius: number) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

const LAND_CLUSTERS = [
  { lat: 45, lng: -100, radius: 0.68 },
  { lat: -15, lng: -60, radius: 0.48 },
  { lat: 52, lng: 20, radius: 0.62 },
  { lat: 10, lng: 20, radius: 0.55 },
  { lat: 30, lng: 95, radius: 0.74 },
  { lat: -24, lng: 135, radius: 0.34 },
  { lat: 72, lng: -42, radius: 0.24 },
];

function isLandPoint(point: THREE.Vector3) {
  return LAND_CLUSTERS.some((cluster) => point.distanceTo(latLngToVector(cluster.lat, cluster.lng, globeRadius)) < cluster.radius);
}

function BackgroundAura({ season }: { season: Season }) {
  const current = SEASON_THEMES.find((item) => item.id === season)!;
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!mesh.current) return;
    mesh.current.rotation.z = state.clock.elapsedTime * 0.03;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 0.6) * 0.04;
    mesh.current.scale.setScalar(pulse);
  });

  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[4.8, 64, 64]} />
      <meshBasicMaterial color={current.colors.glow} transparent opacity={0.07} side={THREE.BackSide} />
    </mesh>
  );
}

function GlobeShell() {
  const cloudRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (cloudRef.current) {
      cloudRef.current.rotation.y += 0.0008;
      cloudRef.current.material.opacity = 0.17 + Math.sin(state.clock.elapsedTime * 0.3) * 0.03;
    }
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[globeRadius, 128, 128]} />
        <meshPhysicalMaterial
          color="#5f8fb2"
          roughness={0.9}
          metalness={0.02}
          clearcoat={0.28}
          clearcoatRoughness={0.6}
          emissive="#0f2737"
          emissiveIntensity={0.15}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[globeRadius + 0.018, 128, 128]} />
        <meshStandardMaterial color="#93b78e" roughness={1} metalness={0} transparent opacity={0.92} />
      </mesh>

      <mesh ref={cloudRef}>
        <sphereGeometry args={[globeRadius + 0.08, 96, 96]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PlantCluster({ planting, index }: { planting: Planting; index: number }) {
  const theme = SEASON_THEMES.find((item) => item.id === planting.season)!;
  const group = useRef<THREE.Group>(null);
  const particles = useRef<THREE.Group>(null);
  const quat = useMemo(() => {
    const normal = new THREE.Vector3(...planting.normal).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  }, [planting.normal]);

  const stems = useMemo(
    () =>
      Array.from({ length: 9 }, (_, itemIndex) => {
        const ring = itemIndex / 9;
        const angle = itemIndex * 1.97 + index * 0.3;
        const offset = new THREE.Vector3(
          Math.cos(angle) * (0.06 + ring * 0.08),
          0,
          Math.sin(angle) * (0.06 + ring * 0.08),
        );
        return {
          key: `${planting.id}-${itemIndex}`,
          offset,
          scale: 0.55 + ((itemIndex * 17) % 5) * 0.16,
          rotation: angle,
        };
      }),
    [index, planting.id],
  );

  useFrame((state) => {
    if (!group.current || !particles.current) return;
    const t = Math.max(0, state.clock.elapsedTime - planting.delay);
    const grow = THREE.MathUtils.smoothstep(t, 0, 1.7);
    const sway = Math.sin(state.clock.elapsedTime * 0.9 + index) * 0.04;
    group.current.scale.setScalar(planting.size * (0.001 + grow));
    group.current.position.set(...planting.position);
    group.current.quaternion.copy(quat);
    group.current.rotation.y = sway;

    particles.current.children.forEach((child, particleIndex) => {
      const mesh = child as THREE.Mesh;
      mesh.position.y = 0.16 + Math.sin(state.clock.elapsedTime * 0.7 + particleIndex) * 0.03 + particleIndex * 0.03;
      mesh.position.x = Math.cos(state.clock.elapsedTime * 0.4 + particleIndex) * 0.05;
      mesh.position.z = Math.sin(state.clock.elapsedTime * 0.5 + particleIndex) * 0.05;
      mesh.scale.setScalar((0.25 + grow * 0.85) * (0.8 + particleIndex * 0.06));
      (mesh.material as THREE.MeshBasicMaterial).opacity = 0.08 + grow * 0.18;
    });
  });

  return (
    <group ref={group}>
      {stems.map((stem, itemIndex) => (
        <group key={stem.key} position={stem.offset.toArray()} rotation={[0, stem.rotation, 0]}>
          <mesh position={[0, 0.12 * stem.scale, 0]}>
            <coneGeometry args={[0.022, 0.22 * stem.scale, 5]} />
            <meshStandardMaterial color={theme.colors.accent} roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.22 * stem.scale, 0]} rotation={[0.4, 0, itemIndex * 0.3]}>
            <sphereGeometry args={[0.05 * stem.scale, 8, 8]} />
            <meshStandardMaterial
              color={itemIndex % 2 === 0 ? theme.colors.soft : theme.colors.accent}
              emissive={theme.colors.glow}
              emissiveIntensity={planting.season === 'summer' ? 0.18 : 0.08}
              roughness={0.7}
            />
          </mesh>
        </group>
      ))}

      <group ref={particles}>
        {Array.from({ length: 5 }, (_, particleIndex) => (
          <mesh key={particleIndex}>
            <sphereGeometry args={[0.03, 6, 6]} />
            <meshBasicMaterial color={theme.colors.particle} transparent opacity={0.1} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Scene({ season, plantings, onPlant }: { season: Season; plantings: Planting[]; onPlant: (point: THREE.Vector3, normal: THREE.Vector3) => void; }) {
  const globeGroup = useRef<THREE.Group>(null);
  const rayPoint = useRef(new THREE.Vector3());
  const rayNormal = useRef(new THREE.Vector3());

  const handlePointerDown = useCallback((event: { point: THREE.Vector3; face?: THREE.Face | null }) => {
    event.point.normalize().multiplyScalar(globeRadius + 0.02);
    rayPoint.current.copy(event.point);
    rayNormal.current.copy(event.point).normalize();

    if (isLandPoint(rayPoint.current)) {
      onPlant(rayPoint.current, rayNormal.current);
    }
  }, [onPlant]);

  useFrame((state) => {
    if (!globeGroup.current) return;
    globeGroup.current.rotation.y += 0.0009;
    globeGroup.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.03;
  });

  return (
    <>
      <color attach="background" args={["#f3efe8"]} />
      <fog attach="fog" args={["#f3efe8", 6, 16]} />
      <ambientLight intensity={1.25} color="#fdf7f1" />
      <directionalLight position={[5, 4, 5]} intensity={2.1} color="#fff4ea" />
      <directionalLight position={[-4, -2, 3]} intensity={0.6} color="#d7ebff" />
      <PerspectiveCamera makeDefault position={[0, 0.4, 6.8]} fov={34} />
      <BackgroundAura season={season} />
      <Stars radius={12} depth={20} count={1000} factor={2} saturation={0} fade speed={0.4} />

      <Float speed={0.9} rotationIntensity={0.08} floatIntensity={0.18}>
        <group ref={globeGroup}>
          <group onPointerDown={handlePointerDown}>
            <GlobeShell />
          </group>
          {plantings.map((planting, index) => (
            <PlantCluster key={planting.id} planting={planting} index={index} />
          ))}
        </group>
      </Float>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.5}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.78}
      />
    </>
  );
}

export function SeasonalGlobeExperience() {
  const [season, setSeason] = useState<Season>('spring');
  const [plantings, setPlantings] = useState<Planting[]>([]);

  const handlePlant = useCallback((point: THREE.Vector3, normal: THREE.Vector3) => {
    setPlantings((current) => {
      const entry: Planting = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        season,
        position: [point.x, point.y, point.z],
        normal: [normal.x, normal.y, normal.z],
        delay: performance.now() / 1000,
        size: 0.75 + Math.random() * 0.45,
      };

      return [...current.slice(-(maxPlantings - 1)), entry];
    });
  }, [season]);

  return (
    <div className={`experience season-${season}`}>
      <Hud season={season} count={plantings.length} onChangeSeason={setSeason} />
      <div className="canvas-shell">
        <Canvas dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
          <Scene season={season} plantings={plantings} onPlant={handlePlant} />
        </Canvas>
      </div>
    </div>
  );
}
