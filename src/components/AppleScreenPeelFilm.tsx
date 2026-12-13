import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PeelFilmTextures {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

let cachedFilmTextures: PeelFilmTextures | null = null;

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Gera (uma única vez, em cache) a textura fiel da película branca fosca original Apple:
 * - Recorte mais fino e justo à tela, deixando a moldura preta Ceramic Shield visível
 * - Aba inferior discreta de puxar com vinco e setinha
 * - Ícones minimalistas alinhados exatamente aos botões físicos laterais do 3D
 */
function getApplePeelFilmTextures(): PeelFilmTextures {
  if (cachedFilmTextures) return cachedFilmTextures;

  const isMob = typeof window !== 'undefined' && window.innerWidth < 768;
  const W = isMob ? 512 : 768;
  const H = isMob ? 1056 : 1584; // margem enxuta de ~4.4% embaixo para a aba discreta

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.clearRect(0, 0, W, H);

  const padX = W * 0.002;
  const padTop = H * 0.002;
  const bodyW = W - padX * 2;
  const bodyH = H * 0.952;
  const cornerR = bodyW * 0.168;

  // Aba inferior compacta e elegante (pull tab original Apple)
  const tabW = bodyW * 0.17;
  const tabH = H * 0.042;
  const tabX = (W - tabW) * 0.5;
  const tabY = padTop + bodyH - cornerR * 0.12;
  const tabR = tabW * 0.28;

  ctx.save();

  // Corpo principal papel fosco Apple
  roundedRectPath(ctx, padX, padTop, bodyW, bodyH, cornerR);
  const paperGrad = ctx.createLinearGradient(0, padTop, W, padTop + bodyH);
  paperGrad.addColorStop(0, '#F7F7F9');
  paperGrad.addColorStop(0.5, '#F3F4F6');
  paperGrad.addColorStop(1, '#EEEEF1');
  ctx.fillStyle = paperGrad;
  ctx.fill();

  // Aba inferior discreta
  roundedRectPath(ctx, tabX, tabY, tabW, tabH, tabR);
  ctx.fillStyle = '#F2F3F6';
  ctx.fill();

  // Textura de fibra de papel fosco dentro do corpo
  ctx.save();
  roundedRectPath(ctx, padX, padTop, bodyW, bodyH, cornerR);
  ctx.clip();

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.fillStyle = 'rgba(130, 138, 152, 0.030)';
  for (let i = 0; i < 2200; i++) {
    const gx = padX + rand() * bodyW;
    const gy = padTop + rand() * bodyH;
    ctx.fillRect(gx, gy, 1 + rand() * 2.0, 1 + rand() * 1.3);
  }

  const edgeGrad = ctx.createRadialGradient(
    W * 0.5,
    padTop + bodyH * 0.48,
    bodyW * 0.36,
    W * 0.5,
    padTop + bodyH * 0.5,
    bodyH * 0.62
  );
  edgeGrad.addColorStop(0, 'rgba(255,255,255,0)');
  edgeGrad.addColorStop(1, 'rgba(15,23,42,0.030)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(padX, padTop, bodyW, bodyH);

  // Ícones oficiais Apple alinhados aos botões físicos reais do modelo 3D
  const iconColor = '#6B6E76';
  const strokeW = Math.max(1.8, W * 0.0046);
  ctx.strokeStyle = iconColor;
  ctx.fillStyle = iconColor;
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const leftX = padX + bodyW * 0.088;
  const rightX = padX + bodyW * 0.912;
  const unit = bodyW * 0.031;

  // 1. Botão de Ação / Silencioso (esquerda superior)
  const actionY = padTop + bodyH * 0.225;
  ctx.save();
  ctx.translate(leftX, actionY);
  ctx.beginPath();
  ctx.arc(0, -unit * 0.12, unit * 0.52, Math.PI, 0, false);
  ctx.lineTo(unit * 0.62, unit * 0.42);
  ctx.lineTo(-unit * 0.62, unit * 0.42);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, unit * 0.58, unit * 0.14, 0, Math.PI, false);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-unit * 0.72, -unit * 0.68);
  ctx.lineTo(unit * 0.72, unit * 0.72);
  ctx.stroke();
  ctx.restore();

  // 2. Volume + (esquerda)
  const volUpY = padTop + bodyH * 0.312;
  ctx.save();
  ctx.translate(leftX, volUpY);
  ctx.beginPath();
  ctx.moveTo(-unit * 0.68, 0);
  ctx.lineTo(unit * 0.68, 0);
  ctx.moveTo(0, -unit * 0.68);
  ctx.lineTo(0, unit * 0.68);
  ctx.stroke();
  ctx.restore();

  // 3. Volume - (esquerda)
  const volDownY = padTop + bodyH * 0.398;
  ctx.save();
  ctx.translate(leftX, volDownY);
  ctx.beginPath();
  ctx.moveTo(-unit * 0.68, 0);
  ctx.lineTo(unit * 0.68, 0);
  ctx.stroke();
  ctx.restore();

  // 4. Botão Lateral / Power (direita superior — alinhado ao botão físico)
  const powerY = padTop + bodyH * 0.355;
  ctx.save();
  ctx.translate(rightX, powerY);
  ctx.beginPath();
  ctx.arc(0, 0, unit * 0.68, -Math.PI * 0.25, Math.PI * 1.25, false);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -unit * 0.82);
  ctx.lineTo(0, -unit * 0.14);
  ctx.stroke();
  ctx.restore();

  // 5. Controle da Câmera (direita inferior — alinhado ao botão físico)
  const camBtnY = padTop + bodyH * 0.685;
  ctx.save();
  ctx.translate(rightX, camBtnY);
  roundedRectPath(ctx, -unit * 0.74, -unit * 0.44, unit * 1.48, unit * 0.96, unit * 0.22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-unit * 0.28, -unit * 0.44);
  ctx.lineTo(-unit * 0.18, -unit * 0.64);
  ctx.lineTo(unit * 0.18, -unit * 0.64);
  ctx.lineTo(unit * 0.28, -unit * 0.44);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, unit * 0.04, unit * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // fim clip

  // Borda finíssima de papel
  roundedRectPath(ctx, padX, padTop, bodyW, bodyH, cornerR);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
  ctx.lineWidth = Math.max(1.2, W * 0.0025);
  ctx.stroke();

  // Vinco sutil na junção da aba inferior
  ctx.beginPath();
  ctx.moveTo(tabX + tabR * 0.6, padTop + bodyH);
  ctx.lineTo(tabX + tabW - tabR * 0.6, padTop + bodyH);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = Math.max(1.0, W * 0.0020);
  ctx.stroke();

  // Setinha discreta na aba inferior
  const arrowCx = W * 0.5;
  const arrowCy = tabY + tabH * 0.54;
  const aw = tabW * 0.11;
  ctx.beginPath();
  ctx.moveTo(arrowCx - aw, arrowCy + aw * 0.45);
  ctx.lineTo(arrowCx, arrowCy - aw * 0.45);
  ctx.lineTo(arrowCx + aw, arrowCy + aw * 0.45);
  ctx.strokeStyle = 'rgba(107, 110, 118, 0.62)';
  ctx.lineWidth = Math.max(1.5, W * 0.0036);
  ctx.stroke();

  ctx.restore();

  rCtx.fillStyle = '#DCDCDC';
  rCtx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1400; i++) {
    const shade = 208 + Math.floor(rand() * 26);
    rCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    rCtx.fillRect(rand() * 256, rand() * 512, 1.5, 1.5);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.needsUpdate = true;

  cachedFilmTextures = { map, roughnessMap };
  return cachedFilmTextures;
}

export interface ScreenBounds {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  frontZ: number;
}

/**
 * Película branca fosca Apple em 3D:
 * - Mais fina e justa à tela (deixa a borda preta Ceramic Shield visível)
 * - Curvatura de descolamento enxuta que desliza PARA TRÁS (-Z) e se dissolve suavemente
 *   sem nunca avançar na direção da câmera do usuário.
 */
export function AppleScreenPeelFilm({
  bounds,
  peelProgressRef,
  isActive = true,
}: {
  bounds: ScreenBounds;
  peelProgressRef: React.MutableRefObject<number>;
  isActive?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const lastPeelRef = useRef(-1);

  const { map, roughnessMap } = useMemo(() => getApplePeelFilmTextures(), []);

  // Enquadramento 100% ponta a ponta sobre o vidro frontal (zero borda preta aparecendo!)
  const filmW = bounds.width;
  const filmH = bounds.height / 0.952;
  const bodyCenterOffsetY = -(filmH - bounds.height) * 0.5;

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(filmW, filmH, 10, 42);
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(posAttr.array.length);
    base.set(posAttr.array);
    return { geometry: geo, basePositions: base };
  }, [filmW, filmH]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(() => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    if (!isActive) {
      mesh.visible = false;
      return;
    }

    const rawT = Math.max(0, Math.min(1, peelProgressRef.current));

    if (rawT >= 0.995) {
      mesh.visible = false;
      return;
    }

    mesh.visible = true;

    if (Math.abs(rawT - lastPeelRef.current) < 0.0005) return;
    lastPeelRef.current = rawT;

    // Fase 1 (0.0 -> 0.72): descolamento cilíndrico limpo de baixo para cima (sempre Z >= 0, nunca atravessa o iPhone!)
    // Fase 2 (0.68 -> 1.00): depois que a ponta se solta do topo, sobe acima do aparelho e dissolve limpo no ar
    const peelWave = Math.min(1, rawT / 0.72);
    const exitPhase = rawT <= 0.64 ? 0 : (rawT - 0.64) / 0.36;
    const exitEase = exitPhase * exitPhase * (3 - 2 * exitPhase);

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const halfH = filmH * 0.5;
    const halfW = filmW * 0.5;

    // Dobra cilíndrica compacta e contínua (mantém toda a folha estritamente à frente do vidro)
    const curlRadius = 0.082 + peelWave * 0.026;
    const peelLineY = -halfH + peelWave * (filmH + 0.14);

    for (let i = 0; i < posAttr.count; i++) {
      const idx = i * 3;
      const x0 = basePositions[idx];
      const y0 = basePositions[idx + 1];

      const diagSkew = ((x0 + halfW) / filmW - 0.5) * 0.075 * Math.sin(peelWave * Math.PI);
      const localLineY = peelLineY + diagSkew;

      if (peelWave <= 0.002 || y0 >= localLineY) {
        arr[idx] = x0;
        arr[idx + 1] = y0;
        arr[idx + 2] = 0;
      } else {
        const s = localLineY - y0;
        // Arco até 100° (~0.56*PI) para levantar suavemente sem projetar para a câmera nem atravessar o vidro
        const maxArc = Math.PI * 0.54 * curlRadius;

        let newY: number;
        let newZ: number;
        if (s <= maxArc) {
          const theta = s / curlRadius;
          newY = localLineY - Math.sin(theta) * curlRadius;
          newZ = (1 - Math.cos(theta)) * curlRadius;
        } else {
          const theta = maxArc / curlRadius;
          const rem = s - maxArc;
          const endY = localLineY - Math.sin(theta) * curlRadius;
          const endZ = (1 - Math.cos(theta)) * curlRadius;
          // Continua subindo suavemente em +Y (como sendo puxada pela ponta superior) mantendo Z constante e seguro
          newY = endY + Math.cos(theta) * rem * 0.35 + rem * 0.65;
          newZ = endZ + Math.sin(theta) * rem * 0.08;
        }

        const flutterX = Math.sin(s * 3.2 + peelWave * 4.0) * 0.006 * peelWave;
        arr[idx] = x0 + flutterX;
        arr[idx + 1] = newY;
        arr[idx + 2] = Math.max(0, newZ);
      }
    }

    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();

    // Saída 100% livre de colisão: sobe acima da borda superior do iPhone e dissolve no ar (nunca cruza o chassi!)
    const liftY = exitEase * 0.92;
    const driftX = exitEase * 0.08;
    const safeZ = exitEase * 0.06;
    const exitScale = 1 - exitEase * 0.12;

    mesh.position.set(
      bounds.centerX + driftX,
      bounds.centerY + bodyCenterOffsetY + liftY,
      bounds.frontZ + 0.0008 + safeZ
    );
    mesh.rotation.set(
      -exitEase * 0.14,
      0,
      -exitEase * 0.08
    );
    mesh.scale.setScalar(exitScale);

    mat.opacity = 1 - exitEase;
    mat.depthWrite = exitEase < 0.04;
  });

  return (
    <mesh
      ref={meshRef}
      visible={false}
      geometry={geometry}
      position={[bounds.centerX, bounds.centerY + bodyCenterOffsetY, bounds.frontZ + 0.0008]}
      renderOrder={4}
    >
      <meshStandardMaterial
        ref={matRef}
        map={map}
        roughnessMap={roughnessMap}
        roughness={0.85}
        metalness={0.02}
        transparent
        opacity={1}
        alphaTest={0.03}
        side={THREE.DoubleSide}
        depthWrite={true}
        polygonOffset
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
      />
    </mesh>
  );
}
