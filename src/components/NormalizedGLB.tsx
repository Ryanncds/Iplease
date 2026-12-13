import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const DRACO_CDN = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

function createOledWallpaperTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Deep Apple-style obsidian + titanium/emerald abstract light wave
  const bg = ctx.createLinearGradient(0, 0, 512, 1024);
  bg.addColorStop(0, '#07090d');
  bg.addColorStop(0.45, '#111927');
  bg.addColorStop(0.75, '#0b1c14');
  bg.addColorStop(1, '#050608');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Soft titanium/emerald light ribbons
  const glow1 = ctx.createRadialGradient(340, 380, 20, 340, 380, 340);
  glow1.addColorStop(0, 'rgba(0, 240, 60, 0.34)');
  glow1.addColorStop(0.5, 'rgba(20, 90, 60, 0.14)');
  glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 512, 1024);

  const glow2 = ctx.createRadialGradient(140, 680, 20, 140, 680, 300);
  glow2.addColorStop(0, 'rgba(180, 205, 235, 0.25)');
  glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 512, 1024);

  // Minimal iOS lockscreen clock
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '600 92px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('09:41', 256, 250);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.font = '500 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('iPlease® · Apple Products', 256, 155);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}

interface NormalizedGLBProps {
  url: string;
  targetSize?: number;
  rotOffset?: [number, number, number];
  autoUpright?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
}

export function NormalizedGLB({
  url,
  targetSize = 2.35,
  rotOffset = [0, 0.25, 0],
  autoUpright = true,
  scrollProgressRef,
}: NormalizedGLBProps) {
  const { scene } = useGLTF(url, DRACO_CDN);
  const floatRef = useRef<THREE.Group>(null);

  const normalizedScene = useMemo(() => {
    const clone = scene.clone(true);
    const oledTex = autoUpright ? createOledWallpaperTexture() : null;

    // 1. Measure real world-space bounds WITHOUT touching clone.rotation
    clone.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(clone);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);

    // 2. Auto-orient phones upright (tallest axis -> Y, thinnest axis -> Z)
    const orientGroup = new THREE.Group();
    orientGroup.add(clone);

    if (autoUpright) {
      if (rawSize.z > rawSize.y && rawSize.z > rawSize.x) {
        orientGroup.rotation.x = -Math.PI / 2;
      } else if (rawSize.x > rawSize.y && rawSize.x > rawSize.z) {
        orientGroup.rotation.z = Math.PI / 2;
      }
    }

    // 3. Apply user rotOffset on an outer wrapper
    const wrapper = new THREE.Group();
    wrapper.add(orientGroup);
    wrapper.rotation.set(rotOffset[0], rotOffset[1], rotOffset[2]);
    wrapper.updateMatrixWorld(true);

    // 4. Scale and center cleanly
    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = targetSize / maxDim;

    wrapper.scale.setScalar(scale);
    wrapper.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

    // 5. Clean studio PBR & inject OLED wallpaper on blank screens
    wrapper.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat) return;

        const name = `${mesh.name} ${mat.name}`.toLowerCase();
        if (oledTex && /(oled|screen|display)/.test(name) && !mat.map) {
          const screenMat = mat.clone();
          screenMat.map = oledTex;
          screenMat.emissiveMap = oledTex;
          screenMat.emissive = new THREE.Color('#ffffff');
          screenMat.emissiveIntensity = 0.55;
          screenMat.roughness = 0.08;
          screenMat.metalness = 0.05;
          mesh.material = screenMat;
        } else if ('envMapIntensity' in mat) {
          mat.envMapIntensity = 1.15;
        }
      }
    });

    return wrapper;
  }, [scene, targetSize, rotOffset, autoUpright]);

  useFrame((state, delta) => {
    if (!floatRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (scrollProgressRef) {
      const p = scrollProgressRef.current;
      const targetY = (p - 0.5) * 0.85;
      const targetX = Math.sin(p * Math.PI) * 0.12;
      floatRef.current.rotation.y = THREE.MathUtils.lerp(
        floatRef.current.rotation.y,
        targetY,
        1 - Math.exp(-7 * dt)
      );
      floatRef.current.rotation.x = THREE.MathUtils.lerp(
        floatRef.current.rotation.x,
        targetX,
        1 - Math.exp(-7 * dt)
      );
      return;
    }

    floatRef.current.position.y = Math.sin(t * 1.15) * 0.045;
  });

  return (
    <group ref={floatRef}>
      <primitive object={normalizedScene} />
    </group>
  );
}
