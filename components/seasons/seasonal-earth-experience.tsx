'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Season = 'spring' | 'summer' | 'autumn' | 'winter';

type Plant = {
  id: number;
  season: Season;
  lat: number;
  lon: number;
  createdAt: number;
  scale: number;
  drift: number;
};

type ProjectedPlant = Plant & {
  x: number;
  y: number;
  depth: number;
  visible: boolean;
  size: number;
};

const SEASONS: Array<{
  id: Season;
  label: string;
  hint: string;
  colors: [string, string, string];
}> = [
  {
    id: 'spring',
    label: '春',
    hint: '樱花与嫩叶轻轻苏醒',
    colors: ['#f9d7df', '#f4f0e8', '#d7e7c3'],
  },
  {
    id: 'summer',
    label: '夏',
    hint: '绿意丰盛而安静呼吸',
    colors: ['#7ecf8a', '#b9efc8', '#e8f6d8'],
  },
  {
    id: 'autumn',
    label: '秋',
    hint: '金黄暖橙缓慢成熟',
    colors: ['#f0ba68', '#d97a44', '#f7dec0'],
  },
  {
    id: 'winter',
    label: '冬',
    hint: '霜雪、雪松与克制微光',
    colors: ['#dbe7f5', '#f9fbff', '#b7cae4'],
  },
];

const SEASON_ACCENTS: Record<Season, { petal: string; leaf: string; glow: string }> = {
  spring: { petal: '#f7d8e2', leaf: '#d7e7c3', glow: 'rgba(255, 214, 226, 0.45)' },
  summer: { petal: '#8ed79a', leaf: '#69bc7b', glow: 'rgba(124, 214, 145, 0.38)' },
  autumn: { petal: '#f2b56e', leaf: '#d97945', glow: 'rgba(242, 174, 109, 0.34)' },
  winter: { petal: '#eef5ff', leaf: '#b6c9e6', glow: 'rgba(225, 237, 255, 0.42)' },
};

const GLOBE_SIZE = 540;
const GLOBE_RADIUS = 220;
const MAX_PLANTS = 48;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function rotateLon(lon: number, rotation: number) {
  return ((lon + rotation + 540) % 360) - 180;
}

function project(lat: number, lon: number, rotation: number) {
  const phi = (lat * Math.PI) / 180;
  const theta = (rotateLon(lon, rotation) * Math.PI) / 180;

  const x = Math.cos(phi) * Math.sin(theta);
  const y = Math.sin(phi);
  const z = Math.cos(phi) * Math.cos(theta);

  return {
    x: x * GLOBE_RADIUS,
    y: y * GLOBE_RADIUS,
    depth: z,
    visible: z > -0.18,
  };
}

function inverseProject(pointX: number, pointY: number, rotation: number) {
  const nx = pointX / GLOBE_RADIUS;
  const ny = pointY / GLOBE_RADIUS;
  const distance = nx * nx + ny * ny;

  if (distance > 1) return null;

  const nz = Math.sqrt(1 - distance);
  const lat = (Math.asin(ny) * 180) / Math.PI;
  const theta = Math.atan2(nx, nz);
  const lon = (theta * 180) / Math.PI - rotation;

  return {
    lat,
    lon: ((lon + 540) % 360) - 180,
  };
}

function useNow() {
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setNow(performance.now());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return now;
}

function useFloatingParticles(season: Season) {
  return useMemo(
    () =>
      Array.from({ length: 22 }, (_, index) => ({
        id: `${season}-${index}`,
        left: `${((index * 37) % 100).toFixed(1)}%`,
        top: `${((index * 19 + 13) % 100).toFixed(1)}%`,
        delay: `${(index * 0.35).toFixed(2)}s`,
        duration: `${8 + (index % 5) * 1.5}s`,
        size: 6 + (index % 4) * 4,
        opacity: 0.14 + (index % 4) * 0.04,
      })),
    [season],
  );
}

export function SeasonalEarthExperience() {
  const [season, setSeason] = useState<Season>('spring');
  const [rotation, setRotation] = useState(-24);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [activeHint, setActiveHint] = useState('在地球表面轻点一下，给世界种下一小片季节。');
  const dragState = useRef<{ x: number; rotation: number; moved: boolean } | null>(null);
  const now = useNow();
  const particles = useFloatingParticles(season);

  useEffect(() => {
    const seasonMeta = SEASONS.find((item) => item.id === season);
    if (seasonMeta) {
      setActiveHint(seasonMeta.hint);
    }
  }, [season]);

  const projectedPlants = useMemo<ProjectedPlant[]>(() => {
    return plants
      .map((plant) => {
        const projection = project(plant.lat, plant.lon, rotation);
        return {
          ...plant,
          ...projection,
          size: clamp(28 + projection.depth * 16 + plant.scale * 12, 24, 52),
        };
      })
      .sort((a, b) => a.depth - b.depth);
  }, [plants, rotation]);

  const seasonPalette = SEASONS.find((item) => item.id === season) ?? SEASONS[0];

  const plantAtPoint = (clientX: number, clientY: number, target: HTMLDivElement) => {
    const bounds = target.getBoundingClientRect();
    const localX = clientX - bounds.left - bounds.width / 2;
    const localY = clientY - bounds.top - bounds.height / 2;
    const mapped = inverseProject(localX, localY, rotation);

    if (!mapped) return;

    const newPlant: Plant = {
      id: now + Math.random(),
      season,
      lat: mapped.lat,
      lon: mapped.lon,
      createdAt: now,
      scale: 0.9 + Math.random() * 0.4,
      drift: Math.random() * 10,
    };

    setPlants((current) => [...current.slice(-MAX_PLANTS + 1), newPlant]);
    setActiveHint(`已种下${seasonPalette.label}。再点一处，世界会继续慢慢长大。`);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.7),_rgba(245,241,234,0.92)_25%,_#ece6db_50%,_#e1dbcf_100%)] text-stone-700">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.88),transparent_30%),radial-gradient(circle_at_80%_15%,rgba(255,233,214,0.42),transparent_24%),radial-gradient(circle_at_50%_100%,rgba(182,202,228,0.18),transparent_38%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-5 pb-8 pt-6 sm:px-8 lg:px-12">
        <header className="flex items-start justify-between gap-4">
          <div className="max-w-xl">
            <p className="mb-3 text-xs uppercase tracking-[0.38em] text-stone-400">Plant the Seasons</p>
            <h1 className="text-3xl font-semibold tracking-[0.06em] text-stone-700 sm:text-5xl">给地球种四季</h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-stone-500 sm:text-base">
              拖动这颗安静旋转的地球，再轻点任意一处。季节会在那里缓慢长出，像把温柔种回世界。
            </p>
          </div>

          <div className="hidden rounded-full border border-white/60 bg-white/45 px-4 py-2 text-xs text-stone-500 shadow-[0_12px_40px_rgba(166,152,133,0.12)] backdrop-blur-xl sm:block">
            {activeHint}
          </div>
        </header>

        <section className="relative flex flex-1 flex-col items-center justify-center">
          <div className="pointer-events-none absolute inset-x-0 top-[16%] h-80 bg-[radial-gradient(circle,rgba(255,255,255,0.55),transparent_58%)] blur-3xl" />

          <div
            className="relative mt-6 flex h-[min(74vh,720px)] w-full items-center justify-center"
            style={{ perspective: '1400px' }}
          >
            <div className="pointer-events-none absolute inset-0 opacity-90">
              {particles.map((particle) => (
                <span
                  key={particle.id}
                  className="absolute rounded-full bg-white/70 blur-[1px]"
                  style={{
                    left: particle.left,
                    top: particle.top,
                    width: particle.size,
                    height: particle.size,
                    opacity: particle.opacity,
                    animation: `floatParticle ${particle.duration} ease-in-out ${particle.delay} infinite`,
                  }}
                />
              ))}
            </div>

            <div className="absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(179,176,170,0.22),transparent_66%)] blur-3xl sm:h-80 sm:w-80" />
            <div className="absolute mt-[440px] h-24 w-[420px] rounded-full bg-[radial-gradient(circle,rgba(120,102,84,0.18),transparent_70%)] blur-2xl sm:mt-[500px] sm:w-[560px]" />

            <div
              className={`relative cursor-grab select-none touch-none ${isDragging ? 'scale-[1.01]' : ''}`}
              style={{ width: `min(${GLOBE_SIZE}px, 82vw)`, height: `min(${GLOBE_SIZE}px, 82vw)` }}
              onPointerDown={(event) => {
                const target = event.currentTarget;
                target.setPointerCapture(event.pointerId);
                dragState.current = { x: event.clientX, rotation, moved: false };
                setIsDragging(true);
              }}
              onPointerMove={(event) => {
                if (!dragState.current) return;
                const delta = event.clientX - dragState.current.x;
                if (Math.abs(delta) > 2) dragState.current.moved = true;
                setRotation(dragState.current.rotation + delta * 0.18);
              }}
              onPointerUp={(event) => {
                const target = event.currentTarget;
                if (dragState.current && !dragState.current.moved) {
                  plantAtPoint(event.clientX, event.clientY, target);
                }
                dragState.current = null;
                setIsDragging(false);
                target.releasePointerCapture(event.pointerId);
              }}
              onPointerLeave={() => {
                dragState.current = null;
                setIsDragging(false);
              }}
            >
              <div
                className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5),inset_0_-18px_50px_rgba(75,91,90,0.16),0_30px_90px_rgba(139,126,110,0.18)] transition-transform duration-700"
                style={{
                  background:
                    'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.88), rgba(255,255,255,0.18) 20%, transparent 36%), radial-gradient(circle at 68% 76%, rgba(147, 179, 170, 0.14), transparent 24%), linear-gradient(160deg, #a4c1c6 0%, #7fa7af 34%, #7d9589 55%, #8cb1b0 76%, #b8d2d0 100%)',
                  transform: `rotateY(${rotation}deg) rotateX(-12deg)`,
                }}
              >
                <div className="absolute inset-[7%] rounded-full bg-[radial-gradient(circle_at_40%_35%,rgba(255,255,255,0.12),transparent_24%),radial-gradient(circle_at_40%_60%,rgba(90,118,95,0.82),rgba(114,144,113,0.85)_18%,transparent_19%),radial-gradient(circle_at_60%_44%,rgba(77,106,88,0.86),rgba(114,140,107,0.92)_14%,transparent_17%),radial-gradient(circle_at_28%_52%,rgba(119,150,114,0.92),rgba(108,138,103,0.88)_18%,transparent_20%),radial-gradient(circle_at_70%_65%,rgba(101,123,89,0.85),rgba(126,145,111,0.8)_15%,transparent_18%),radial-gradient(circle_at_52%_18%,rgba(140,162,120,0.78),rgba(110,129,93,0.6)_11%,transparent_15%)] opacity-90 mix-blend-multiply" />
                <div className="absolute inset-[1.5%] rounded-full border border-white/25 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.34),transparent_28%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.1),transparent_30%)] opacity-80" />
                <div
                  className="absolute inset-[-1.2%] rounded-full border border-white/30 opacity-80"
                  style={{
                    background:
                      'radial-gradient(circle at 60% 26%, rgba(255,255,255,0.2), transparent 18%), radial-gradient(circle at 40% 56%, rgba(255,255,255,0.08), transparent 18%)',
                    transform: `rotateY(${-rotation * 0.84}deg) rotateX(8deg)`,
                    mixBlendMode: 'screen',
                  }}
                />

                {projectedPlants.map((plant) => {
                  const age = clamp((now - plant.createdAt) / 2200, 0, 1);
                  const accent = SEASON_ACCENTS[plant.season];
                  const scale = 0.35 + age * plant.scale;
                  const drift = Math.sin((now / 900) + plant.drift) * 6;

                  if (!plant.visible) return null;

                  return (
                    <div
                      key={plant.id}
                      className="absolute left-1/2 top-1/2 transition-transform duration-700"
                      style={{
                        transform: `translate3d(${plant.x}px, ${-plant.y + drift}px, 0) scale(${scale})`,
                        zIndex: Math.round((plant.depth + 1) * 100),
                        opacity: 0.16 + age * 0.84,
                      }}
                    >
                      <div
                        className="absolute left-1/2 top-1/2 rounded-full blur-xl"
                        style={{
                          width: plant.size * 1.4,
                          height: plant.size * 1.4,
                          background: accent.glow,
                          transform: 'translate(-50%, -50%)',
                        }}
                      />
                      <div className="relative" style={{ width: plant.size, height: plant.size }}>
                        <span
                          className="absolute left-1/2 top-1/2 h-[72%] w-[24%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                          style={{ background: accent.leaf, opacity: 0.78, filter: 'blur(0.4px)' }}
                        />
                        {[0, 72, 144, 216, 288].map((angle) => (
                          <span
                            key={angle}
                            className="absolute left-1/2 top-1/2 h-[46%] w-[30%] origin-bottom -translate-x-1/2 -translate-y-[85%] rounded-full"
                            style={{
                              background: accent.petal,
                              transform: `translate(-50%, -85%) rotate(${angle}deg) translateY(-16%)`,
                              boxShadow: `0 0 16px ${accent.glow}`,
                            }}
                          />
                        ))}
                        {plant.season === 'winter' ? (
                          <>
                            <span className="absolute left-1/2 top-1/2 h-[6%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90" />
                            <span className="absolute left-1/2 top-1/2 h-[70%] w-[6%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90" />
                          </>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/60 bg-white/55 px-3 py-3 shadow-[0_18px_60px_rgba(150,133,110,0.12)] backdrop-blur-xl">
            {SEASONS.map((item) => {
              const active = item.id === season;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSeason(item.id)}
                  className={`group relative overflow-hidden rounded-full px-4 py-2 text-sm transition-all duration-500 ${
                    active ? 'text-stone-700 shadow-[0_8px_24px_rgba(156,137,116,0.16)]' : 'text-stone-500 hover:text-stone-700'
                  }`}
                >
                  <span
                    className="absolute inset-0 rounded-full opacity-90 transition-opacity duration-500"
                    style={{
                      background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]}, ${item.colors[2]})`,
                      opacity: active ? 1 : 0.48,
                    }}
                  />
                  <span className="relative flex items-center gap-2">
                    <span>{item.label}</span>
                    <span className={`text-[11px] tracking-[0.2em] ${active ? 'opacity-90' : 'opacity-0 group-hover:opacity-70'}`}>
                      SEASON
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 px-6 text-center text-xs leading-6 text-stone-400 sm:hidden">{activeHint}</p>
        </section>
      </div>
    </main>
  );
}
