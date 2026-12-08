import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import gsap from 'gsap';
import {
  AcabamentoCarcaca,
  Hotspot3D,
  HotspotCamada,
  NovaPecaCatalogo,
  PecaCatalogo,
} from '@/types/pecas3d';

const SCALE = 1 / 200; // Escala real exata: 1 unidade Three.js = 200 mm

export interface Peca3DViewerProps {
  peca: NovaPecaCatalogo | PecaCatalogo;
  exploded?: boolean;
  showingRear?: boolean;
  bassPlaying?: boolean;
  showHotspots?: boolean;
  resetCamCounter?: number;
  scrollProgress?: number | null; // 0..1 no modo Estúdio Fullscreen
  onSelectHotspot?: (hotspot: Hotspot3D) => void;
  onBassEnergy?: (energy: number) => void;
  className?: string;
}

interface ProjectedHotspot {
  index: number;
  x: number;
  y: number;
  visible: boolean;
  hotspot: Hotspot3D;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function safeHex(hex: string | undefined, fallback: string): string {
  if (!hex) return fallback;
  const cleaned = hex.trim();
  return /^#[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned : fallback;
}

function createFrontConeTexture(
  corCone: string,
  corCalota: string,
  marca: string,
  isSnake: boolean
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = safeHex(corCone, '#15171b');
  ctx.fillRect(0, 0, size, size);

  // Micro-fibras de celulose prensada
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const ang = Math.random() * Math.PI * 2;
    const len = 3 + Math.random() * 9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.32)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // 3 Anéis estruturais concêntricos
  [245, 315, 385].forEach((r) => {
    ctx.beginPath();
    ctx.arc(512, 512, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.62)';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(512, 512, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // Calota Central (Dust Cap)
  const capColor = safeHex(corCalota, '#14161b');
  const capGrad = ctx.createRadialGradient(475, 465, 18, 512, 512, 168);
  capGrad.addColorStop(0, '#333842');
  capGrad.addColorStop(0.55, capColor);
  capGrad.addColorStop(1, '#090a0d');
  ctx.beginPath();
  ctx.arc(512, 512, 168, 0, Math.PI * 2);
  ctx.fillStyle = capGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(512, 512, 168, 0, Math.PI * 2);
  ctx.strokeStyle = '#07080a';
  ctx.lineWidth = 8;
  ctx.stroke();

  const brandText = (marca || 'PRO AUDIO').toUpperCase().split(' ')[0].slice(0, 10);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '900 42px Rajdhani, Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(brandText, 512, isSnake ? 438 : 505);

  if (isSnake) {
    ctx.save();
    ctx.translate(512, 535);
    ctx.strokeStyle = '#cbd5e1';
    ctx.fillStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.bezierCurveTo(-48, -58, -52, -12, -16, 12);
    ctx.bezierCurveTo(-34, 34, 38, 42, 12, 68);
    ctx.bezierCurveTo(-24, 78, -42, 56, -12, 46);
    ctx.bezierCurveTo(32, 32, 48, -14, 16, -42);
    ctx.bezierCurveTo(36, -56, 22, -72, 0, -68);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-8, -54, 3.5, 0, Math.PI * 2);
    ctx.arc(8, -54, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#ef4444';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('HIGH PERFORMANCE', 512, 542);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createRearMagnetTexture(
  marca: string,
  nome: string,
  impedancia: string,
  potenciaRms: number
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0b0d10';
  ctx.fillRect(0, 0, size, size);

  // Malha Hexagonal (Colmeia)
  const hexR = 24;
  const hexH = Math.sqrt(3) * hexR;
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 2.4;

  for (let row = -1; row < size / hexH + 2; row++) {
    for (let col = -1; col < size / (hexR * 1.5) + 2; col++) {
      const cx = col * hexR * 1.5;
      const cy = row * hexH + (col % 2 === 0 ? 0 : hexH / 2);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = cx + hexR * 0.9 * Math.cos(a);
        const py = cy + hexR * 0.9 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = (row + col) % 3 === 0 ? '#18181b' : '#111215';
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.beginPath();
  ctx.arc(512, 512, 495, 0, Math.PI * 2);
  ctx.strokeStyle = '#090a0d';
  ctx.lineWidth = 36;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(512, 512, 165, 0, Math.PI * 2);
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 14;
  ctx.stroke();

  const brandTop = (marca || 'PRO AUDIO').toUpperCase().split(' ')[0].slice(0, 12);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 76px Rajdhani, Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(brandTop, 512, 232);

  ctx.fillStyle = '#ef4444';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.fillText('HIGH PERFORMANCE LOUDSPEAKERS', 512, 264);

  const modelClean = (nome || 'SUBWOOFER').toUpperCase();
  const words = modelClean.split(' ');
  const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ').slice(0, 18);
  const line2 = words.slice(Math.ceil(words.length / 2)).join(' ').slice(0, 18);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 46px Rajdhani, Inter, sans-serif';
  ctx.fillText(line1, 512, 792);

  if (line2) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 62px Rajdhani, Inter, sans-serif';
    ctx.fillText(line2, 512, 858);
  }

  // Detalhes técnicos lado direito
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(795, 485, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(835, 485, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 22px monospace';
  ctx.fillText((impedancia || '4 OHMS').toUpperCase(), 815, 535);
  ctx.fillText(`${Math.round(potenciaRms || 1000)}W RMS`, 815, 565);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createVoiceCoilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#451a03';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 230; y < 500; y += 4) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 4);
    grad.addColorStop(0, '#9a3412');
    grad.addColorStop(0.5, '#fb923c');
    grad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 512, 3.2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBasketMaterial(corHex: string, acabamento: AcabamentoCarcaca): THREE.MeshPhysicalMaterial {
  const color = new THREE.Color(safeHex(corHex, '#f4f7fb'));
  switch (acabamento) {
    case 'aluminio_escovado':
      return new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.24,
        metalness: 0.88,
        clearcoat: 0.45,
        clearcoatRoughness: 0.14,
      });
    case 'epoxi_fosco':
      return new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.56,
        metalness: 0.1,
        clearcoat: 0.18,
        clearcoatRoughness: 0.4,
      });
    case 'texturizado_industrial':
      return new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.78,
        metalness: 0.18,
        clearcoat: 0.08,
      });
    case 'epoxi_brilhante':
    default:
      return new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.16,
        metalness: 0.12,
        clearcoat: 0.95,
        clearcoatRoughness: 0.06,
      });
  }
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      });
    }
  });
  while (group.children.length > 0) {
    group.remove(group.children[0]);
  }
}

export function Peca3DViewer({
  peca,
  exploded = false,
  showingRear = false,
  bassPlaying = false,
  showHotspots = true,
  resetCamCounter = 0,
  scrollProgress = null,
  onSelectHotspot,
  onBassEnergy,
  className = '',
}: Peca3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [projectedSpots, setProjectedSpots] = useState<ProjectedHotspot[]>([]);

  // Refs internas do engine Three.js
  const engineRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    composer: EffectComposer;
    controls: OrbitControls;
    speakerRoot: THREE.Group;
    layerConeGroup: THREE.Group;
    layerCoilGroup: THREE.Group;
    layerBasketGroup: THREE.Group;
    layerMotorGroup: THREE.Group;
    hotspotAnchors: Record<HotspotCamada, { pos: THREE.Vector3; cam: { x: number; y: number; z: number } }>;
    explodedRef: boolean;
    bassEnergy: number;
    xmaxUnits: number;
    scrollProgress: number | null;
    userDragging: boolean;
    hotspotsData: Hotspot3D[];
    showHotspots: boolean;
  } | null>(null);

  const audioRef = useRef<{ ctx: AudioContext | null; interval: number | null }>({
    ctx: null,
    interval: null,
  });

  const onBassEnergyRef = useRef(onBassEnergy);
  onBassEnergyRef.current = onBassEnergy;

  // 1. Inicialização única da cena Three.js (HDRI, Composer, Luzes, Loop)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090c12);
    scene.fog = new THREE.FogExp2(0x090c12, 0.048);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(2.35, 0.65, 3.15);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // RoomEnvironment HDRI
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    (scene as unknown as { environmentIntensity?: number }).environmentIntensity = 0.95;

    // EffectComposer + UnrealBloomPass + OutputPass
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.16,
      0.4,
      0.92
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.35;
    controls.maxDistance = 6.8;

    // Luzes de Estúdio
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    scene.add(keyLight);

    const rimLightCool = new THREE.SpotLight(0x38bdf8, 2.8, 15, Math.PI / 4, 0.5);
    rimLightCool.position.set(-4.5, 3.5, -3.5);
    scene.add(rimLightCool);

    const rimLightWarm = new THREE.PointLight(0xf43f5e, 1.4, 12);
    rimLightWarm.position.set(4.2, -2.0, -3.0);
    scene.add(rimLightWarm);

    // Pedestal de Estúdio Escuro
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.4, 0.08, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b0f19,
        roughness: 0.22,
        metalness: 0.7,
        clearcoat: 0.5,
      })
    );
    floor.position.y = -1.45;
    floor.receiveShadow = true;
    scene.add(floor);

    const speakerRoot = new THREE.Group();
    const layerConeGroup = new THREE.Group();
    const layerCoilGroup = new THREE.Group();
    const layerBasketGroup = new THREE.Group();
    const layerMotorGroup = new THREE.Group();
    speakerRoot.add(layerConeGroup, layerCoilGroup, layerBasketGroup, layerMotorGroup);
    scene.add(speakerRoot);

    const defaultAnchors: Record<
      HotspotCamada,
      { pos: THREE.Vector3; cam: { x: number; y: number; z: number } }
    > = {
      cone: { pos: new THREE.Vector3(0.45, 0.35, 0.34), cam: { x: 0.65, y: 0.4, z: 2.35 } },
      coil: { pos: new THREE.Vector3(-0.24, 0.08, -0.04), cam: { x: -1.8, y: 0.5, z: 1.6 } },
      basket: { pos: new THREE.Vector3(-0.68, -0.45, 0.18), cam: { x: -1.95, y: -0.6, z: 1.4 } },
      motor: { pos: new THREE.Vector3(0.0, -0.25, -0.39), cam: { x: -0.9, y: -0.3, z: -2.2 } },
    };

    engineRef.current = {
      scene,
      camera,
      renderer,
      composer,
      controls,
      speakerRoot,
      layerConeGroup,
      layerCoilGroup,
      layerBasketGroup,
      layerMotorGroup,
      hotspotAnchors: defaultAnchors,
      explodedRef: false,
      bassEnergy: 0,
      xmaxUnits: 0.055,
      scrollProgress: null,
      userDragging: false,
      hotspotsData: [],
      showHotspots: true,
    };

    controls.addEventListener('start', () => {
      if (engineRef.current) engineRef.current.userDragging = true;
    });
    controls.addEventListener('end', () => {
      if (engineRef.current) engineRef.current.userDragging = false;
    });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    const tempV = new THREE.Vector3();
    let rafId = 0;
    let frameTick = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const eng = engineRef.current;
      if (!eng) return;

      const elapsed = clock.getElapsedTime();
      eng.bassEnergy *= 0.89;

      if (onBassEnergyRef.current && frameTick % 2 === 0) {
        onBassEnergyRef.current(eng.bassEnergy);
      }

      // Excursão proporcional ao xmax_mm real (1 unidade = 200mm)
      const xmaxOffset = eng.bassEnergy * eng.xmaxUnits * Math.sin(elapsed * 44);
      const targetConeZ = eng.explodedRef ? 0.72 : 0;
      const targetCoilZ = eng.explodedRef ? 0.28 : 0;

      // Mantém suavidade quando explodido ou em repouso + adiciona excursão
      if (eng.bassEnergy > 0.005) {
        eng.layerConeGroup.position.z = targetConeZ + xmaxOffset;
        eng.layerCoilGroup.position.z = targetCoilZ + xmaxOffset;
      }

      // Flutuação leve de estúdio
      eng.speakerRoot.rotation.y = Math.sin(elapsed * 0.45) * 0.075;

      controls.update();
      composer.render();

      // Projetar hotspots a ~30fps para não sobrecarregar React
      frameTick++;
      if (eng.showHotspots && eng.hotspotsData.length > 0 && frameTick % 2 === 0) {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        const layerMap: Record<HotspotCamada, THREE.Group> = {
          cone: eng.layerConeGroup,
          coil: eng.layerCoilGroup,
          basket: eng.layerBasketGroup,
          motor: eng.layerMotorGroup,
        };

        const nextSpots: ProjectedHotspot[] = eng.hotspotsData.map((hs, index) => {
          const anchor = eng.hotspotAnchors[hs.camada] || eng.hotspotAnchors.cone;
          const parentGroup = layerMap[hs.camada] || eng.layerConeGroup;
          tempV.copy(anchor.pos);
          parentGroup.localToWorld(tempV);
          tempV.project(camera);

          const visible = tempV.z <= 1 && tempV.x >= -1.05 && tempV.x <= 1.05 && tempV.y >= -1.05 && tempV.y <= 1.05;
          return {
            index,
            x: (tempV.x * 0.5 + 0.5) * w,
            y: (tempV.y * -0.5 + 0.5) * h,
            visible,
            hotspot: hs,
          };
        });
        setProjectedSpots(nextSpots);
      } else if (!eng.showHotspots && frameTick % 15 === 0) {
        setProjectedSpots([]);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      roomEnv.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, []);

  // 2. Reconstrução Paramétrica da Peça 3D sempre que `peca` muda (escala 1u = 200mm)
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    const {
      layerConeGroup,
      layerCoilGroup,
      layerBasketGroup,
      layerMotorGroup,
    } = eng;

    disposeGroup(layerConeGroup);
    disposeGroup(layerCoilGroup);
    disposeGroup(layerBasketGroup);
    disposeGroup(layerMotorGroup);

    const cad = peca.dimensoes_cad;
    const ts = peca.parametros_ts;
    const ap = peca.aparencia_3d;

    // Clamp seguro nas dimensões para evitar geometrias degeneradas durante digitação no formulário
    const extMm = clamp(Number(cad.diametro_externo_mm) || 394, 80, 700);
    const cutMm = clamp(Number(cad.diametro_corte_mm) || extMm * 0.91, 60, extMm - 6);
    const depthMm = clamp(Number(cad.profundidade_mm) || 175, 50, 420);
    const magMm = clamp(Number(cad.ima_diametro_mm) || 220, 60, extMm * 0.85);
    const coilMm = clamp(Number(cad.bobina_mm) || 99, 25, magMm * 0.72);
    const xmaxMm = clamp(Number(cad.xmax_mm) || 11, 0.5, 45);

    const outerR = (extMm / 2) * SCALE;
    const cutoutR = (cutMm / 2) * SCALE;
    const totalDepth = depthMm * SCALE;
    const magR = (magMm / 2) * SCALE;
    const coilR = (coilMm / 2) * SCALE;

    eng.xmaxUnits = xmaxMm * SCALE;
    eng.hotspotsData = peca.hotspots || [];
    eng.showHotspots = showHotspots;

    const frontZ = totalDepth * 0.48;
    const rearZ = -totalDepth * 0.52;

    const matBasket = buildBasketMaterial(ap.cor_carcaca, ap.acabamento_carcaca);
    const matFerrite = new THREE.MeshPhysicalMaterial({
      color: 0x16181d,
      roughness: 0.42,
      metalness: 0.25,
      clearcoat: 0.2,
    });
    const matSteel = new THREE.MeshPhysicalMaterial({
      color: 0x262930,
      roughness: 0.24,
      metalness: 0.88,
      clearcoat: 0.4,
    });
    const matSurround = new THREE.MeshStandardMaterial({
      color: 0x121418,
      roughness: 0.52,
      metalness: 0.08,
    });

    const isSnake = `${peca.marca} ${peca.nome}`.toLowerCase().includes('snake');
    const frontConeTex = createFrontConeTexture(ap.cor_cone, ap.cor_calota, peca.marca, isSnake);
    const rearMagnetTex = createRearMagnetTexture(
      peca.marca,
      peca.nome,
      ts.impedancia,
      ts.potencia_rms
    );
    const coilTex = createVoiceCoilTexture();

    if (peca.categoria === 'subwoofer' || peca.categoria === 'medio_grave') {
      const flangeR = outerR * 0.97;
      const midRingR = cutoutR * 0.985;
      const neckR = clamp(magR * 0.84, coilR * 1.35, midRingR * 0.72);
      const coneTopR = cutoutR * 0.92;
      const coneBottomR = coilR * 1.03;
      const coneHeight = clamp(totalDepth * 0.38, 0.16, 0.55);

      // --- CAMADA 1: CONE + SUSPENSÃO + GASKET + CALOTA ---
      const gasket = new THREE.Mesh(
        new THREE.TorusGeometry(flangeR, clamp(outerR * 0.032, 0.018, 0.042), 16, 64),
        matSurround
      );
      gasket.position.z = frontZ + 0.025;
      layerConeGroup.add(gasket);

      const numWaves = peca.categoria === 'subwoofer' ? 3 : 2;
      for (let w = 0; w < numWaves; w++) {
        const waveR = flangeR - outerR * (0.045 + w * 0.036);
        const wave = new THREE.Mesh(
          new THREE.TorusGeometry(waveR, clamp(outerR * 0.02, 0.012, 0.026), 16, 64),
          matSurround
        );
        wave.position.z = frontZ + 0.01 - w * 0.008;
        layerConeGroup.add(wave);
      }

      const coneGeo = new THREE.CylinderGeometry(coneTopR, coneBottomR, coneHeight, 64, 1, true);
      const posAttr = coneGeo.attributes.position;
      const uvAttr = coneGeo.attributes.uv;
      const uvSpan = coneTopR * 2.08;
      for (let i = 0; i < posAttr.count; i++) {
        uvAttr.setXY(i, posAttr.getX(i) / uvSpan + 0.5, 0.5 - posAttr.getZ(i) / uvSpan);
      }

      const coneMesh = new THREE.Mesh(
        coneGeo,
        new THREE.MeshStandardMaterial({
          map: frontConeTex,
          roughness: 0.58,
          side: THREE.DoubleSide,
        })
      );
      coneMesh.rotation.x = Math.PI / 2;
      coneMesh.position.z = frontZ - coneHeight * 0.52;
      coneMesh.castShadow = true;
      layerConeGroup.add(coneMesh);

      const capRadius = clamp(coilR * 1.15, 0.12, coneTopR * 0.42);
      const capGeo = new THREE.SphereGeometry(capRadius, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
      const capPos = capGeo.attributes.position;
      const capUv = capGeo.attributes.uv;
      for (let i = 0; i < capPos.count; i++) {
        capUv.setXY(i, capPos.getX(i) / uvSpan + 0.5, 0.5 - capPos.getZ(i) / uvSpan);
      }

      const dustCap = new THREE.Mesh(
        capGeo,
        new THREE.MeshPhysicalMaterial({
          map: frontConeTex,
          roughness: 0.34,
          clearcoat: 0.35,
        })
      );
      dustCap.rotation.x = Math.PI / 2;
      dustCap.position.z = frontZ - coneHeight - capRadius * 0.42;
      layerConeGroup.add(dustCap);

      // --- CAMADA 2: BOBINA + CENTRAGEM (SPIDER) ---
      const spiderZ = frontZ - coneHeight - 0.04;
      const spider = new THREE.Mesh(
        new THREE.RingGeometry(coilR * 1.02, Math.max(coilR * 1.65, neckR * 0.96), 48, 4),
        new THREE.MeshStandardMaterial({
          color: 0xb45309,
          roughness: 0.75,
          side: THREE.DoubleSide,
        })
      );
      spider.position.z = spiderZ;
      layerCoilGroup.add(spider);

      const coilH = clamp(totalDepth * 0.32, 0.14, 0.38);
      const coil = new THREE.Mesh(
        new THREE.CylinderGeometry(coilR, coilR, coilH, 48, 1, true),
        new THREE.MeshStandardMaterial({
          map: coilTex,
          roughness: 0.35,
          metalness: 0.65,
          side: THREE.DoubleSide,
        })
      );
      coil.rotation.x = Math.PI / 2;
      coil.position.z = spiderZ - coilH * 0.42;
      layerCoilGroup.add(coil);

      // --- CAMADA 3: CARCAÇA PARAMÉTRICA + N HASTES DUPLAS + BORNES ---
      const flange = new THREE.Mesh(
        new THREE.TorusGeometry(flangeR, clamp(outerR * 0.036, 0.02, 0.044), 16, 64),
        matBasket
      );
      flange.position.z = frontZ;
      flange.castShadow = true;
      layerBasketGroup.add(flange);

      const holeMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.08, 16), holeMat);
        hole.rotation.x = Math.PI / 2;
        hole.position.set(Math.cos(ang) * flangeR, Math.sin(ang) * flangeR, frontZ);
        layerBasketGroup.add(hole);
      }

      const midRingZ = frontZ - 0.07;
      const midRing = new THREE.Mesh(
        new THREE.TorusGeometry(midRingR, clamp(outerR * 0.034, 0.018, 0.04), 16, 64),
        matBasket
      );
      midRing.position.z = midRingZ;
      layerBasketGroup.add(midRing);

      const neckZ = spiderZ - 0.03;
      const neckRing = new THREE.Mesh(
        new THREE.CylinderGeometry(neckR * 1.05, neckR * 0.95, 0.14, 48),
        matBasket
      );
      neckRing.rotation.x = Math.PI / 2;
      neckRing.position.z = neckZ;
      neckRing.castShadow = true;
      layerBasketGroup.add(neckRing);

      const numPairs = clamp(Math.round(Number(ap.qtd_hastes_duplas) || 6), 3, 8);
      for (let pair = 0; pair < numPairs; pair++) {
        const baseAng = (pair / numPairs) * Math.PI * 2;
        [-0.085, 0.085].forEach((offsetAng) => {
          const ang = baseAng + offsetAng;
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(Math.cos(ang) * midRingR, Math.sin(ang) * midRingR, midRingZ),
            new THREE.Vector3(
              Math.cos(ang) * (midRingR * 0.85),
              Math.sin(ang) * (midRingR * 0.85),
              THREE.MathUtils.lerp(midRingZ, neckZ, 0.48)
            ),
            new THREE.Vector3(
              Math.cos(ang) * (neckR * 1.2),
              Math.sin(ang) * (neckR * 1.2),
              THREE.MathUtils.lerp(midRingZ, neckZ, 0.84)
            ),
            new THREE.Vector3(Math.cos(ang) * neckR, Math.sin(ang) * neckR, neckZ - 0.01),
          ]);
          const strutGeo = new THREE.TubeGeometry(curve, 16, clamp(outerR * 0.026, 0.016, 0.032), 8, false);
          const strut = new THREE.Mesh(strutGeo, matBasket);
          strut.castShadow = true;
          layerBasketGroup.add(strut);
        });
      }

      // Bornes de Pressão Vermelho (+) e Preto (-)
      const terminalY = neckR + 0.06;
      const terminalHolder = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.065, 0.065), matBasket);
      terminalHolder.position.set(0, terminalY, neckZ + 0.01);
      layerBasketGroup.add(terminalHolder);

      const postRed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
      );
      postRed.position.set(-0.075, terminalY + 0.04, neckZ + 0.01);
      layerBasketGroup.add(postRed);

      const postBlack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.3 })
      );
      postBlack.position.set(0.075, terminalY + 0.04, neckZ + 0.01);
      layerBasketGroup.add(postBlack);

      // --- CAMADA 4: CONJUNTO MAGNÉTICO FERRITE + ADESIVO + FURO CENTRAL ---
      const motorStartZ = neckZ - 0.1;
      const magnetThickness = clamp(totalDepth * 0.18, 0.1, 0.24);

      const topPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(magR * 0.89, magR * 0.96, 0.06, 64),
        matSteel
      );
      topPlate.rotation.x = Math.PI / 2;
      topPlate.position.z = motorStartZ;
      topPlate.castShadow = true;
      layerMotorGroup.add(topPlate);

      const ferriteRing = new THREE.Mesh(
        new THREE.CylinderGeometry(magR, magR, magnetThickness, 64),
        matFerrite
      );
      ferriteRing.rotation.x = Math.PI / 2;
      ferriteRing.position.z = motorStartZ - 0.03 - magnetThickness * 0.5;
      ferriteRing.castShadow = true;
      layerMotorGroup.add(ferriteRing);

      const backPlateZ = motorStartZ - 0.03 - magnetThickness - 0.025;
      const backPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(magR * 0.94, magR * 0.94, 0.05, 64),
        matSteel
      );
      backPlate.rotation.x = Math.PI / 2;
      backPlate.position.z = backPlateZ;
      layerMotorGroup.add(backPlate);

      const rearCapZ = backPlateZ - 0.07;
      const rearCap = new THREE.Mesh(
        new THREE.CylinderGeometry(magR * 0.65, magR * 0.78, 0.09, 64),
        matSteel
      );
      rearCap.rotation.x = Math.PI / 2;
      rearCap.position.z = rearCapZ;
      layerMotorGroup.add(rearCap);

      const stickerDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(magR * 0.648, magR * 0.648, 0.008, 64),
        new THREE.MeshPhysicalMaterial({
          map: rearMagnetTex,
          roughness: 0.25,
          clearcoat: 0.8,
        })
      );
      stickerDisc.rotation.x = Math.PI / 2;
      stickerDisc.position.z = rearCapZ - 0.048;
      layerMotorGroup.add(stickerDisc);

      if (ap.tem_furo_central_ima) {
        const ventR = clamp(magR * 0.21, 0.05, 0.16);
        const ventHole = new THREE.Mesh(
          new THREE.CylinderGeometry(ventR, ventR, 0.04, 32),
          new THREE.MeshBasicMaterial({ color: 0x030406 })
        );
        ventHole.rotation.x = Math.PI / 2;
        ventHole.position.z = rearCapZ - 0.038;
        layerMotorGroup.add(ventHole);
      }

      // Atualizar âncoras dos hotspots para acompanhar o tamanho real da peça
      eng.hotspotAnchors = {
        cone: {
          pos: new THREE.Vector3(outerR * 0.45, outerR * 0.35, frontZ - 0.08),
          cam: { x: 0.65, y: 0.4, z: Math.max(2.1, outerR * 2.5) },
        },
        coil: {
          pos: new THREE.Vector3(-coilR * 1.0, 0.08, spiderZ - 0.04),
          cam: { x: -1.8, y: 0.5, z: 1.6 },
        },
        basket: {
          pos: new THREE.Vector3(-outerR * 0.68, -outerR * 0.45, midRingZ - 0.14),
          cam: { x: -1.95, y: -0.6, z: 1.45 },
        },
        motor: {
          pos: new THREE.Vector3(0.0, -magR * 0.45, rearCapZ - 0.05),
          cam: { x: -0.9, y: -0.3, z: Math.min(-2.1, rearCapZ - 1.75) },
        },
      };
    } else if (peca.categoria === 'corneta') {
      // --- CORNETA / DRIVER PARAMÉTRICO ---
      const pts = [
        new THREE.Vector2(coilR * 0.42, 0),
        new THREE.Vector2(coilR * 0.55, totalDepth * 0.22),
        new THREE.Vector2(outerR * 0.55, totalDepth * 0.44),
        new THREE.Vector2(outerR * 0.96, totalDepth * 0.58),
      ];
      const hornGeo = new THREE.LatheGeometry(pts, 48);
      const hornMesh = new THREE.Mesh(hornGeo, matBasket);
      hornMesh.rotation.x = Math.PI / 2;
      hornMesh.position.z = 0.04;
      hornMesh.castShadow = true;
      layerConeGroup.add(hornMesh);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(outerR * 0.96, 0.03, 16, 48), matSteel);
      rim.position.z = 0.04 + totalDepth * 0.58;
      layerConeGroup.add(rim);

      // Diafragma + bobina
      const diaph = new THREE.Mesh(
        new THREE.SphereGeometry(coilR, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.3, metalness: 0.35 })
      );
      diaph.rotation.x = Math.PI / 2;
      diaph.position.z = -0.02;
      layerCoilGroup.add(diaph);

      const coilCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(coilR, coilR, 0.14, 32, 1, true),
        new THREE.MeshStandardMaterial({ map: coilTex, metalness: 0.6, side: THREE.DoubleSide })
      );
      coilCyl.rotation.x = Math.PI / 2;
      coilCyl.position.z = -0.09;
      layerCoilGroup.add(coilCyl);

      // Garganta / Flange
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(magR * 0.6, magR * 0.72, 0.12, 32), matBasket);
      flange.rotation.x = Math.PI / 2;
      flange.position.z = -0.05;
      layerBasketGroup.add(flange);

      // Motor Ferrite
      const mag = new THREE.Mesh(new THREE.CylinderGeometry(magR, magR, 0.18, 48), matFerrite);
      mag.rotation.x = Math.PI / 2;
      mag.position.z = -0.22;
      layerMotorGroup.add(mag);

      const rearCover = new THREE.Mesh(
        new THREE.CylinderGeometry(magR * 0.88, magR * 0.96, 0.12, 48),
        matSteel
      );
      rearCover.rotation.x = Math.PI / 2;
      rearCover.position.z = -0.36;
      layerMotorGroup.add(rearCover);

      const sticker = new THREE.Mesh(
        new THREE.CylinderGeometry(magR * 0.82, magR * 0.82, 0.01, 48),
        new THREE.MeshPhysicalMaterial({ map: rearMagnetTex, roughness: 0.25, clearcoat: 0.7 })
      );
      sticker.rotation.x = Math.PI / 2;
      sticker.position.z = -0.425;
      layerMotorGroup.add(sticker);

      eng.hotspotAnchors = {
        cone: { pos: new THREE.Vector3(outerR * 0.55, outerR * 0.35, totalDepth * 0.45), cam: { x: 1.1, y: 0.5, z: 2.3 } },
        coil: { pos: new THREE.Vector3(-coilR, 0.05, -0.05), cam: { x: -1.7, y: 0.45, z: 1.4 } },
        basket: { pos: new THREE.Vector3(-magR * 0.6, -0.2, -0.05), cam: { x: -1.8, y: -0.4, z: 1.2 } },
        motor: { pos: new THREE.Vector3(0, -magR * 0.45, -0.42), cam: { x: -1.0, y: -0.25, z: -2.1 } },
      };
    } else if (peca.categoria === 'tweeter') {
      // --- SUPER TWEETER PARAMÉTRICO ---
      const faceRing = new THREE.Mesh(new THREE.CylinderGeometry(outerR, outerR * 0.9, 0.14, 48), matBasket);
      faceRing.rotation.x = Math.PI / 2;
      faceRing.position.z = 0.26;
      layerConeGroup.add(faceRing);

      const phasePlug = new THREE.Mesh(
        new THREE.ConeGeometry(outerR * 0.34, 0.22, 32),
        new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.12 })
      );
      phasePlug.rotation.x = Math.PI / 2;
      phasePlug.position.z = 0.32;
      layerConeGroup.add(phasePlug);

      const coilCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(coilR, coilR, 0.12, 32, 1, true),
        new THREE.MeshStandardMaterial({ map: coilTex, metalness: 0.6, side: THREE.DoubleSide })
      );
      coilCyl.rotation.x = Math.PI / 2;
      coilCyl.position.z = 0.06;
      layerCoilGroup.add(coilCyl);

      const body = new THREE.Mesh(new THREE.CylinderGeometry(cutoutR, magR * 0.95, 0.18, 48), matBasket);
      body.rotation.x = Math.PI / 2;
      body.position.z = 0.04;
      layerBasketGroup.add(body);

      const mag = new THREE.Mesh(new THREE.CylinderGeometry(magR, magR, 0.16, 48), matFerrite);
      mag.rotation.x = Math.PI / 2;
      mag.position.z = -0.14;
      layerMotorGroup.add(mag);

      const sticker = new THREE.Mesh(
        new THREE.CylinderGeometry(magR * 0.84, magR * 0.84, 0.01, 48),
        new THREE.MeshPhysicalMaterial({ map: rearMagnetTex, roughness: 0.25, clearcoat: 0.7 })
      );
      sticker.rotation.x = Math.PI / 2;
      sticker.position.z = -0.225;
      layerMotorGroup.add(sticker);

      eng.hotspotAnchors = {
        cone: { pos: new THREE.Vector3(outerR * 0.4, outerR * 0.3, 0.32), cam: { x: 0.8, y: 0.4, z: 2.0 } },
        coil: { pos: new THREE.Vector3(-coilR, 0.05, 0.06), cam: { x: -1.6, y: 0.4, z: 1.4 } },
        basket: { pos: new THREE.Vector3(-cutoutR * 0.7, -0.2, 0.05), cam: { x: -1.7, y: -0.4, z: 1.3 } },
        motor: { pos: new THREE.Vector3(0, -magR * 0.4, -0.23), cam: { x: -0.8, y: -0.2, z: -1.9 } },
      };
    } else {
      // --- MÓDULO AMPLIFICADOR PARAMÉTRICO ---
      const w = clamp(outerR * 1.65, 0.9, 1.9);
      const h = clamp(cutoutR * 1.15, 0.65, 1.35);
      const d = clamp(totalDepth * 0.36, 0.22, 0.42);

      // Camada 1: Tampa superior com acrílico e LEDs
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, h * 0.82, 0.04), matBasket);
      topPlate.position.z = d * 0.55;
      layerConeGroup.add(topPlate);

      const ledPower = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      ledPower.position.set(-w * 0.35, h * 0.28, d * 0.58);
      layerConeGroup.add(ledPower);

      const ledClip = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      ledClip.position.set(-w * 0.27, h * 0.28, d * 0.58);
      layerConeGroup.add(ledClip);

      // Camada 2: Placa PCB + Toroides + Capacitores
      const pcb = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.88, h * 0.76, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.45, metalness: 0.2 })
      );
      pcb.position.z = 0.02;
      layerCoilGroup.add(pcb);

      for (let t = -1; t <= 1; t += 2) {
        const toroid = new THREE.Mesh(
          new THREE.TorusGeometry(0.11, 0.042, 16, 32),
          new THREE.MeshStandardMaterial({ map: coilTex, metalness: 0.75, roughness: 0.3 })
        );
        toroid.position.set(t * w * 0.22, 0, 0.08);
        layerCoilGroup.add(toroid);
      }

      // Camada 3: Chassi Dissipador Aletado
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matBasket);
      chassis.position.z = -0.04;
      chassis.castShadow = true;
      layerBasketGroup.add(chassis);

      // Camada 4: Base & Régua de Bornes
      const basePlate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, h * 0.92, 0.04), matSteel);
      basePlate.position.z = -d * 0.56;
      layerMotorGroup.add(basePlate);

      eng.hotspotAnchors = {
        cone: { pos: new THREE.Vector3(-w * 0.25, h * 0.25, d * 0.6), cam: { x: 0.8, y: 0.6, z: 2.4 } },
        coil: { pos: new THREE.Vector3(w * 0.22, 0, 0.1), cam: { x: 1.6, y: 0.8, z: 1.8 } },
        basket: { pos: new THREE.Vector3(-w * 0.45, -h * 0.25, 0), cam: { x: -2.0, y: 0.5, z: 1.8 } },
        motor: { pos: new THREE.Vector3(0, -h * 0.3, -d * 0.6), cam: { x: -0.9, y: -0.4, z: -2.3 } },
      };
    }

    // Reaplica estado explodido caso já esteja ativo
    if (eng.explodedRef) {
      layerConeGroup.position.z = 0.72;
      layerCoilGroup.position.z = 0.28;
      layerBasketGroup.position.z = -0.12;
      layerMotorGroup.position.z = -0.62;
    }
  }, [peca, showHotspots]);

  // 3. Vista Explodida animada com GSAP (Cone -> Bobina -> Carcaça -> Motor)
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.explodedRef = exploded;

    if (exploded) {
      gsap.to(eng.layerConeGroup.position, { z: 0.72, duration: 0.9, ease: 'power3.out' });
      gsap.to(eng.layerCoilGroup.position, { z: 0.28, duration: 0.9, ease: 'power3.out' });
      gsap.to(eng.layerBasketGroup.position, { z: -0.12, duration: 0.9, ease: 'power3.out' });
      gsap.to(eng.layerMotorGroup.position, { z: -0.62, duration: 0.9, ease: 'power3.out' });
      gsap.to(eng.camera.position, { x: 2.8, y: 0.75, z: 2.4, duration: 1.0, ease: 'power3.out' });
    } else {
      gsap.to(eng.layerConeGroup.position, { z: 0, duration: 0.8, ease: 'power3.out' });
      gsap.to(eng.layerCoilGroup.position, { z: 0, duration: 0.8, ease: 'power3.out' });
      gsap.to(eng.layerBasketGroup.position, { z: 0, duration: 0.8, ease: 'power3.out' });
      gsap.to(eng.layerMotorGroup.position, { z: 0, duration: 0.8, ease: 'power3.out' });
    }
  }, [exploded]);

  // 4. Giro Frente / Motor Magnético
  const rearInitRef = useRef(false);
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (!rearInitRef.current) {
      rearInitRef.current = true;
      return;
    }
    if (showingRear) {
      gsap.to(eng.camera.position, { x: -1.85, y: 0.55, z: -2.45, duration: 1.1, ease: 'power3.out' });
    } else {
      gsap.to(eng.camera.position, { x: 2.05, y: 0.55, z: 2.65, duration: 1.1, ease: 'power3.out' });
    }
  }, [showingRear]);

  // 5. Reset de câmera externo
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || resetCamCounter === 0) return;
    gsap.to(eng.camera.position, { x: 2.35, y: 0.65, z: 3.15, duration: 1.0, ease: 'power3.out' });
    gsap.to(eng.controls.target, { x: 0, y: 0, z: 0, duration: 1.0, ease: 'power3.out' });
  }, [resetCamCounter]);

  // 6. Câmera guiada por scroll (modo Estúdio Fullscreen)
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || scrollProgress === null || eng.userDragging) return;

    const p = clamp(scrollProgress, 0, 1);
    // 4 pontos-chave idênticos ao GSAP ScrollTrigger do arquivo de referência
    const waypoints = [
      { x: 2.35, y: 0.65, z: 3.15 },
      { x: 0.65, y: 0.25, z: 2.45 },
      { x: -1.95, y: 0.45, z: -2.15 },
      { x: 1.85, y: 0.55, z: 2.35 },
    ];
    const seg = p * (waypoints.length - 1);
    const i0 = Math.min(waypoints.length - 2, Math.floor(seg));
    const localT = seg - i0;
    const a = waypoints[i0];
    const b = waypoints[i0 + 1];

    eng.camera.position.set(
      THREE.MathUtils.lerp(a.x, b.x, localT),
      THREE.MathUtils.lerp(a.y, b.y, localT),
      THREE.MathUtils.lerp(a.z, b.z, localT)
    );
  }, [scrollProgress]);

  // 7. Testar Ressonância na Frequência Exata Fs (Web Audio API) + Excursão Xmax
  useEffect(() => {
    const stopAudio = () => {
      if (audioRef.current.interval !== null) {
        window.clearInterval(audioRef.current.interval);
        audioRef.current.interval = null;
      }
      if (audioRef.current.ctx) {
        audioRef.current.ctx.close().catch(() => {});
        audioRef.current.ctx = null;
      }
    };

    if (!bassPlaying) {
      stopAudio();
      return;
    }

    const fsHz = clamp(Number(peca.parametros_ts.fs_hz) || 43.9, 25, 880);
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    try {
      const ctx = new AudioCtx();
      audioRef.current.ctx = ctx;

      const triggerPulse = () => {
        if (!audioRef.current.ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const startHz = Math.min(950, fsHz * 1.9);
        const tailHz = Math.max(22, fsHz * 0.84);
        osc.frequency.setValueAtTime(startHz, now);
        osc.frequency.exponentialRampToValueAtTime(fsHz, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(tailHz, now + 0.48);

        const vol = fsHz > 250 ? 0.22 : 0.72;
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.52);

        if (engineRef.current) {
          engineRef.current.bassEnergy = 1.0;
        }
      };

      triggerPulse();
      audioRef.current.interval = window.setInterval(triggerPulse, 520);
    } catch {
      // Fallback visual sem áudio
      audioRef.current.interval = window.setInterval(() => {
        if (engineRef.current) engineRef.current.bassEnergy = 1.0;
      }, 520);
    }

    return () => stopAudio();
  }, [bassPlaying, peca.parametros_ts.fs_hz]);

  const handleHotspotClick = (spot: ProjectedHotspot) => {
    const eng = engineRef.current;
    if (eng) {
      const anchor = eng.hotspotAnchors[spot.hotspot.camada] || eng.hotspotAnchors.cone;
      gsap.to(eng.camera.position, {
        x: anchor.cam.x,
        y: anchor.cam.y,
        z: anchor.cam.z,
        duration: 1.0,
        ease: 'power3.out',
      });
      gsap.to(eng.controls.target, { x: 0, y: 0, z: 0, duration: 1.0 });
    }
    onSelectHotspot?.(spot.hotspot);
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <div ref={containerRef} className="w-full h-full" />

      {/* Camada de Hotspots Técnicos Projetados em 3D */}
      {showHotspots && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {projectedSpots.map((spot) => (
            <button
              key={`${spot.hotspot.camada}-${spot.index}`}
              type="button"
              onClick={() => handleHotspotClick(spot)}
              title={`${spot.hotspot.badge}: ${spot.hotspot.titulo}`}
              style={{
                left: `${spot.x}px`,
                top: `${spot.y}px`,
                opacity: spot.visible ? 1 : 0,
                pointerEvents: spot.visible ? 'auto' : 'none',
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute group focus:outline-none transition-opacity duration-200"
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500 border-2 border-white shadow-lg group-hover:scale-125 transition-transform" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
