'use client';

import { MutableRefObject, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

type ProgressRef = MutableRefObject<number>;

let sharedKTX2Loader: KTX2Loader | null = null;
let sharedKTX2Renderer: THREE.WebGLRenderer | null = null;

function getSharedKTX2Loader(gl: THREE.WebGLRenderer) {
  if (sharedKTX2Loader && sharedKTX2Renderer !== gl) {
    sharedKTX2Loader.dispose();
    sharedKTX2Loader = null;
  }
  if (!sharedKTX2Loader) {
    sharedKTX2Loader = new KTX2Loader().setTranscoderPath('/basis/').detectSupport(gl);
    sharedKTX2Renderer = gl;
  }
  return sharedKTX2Loader;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth01 = (value: number) => {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
};
const segment = (progress: number, start: number, end: number) => smooth01((progress - start) / (end - start));
const sceneWeight = (progress: number, start: number, end: number, fade = 0.022) => {
  const enter = start <= 0.001 ? 1 : smooth01((progress - (start - fade * 0.5)) / fade);
  const exit = end >= 0.999 ? 1 : 1 - smooth01((progress - (end - fade * 0.5)) / fade);
  return clamp01(Math.min(enter, exit));
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpColor = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t);

function usePreparedModel(url: string, tintForest = false) {
  const gl = useThree((state) => state.gl);
  const ktx2Loader = getSharedKTX2Loader(gl);
  const gltf = useLoader(GLTFLoader, url, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.setKTX2Loader(ktx2Loader);
  });

  return useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if (url.includes('coffee-harvest') && /taproot|lateral roots|rootlets/i.test(child.name)) child.visible = false;
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const cloned = materials.map((material) => {
        const next = material.clone();
        const standard = next as THREE.MeshStandardMaterial;
        if ('color' in standard && tintForest) {
          standard.color.set('#264b39');
          standard.map = null;
          standard.emissive?.set('#08130e');
          standard.emissiveIntensity = 0.12;
          standard.roughness = 0.5;
          standard.metalness = 0.04;
        }
        next.transparent = true;
        return next;
      });
      mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
    });
    return clone;
  }, [gltf, tintForest, url]);
}

function setObjectOpacity(object: THREE.Object3D, opacity: number) {
  object.visible = opacity > 0.012;
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      material.opacity = opacity;
      material.transparent = opacity < 0.995;
      material.depthWrite = opacity > 0.55;
      material.needsUpdate = false;
    });
  });
}

function Model({
  url,
  progressRef,
  start,
  end,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  tintForest = false,
  animate,
}: {
  url: string;
  progressRef: ProgressRef;
  start: number;
  end: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  tintForest?: boolean;
  animate?: (group: THREE.Group, progress: number, weight: number, elapsed: number) => void;
}) {
  const model = usePreparedModel(url, tintForest);
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const progress = progressRef.current;
    const weight = sceneWeight(progress, start, end);
    setObjectOpacity(group.current, weight);
    group.current.position.set(...position);
    group.current.rotation.set(...rotation);
    group.current.scale.setScalar(scale);
    animate?.(group.current, progress, weight, clock.elapsedTime);
  });

  return <primitive ref={group} object={model} />;
}

function beanSeamGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.4, 0.17),
    new THREE.Vector3(0.045, -0.2, 0.19),
    new THREE.Vector3(-0.035, 0.04, 0.2),
    new THREE.Vector3(0.03, 0.25, 0.185),
    new THREE.Vector3(0, 0.41, 0.16),
  ]);
  return new THREE.TubeGeometry(curve, 36, 0.014, 8, false);
}

function CoffeeBean({
  color = '#5b3523',
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  opacity = 1,
}: {
  color?: string | THREE.Color;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  opacity?: number;
}) {
  const seam = useMemo(() => beanSeamGeometry(), []);
  useEffect(() => () => seam.dispose(), [seam]);
  const beanColor = color instanceof THREE.Color ? color : new THREE.Color(color);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow receiveShadow scale={[0.34, 0.5, 0.2]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color={beanColor} roughness={0.58} metalness={0.03} transparent={opacity < 1} opacity={opacity} />
      </mesh>
      <mesh geometry={seam}>
        <meshStandardMaterial color="#24150f" roughness={0.72} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    </group>
  );
}

function CameraRig({ progressRef }: { progressRef: ProgressRef }) {
  const { camera, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const keys = useMemo(
    () => [
      { p: 0, pos: [3.3, 1.25, 5.2], look: [0.35, 0.35, 0] },
      { p: 0.125, pos: [1.7, 0.65, 3.15], look: [0.16, 0.36, 0] },
      { p: 0.245, pos: [0.25, 0.42, 3.1], look: [0, 0.1, 0] },
      { p: 0.405, pos: [1.2, 0.82, 4.15], look: [0, 0.1, 0] },
      { p: 0.535, pos: [1.5, 0.86, 3.3], look: [0, 0.12, 0] },
      { p: 0.66, pos: [1.5, 0.74, 3.25], look: [0, -0.1, 0] },
      { p: 0.805, pos: [1.25, 0.62, 3.15], look: [0, -0.05, 0] },
      { p: 0.94, pos: [1.95, 0.9, 4.2], look: [0, 0.04, 0] },
      { p: 1, pos: [2.15, 1.05, 4.8], look: [0, 0.1, 0] },
    ],
    [],
  );

  useFrame(() => {
    const p = clamp01(progressRef.current);
    let index = 0;
    while (index < keys.length - 2 && p > keys[index + 1].p) index += 1;
    const a = keys[index];
    const b = keys[index + 1];
    const t = smooth01((p - a.p) / Math.max(0.0001, b.p - a.p));
    const aspect = size.width / Math.max(1, size.height);
    const distanceScale = aspect < 0.72 ? 1.18 : aspect < 1 ? 1.12 : 1;
    desired.set(
      lerp(a.pos[0], b.pos[0], t) * distanceScale,
      lerp(a.pos[1], b.pos[1], t) + (distanceScale - 1) * 0.12,
      lerp(a.pos[2], b.pos[2], t) * distanceScale,
    );
    target.set(lerp(a.look[0], b.look[0], t), lerp(a.look[1], b.look[1], t), lerp(a.look[2], b.look[2], t));
    camera.position.lerp(desired, 0.16);
    camera.lookAt(target);
  });

  return null;
}


function createLeafGeometry() {
  const width = 0.24;
  const length = 0.58;
  const xSegments = 8;
  const ySegments = 18;
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let y = 0; y <= ySegments; y += 1) {
    const v = y / ySegments;
    const profile = Math.pow(Math.sin(Math.PI * v), 0.68);
    for (let x = 0; x <= xSegments; x += 1) {
      const u = x / xSegments;
      const across = u - 0.5;
      vertices.push(
        across * width * profile,
        (v - 0.5) * length,
        Math.sin(Math.PI * v) * 0.022 - Math.abs(across) * 0.026,
      );
      uvs.push(u, v);
    }
  }
  for (let y = 0; y < ySegments; y += 1) {
    for (let x = 0; x < xSegments; x += 1) {
      const a = y * (xSegments + 1) + x;
      const b = a + 1;
      const c = a + xSegments + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createLeafTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 256, 512);
    gradient.addColorStop(0, '#3a7350');
    gradient.addColorStop(0.42, '#285c3e');
    gradient.addColorStop(1, '#173d2a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = 'rgba(177, 205, 151, 0.32)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, 18);
    ctx.lineTo(128, 494);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i += 1) {
      const y = 58 + i * 42;
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(82, y + 15, 38, y + 48);
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(174, y + 15, 218, y + 48);
      ctx.stroke();
    }
    const sheen = ctx.createLinearGradient(0, 0, 256, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.42, 'rgba(255,255,255,0.08)');
    sheen.addColorStop(0.58, 'rgba(255,255,255,0.02)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 256, 512);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

type BranchLeaf = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
};

type BranchStem = {
  points: THREE.Vector3[];
  radius: number;
};

function ProceduralCoffeeBranch({ progressRef }: { progressRef: ProgressRef }) {
  const group = useRef<THREE.Group>(null);
  const size = useThree((state) => state.size);
  const data = useMemo(() => {
    const mainPoints = [
      new THREE.Vector3(1.08, -1.18, -0.12),
      new THREE.Vector3(0.86, -0.54, -0.04),
      new THREE.Vector3(0.52, 0.08, 0.02),
      new THREE.Vector3(0.08, 0.72, -0.02),
      new THREE.Vector3(-0.2, 1.22, -0.12),
    ];
    const mainCurve = new THREE.CatmullRomCurve3(mainPoints);
    const stems: BranchStem[] = [{ points: mainPoints, radius: 0.034 }];
    const leaves: BranchLeaf[] = [];
    const cherries: Array<{ position: [number, number, number]; scale: number; ripe: number }> = [];
    const cherryStems: BranchStem[] = [];

    for (let i = 0; i < 8; i += 1) {
      const t = 0.16 + i * 0.095;
      const base = mainCurve.getPoint(t);
      const side = i % 2 === 0 ? 1 : -1;
      const reach = 0.42 + (i % 3) * 0.08;
      const lift = 0.16 + (i % 2) * 0.05;
      const zReach = (i % 3 - 1) * 0.13;
      const end = base.clone().add(new THREE.Vector3(side * reach, lift, zReach));
      const mid = base.clone().lerp(end, 0.52).add(new THREE.Vector3(side * 0.04, 0.08, 0.02));
      stems.push({ points: [base, mid, end], radius: 0.014 + (i % 2) * 0.003 });
      const stemCurve = new THREE.CatmullRomCurve3([base, mid, end]);
      const stemAngle = Math.atan2(-(end.x - base.x), end.y - base.y);

      for (let j = 0; j < 4; j += 1) {
        const along = 0.24 + j * 0.2;
        const center = stemCurve.getPoint(along);
        for (const mirror of [-1, 1]) {
          const variance = Math.sin(i * 12.7 + j * 5.3 + mirror) * 0.18;
          leaves.push({
            position: [center.x, center.y, center.z + mirror * 0.012],
            rotation: [
              0.82 + Math.sin(i + j) * 0.22,
              side * 0.28 + mirror * 0.18,
              stemAngle + mirror * (0.82 + variance) + side * 0.12,
            ],
            scale: 0.82 + ((i + j + (mirror > 0 ? 1 : 0)) % 4) * 0.08,
          });
        }
      }

      if (i > 0) {
        const clusterCenter = stemCurve.getPoint(0.54 + (i % 2) * 0.12);
        for (let c = 0; c < 3; c += 1) {
          const angle = c * 2.1 + i * 0.4;
          const offset = new THREE.Vector3(Math.cos(angle) * 0.052, Math.sin(angle) * 0.042, 0.036 + c * 0.012);
          const position = clusterCenter.clone().add(offset);
          cherries.push({ position: [position.x, position.y, position.z], scale: 0.78 + c * 0.1, ripe: (i + c) % 4 !== 0 ? 1 : 0 });
          cherryStems.push({ points: [clusterCenter, position], radius: 0.004 });
        }
      }
    }

    return { stems, leaves, cherries, cherryStems };
  }, []);

  const leafGeometry = useMemo(() => createLeafGeometry(), []);
  const leafTexture = useMemo(() => createLeafTexture(), []);
  const branchGeometries = useMemo(
    () => data.stems.map((stem) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stem.points), 18, stem.radius, 8, false)),
    [data],
  );
  const cherryStemGeometries = useMemo(
    () => data.cherryStems.map((stem) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stem.points), 4, stem.radius, 5, false)),
    [data],
  );
  useEffect(() => () => {
    leafGeometry.dispose();
    leafTexture.dispose();
    branchGeometries.forEach((geometry) => geometry.dispose());
    cherryStemGeometries.forEach((geometry) => geometry.dispose());
  }, [leafGeometry, leafTexture, branchGeometries, cherryStemGeometries]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const p = progressRef.current;
    const weight = sceneWeight(p, 0, 0.155, 0.024);
    const q = segment(p, 0, 0.125);
    group.current.visible = weight > 0.01;
    const compact = size.width / Math.max(1, size.height) < 0.78;
    group.current.position.set(
      compact ? lerp(0.05, -0.08, q) : lerp(0.18, -0.05, q),
      compact ? lerp(0.38, 0.24, q) : lerp(-0.03, -0.12, q),
      lerp(0, 0.08, q),
    );
    group.current.rotation.z = -0.04 + Math.sin(clock.elapsedTime * 0.65) * 0.012;
    group.current.rotation.y = -0.08 + q * 0.16;
    group.current.scale.setScalar((compact ? 0.88 : 1) * lerp(1.04, 1.18, q));
    group.current.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        const material = mesh.material as THREE.Material;
        material.opacity = weight;
        material.transparent = true;
      }
    });
  });

  return (
    <group ref={group}>
      {branchGeometries.map((geometry, index) => (
        <mesh key={`branch-${index}`} geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial color={index === 0 ? '#4b2f1f' : '#5b3b25'} roughness={0.72} transparent />
        </mesh>
      ))}
      {cherryStemGeometries.map((geometry, index) => (
        <mesh key={`cherry-stem-${index}`} geometry={geometry}>
          <meshStandardMaterial color="#35401f" roughness={0.72} transparent />
        </mesh>
      ))}
      {data.leaves.map((leaf, index) => (
        <mesh key={`leaf-${index}`} geometry={leafGeometry} position={leaf.position} rotation={leaf.rotation} scale={leaf.scale} castShadow receiveShadow>
          <meshPhysicalMaterial map={leafTexture} emissive="#07150d" emissiveIntensity={0.2} roughness={0.31} metalness={0.02} clearcoat={0.58} clearcoatRoughness={0.24} side={THREE.DoubleSide} transparent />
        </mesh>
      ))}
      {data.cherries.map((cherry, index) => (
        <mesh key={`cherry-${index}`} position={cherry.position} scale={cherry.scale} castShadow>
          <sphereGeometry args={[0.058, 24, 18]} />
          <meshPhysicalMaterial color={cherry.ripe ? '#a92720' : '#6f7c35'} roughness={0.24} clearcoat={0.62} clearcoatRoughness={0.2} transparent />
        </mesh>
      ))}
    </group>
  );
}

function PlantScene({ progressRef }: { progressRef: ProgressRef }) {
  return <ProceduralCoffeeBranch progressRef={progressRef} />;
}

function FallingCherry({ progressRef }: { progressRef: ProgressRef }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const p = progressRef.current;
    const weight = sceneWeight(p, 0.105, 0.285, 0.018);
    const q = segment(p, 0.125, 0.245);
    const drop = q * q;
    group.current.visible = weight > 0.01;
    group.current.position.set(lerp(0.5, -0.08, q), lerp(0.72, -0.42, drop), lerp(0.05, 0.18, q));
    group.current.rotation.set(q * 2.2, q * 1.3, -q * 0.85);
    group.current.scale.setScalar(lerp(0.58, 0.9, q));
    group.current.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        const material = mesh.material as THREE.Material;
        material.opacity = weight;
        material.transparent = true;
      }
    });
  });
  return (
    <group ref={group}>
      <mesh castShadow scale={[1, 1.06, 1]}>
        <sphereGeometry args={[0.23, 40, 32]} />
        <meshStandardMaterial color="#9e1f1a" roughness={0.31} metalness={0.02} transparent />
      </mesh>
      <mesh position={[0, 0.24, 0]} rotation={[0.5, 0, -0.3]}>
        <cylinderGeometry args={[0.016, 0.026, 0.2, 10]} />
        <meshStandardMaterial color="#35401f" roughness={0.7} transparent />
      </mesh>
      <mesh position={[-0.062, 0.095, 0.19]} rotation={[0.8, 0.2, 0]} scale={[1, 0.42, 1]}>
        <sphereGeometry args={[0.022, 12, 8]} />
        <meshStandardMaterial color="#d85b42" roughness={0.28} transparent />
      </mesh>
    </group>
  );
}

function CherryPeel({ rotationY }: { rotationY: number }) {
  return (
    <group rotation={[0, rotationY, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[0.43, 28, 36, -0.86, 1.72, 0.08, Math.PI - 0.16]} />
        <meshStandardMaterial color="#a92720" roughness={0.27} metalness={0.025} side={THREE.FrontSide} transparent />
      </mesh>
      <mesh scale={0.982} castShadow>
        <sphereGeometry args={[0.43, 28, 36, -0.86, 1.72, 0.08, Math.PI - 0.16]} />
        <meshStandardMaterial color="#d99870" roughness={0.48} metalness={0} side={THREE.BackSide} transparent />
      </mesh>
    </group>
  );
}

function TransformationScene({ progressRef }: { progressRef: ProgressRef }) {
  const root = useRef<THREE.Group>(null);
  const peelRoot = useRef<THREE.Group>(null);
  const pulp = useRef<THREE.Mesh>(null);
  const seedLeft = useRef<THREE.Group>(null);
  const seedRight = useRef<THREE.Group>(null);
  const green = useMemo(() => new THREE.Color('#a8b58b'), []);
  const roastTint = useMemo(() => new THREE.Color('#6a3d27'), []);

  useFrame(() => {
    if (!root.current || !peelRoot.current || !pulp.current || !seedLeft.current || !seedRight.current) return;
    const p = progressRef.current;
    const weight = sceneWeight(p, 0.22, 0.445, 0.025);
    const q = segment(p, 0.245, 0.405);
    const split = smooth01((q - 0.04) / 0.36);
    const reveal = smooth01((q - 0.34) / 0.42);
    const beanOut = smooth01((q - 0.55) / 0.4);
    const shellFade = 1 - smooth01((q - 0.77) / 0.2);

    root.current.visible = weight > 0.01;
    root.current.position.set(0, lerp(0.02, 0.34, q), 0.1);
    root.current.rotation.y = q * 1.05;
    root.current.scale.setScalar(lerp(0.78, 1.3, q));
    root.current.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        const material = mesh.material as THREE.Material;
        material.opacity = weight;
        material.transparent = true;
      }
    });

    peelRoot.current.children.forEach((peel, index) => {
      const angle = index * Math.PI * 0.5;
      const side = index % 2 === 0 ? 1 : -1;
      peel.position.set(
        Math.cos(angle) * split * 0.32,
        (index < 2 ? 1 : -1) * split * 0.08,
        Math.sin(angle) * split * 0.27,
      );
      peel.rotation.set(
        split * (0.72 + index * 0.08),
        angle + split * side * 0.52,
        split * side * (1.08 + index * 0.1),
      );
      peel.scale.setScalar(1 + split * 0.035);
      peel.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          const material = mesh.material as THREE.Material;
          material.opacity = weight * shellFade;
          material.transparent = true;
        }
      });
    });

    const pulpScale = 0.72 + split * 0.08;
    pulp.current.scale.set(pulpScale, pulpScale * (1 - split * 0.42), pulpScale);
    (pulp.current.material as THREE.MeshPhysicalMaterial).opacity = weight * (1 - smooth01((q - 0.55) / 0.28)) * 0.78;

    seedLeft.current.position.set(-0.12 - reveal * 0.24, -0.02 + reveal * 0.04 - beanOut * 0.18, 0.02 - beanOut * 0.18);
    seedLeft.current.rotation.set(0.5 + reveal * 0.55, 0.2, -0.5 - reveal * 0.42);
    seedLeft.current.scale.setScalar(0.46 + reveal * 0.1 - beanOut * 0.08);
    setObjectOpacity(seedLeft.current, weight * (1 - beanOut * 0.72));

    seedRight.current.position.set(
      lerp(0.12 + reveal * 0.08, 0.08, beanOut),
      lerp(-0.02 + reveal * 0.11, 0.16, beanOut),
      lerp(0.04 + reveal * 0.06, 0.46, beanOut),
    );
    seedRight.current.rotation.set(
      lerp(0.4 - reveal * 0.18, 1.02, beanOut),
      lerp(-0.3, 0.58, beanOut),
      lerp(0.55 + reveal * 0.34, -0.12, beanOut),
    );
    seedRight.current.scale.setScalar(lerp(0.46 + reveal * 0.12, 0.66, beanOut));
    setObjectOpacity(seedRight.current, weight);
    const color = green.clone().lerp(roastTint, smooth01((q - 0.67) / 0.3) * 0.34);
    seedRight.current.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material as THREE.MeshStandardMaterial;
      if (material.color.getHexString() !== '24150f') material.color.copy(color);
    });
  });

  return (
    <group ref={root}>
      <group ref={peelRoot}>
        {[0, 1, 2, 3].map((index) => <CherryPeel key={index} rotationY={index * Math.PI * 0.5} />)}
      </group>
      <mesh ref={pulp} scale={0.72}>
        <sphereGeometry args={[0.4, 44, 30]} />
        <meshPhysicalMaterial color="#d79b68" roughness={0.18} transmission={0.2} thickness={0.34} transparent opacity={0.52} />
      </mesh>
      <group ref={seedLeft}><CoffeeBean color="#a8b58b" /></group>
      <group ref={seedRight}><CoffeeBean color="#a8b58b" /></group>
      <mesh position={[0, 0.43, 0]} rotation={[0.32, 0, -0.18]}>
        <cylinderGeometry args={[0.018, 0.03, 0.2, 10]} />
        <meshStandardMaterial color="#3d4725" roughness={0.72} transparent />
      </mesh>
    </group>
  );
}

function RoastingBeans({ progressRef }: { progressRef: ProgressRef }) {
  const root = useRef<THREE.Group>(null);
  const beans = useMemo(
    () => Array.from({ length: 18 }, (_, index) => ({
      x: Math.sin(index * 2.13) * 0.82,
      y: -0.15 + (index % 6) * 0.15,
      z: Math.cos(index * 1.71) * 0.55,
      r: index * 0.63,
      s: 0.32 + (index % 4) * 0.025,
    })),
    [],
  );

  useFrame(({ clock }) => {
    if (!root.current) return;
    const p = progressRef.current;
    const q = segment(p, 0.405, 0.535);
    const weight = sceneWeight(p, 0.39, 0.555, 0.018);
    root.current.visible = weight > 0.01;
    root.current.position.set(-0.08, -0.08, 0.08);
    root.current.rotation.y = q * 1.6;
    root.current.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        const material = mesh.material as THREE.MeshStandardMaterial;
        material.opacity = weight;
        material.transparent = true;
      }
    });
    const roastColor = new THREE.Color('#a5b183').lerp(new THREE.Color('#5b3523'), smooth01((q - 0.08) / 0.78));
    root.current.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material as THREE.MeshStandardMaterial;
      if (material.color.getHexString() !== '24150f') material.color.copy(roastColor);
    });
    root.current.children.forEach((child, index) => {
      const bean = beans[index];
      if (!bean) return;
      child.position.x = bean.x + Math.sin(clock.elapsedTime * 0.7 + index) * 0.03;
      child.position.y = bean.y + Math.sin(q * Math.PI + index * 0.7) * 0.24;
      child.position.z = bean.z + Math.cos(clock.elapsedTime * 0.6 + index) * 0.025;
      child.rotation.x = bean.r + q * 2.8;
      child.rotation.y = bean.r * 0.5 + q * 2.1;
    });
  });

  const color = lerpColor('#96a77a', '#5b3523', 0.72);
  return (
    <group ref={root}>
      {beans.map((bean, index) => (
        <CoffeeBean key={index} color={color} scale={bean.s} position={[bean.x, bean.y, bean.z]} rotation={[bean.r, bean.r * 0.5, 0]} />
      ))}
    </group>
  );
}

function RoastScene({ progressRef }: { progressRef: ProgressRef }) {
  return (
    <>
      <Model
        url="/models/roaster.glb"
        progressRef={progressRef}
        start={0.385}
        end={0.56}
        position={[-0.15, -1.05, -0.25]}
        rotation={[0, 0.18, 0]}
        scale={0.98}
        animate={(group, progress) => {
          const q = segment(progress, 0.405, 0.535);
          group.position.x = lerp(-0.5, -0.08, q);
          group.rotation.y = 0.34 - q * 0.22;
        }}
      />
      <RoastingBeans progressRef={progressRef} />
    </>
  );
}

function GrinderParticles({ progressRef }: { progressRef: ProgressRef }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin((i + 19) * 78.233) * 12543.231;
      const c = Math.sin((i + 37) * 39.425) * 24634.6345;
      const ra = a - Math.floor(a);
      const rb = b - Math.floor(b);
      const rc = c - Math.floor(c);
      positions[i * 3] = (ra - 0.5) * 0.18;
      positions[i * 3 + 1] = rb * 0.8;
      positions[i * 3 + 2] = (rc - 0.5) * 0.12;
    }
    const next = new THREE.BufferGeometry();
    next.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return next;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    if (!points.current) return;
    const p = progressRef.current;
    const q = segment(p, 0.55, 0.65);
    const weight = sceneWeight(p, 0.535, 0.675, 0.018) * smooth01((q - 0.18) / 0.5);
    points.current.visible = weight > 0.01;
    points.current.position.set(0.34, -0.06 - q * 0.55, 0.42);
    (points.current.material as THREE.PointsMaterial).opacity = weight * 0.72;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color="#8a5b39" size={0.012} transparent opacity={0} depthWrite={false} />
    </points>
  );
}

function FallingBeansToGrinder({ progressRef }: { progressRef: ProgressRef }) {
  const root = useRef<THREE.Group>(null);
  const beans = useMemo(() => Array.from({ length: 8 }, (_, i) => ({ x: -0.34 + i * 0.09, z: 0.16 + Math.sin(i) * 0.07, delay: i * 0.055 })), []);
  useFrame(() => {
    if (!root.current) return;
    const p = progressRef.current;
    const q = segment(p, 0.535, 0.65);
    const weight = sceneWeight(p, 0.515, 0.67, 0.016);
    root.current.visible = weight > 0.01;
    root.current.children.forEach((child, index) => {
      const item = beans[index];
      const local = clamp01((q - item.delay) / 0.58);
      child.position.set(item.x, lerp(0.94, 0.08, local * local), item.z);
      child.rotation.set(local * 3 + index, local * 2.4, index * 0.4);
      child.traverse((mesh) => {
        const m = mesh as THREE.Mesh;
        if (m.isMesh) {
          const material = m.material as THREE.Material;
          material.opacity = weight * (1 - smooth01((local - 0.82) / 0.18));
          material.transparent = true;
        }
      });
    });
  });
  return (
    <group ref={root}>
      {beans.map((bean, index) => <CoffeeBean key={index} color="#5b3523" scale={0.28} position={[bean.x, 1, bean.z]} />)}
    </group>
  );
}

function GrinderScene({ progressRef }: { progressRef: ProgressRef }) {
  return (
    <>
      <Model
        url="/models/grinder.glb"
        progressRef={progressRef}
        start={0.515}
        end={0.69}
        position={[0.12, -0.92, -0.05]}
        rotation={[0, -0.28, 0]}
        scale={2.25}
        animate={(group, progress) => {
          const q = segment(progress, 0.535, 0.66);
          group.rotation.y = -0.5 + q * 0.52;
          group.position.x = lerp(0.32, 0.02, q);
        }}
      />
      <FallingBeansToGrinder progressRef={progressRef} />
      <GrinderParticles progressRef={progressRef} />
    </>
  );
}

function EspressoScene({ progressRef }: { progressRef: ProgressRef }) {
  const liquid = useRef<THREE.Mesh>(null);
  const crema = useRef<THREE.Mesh>(null);
  const surface = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const p = progressRef.current;
    const q = segment(p, 0.68, 0.805);
    const weight = sceneWeight(p, 0.65, 0.835, 0.02);
    const pour = smooth01((q - 0.08) / 0.6);
    if (liquid.current) {
      liquid.current.visible = weight > 0.01 && pour > 0.01;
      liquid.current.scale.set(lerp(0.42, 1, pour), lerp(0.08, 1, pour), lerp(0.42, 1, pour));
      (liquid.current.material as THREE.MeshStandardMaterial).opacity = weight * pour;
    }
    if (crema.current && surface.current) {
      const fill = smooth01((q - 0.42) / 0.48);
      crema.current.visible = surface.current.visible = weight > 0.01 && fill > 0.01;
      surface.current.scale.setScalar(lerp(0.25, 1, fill));
      crema.current.scale.setScalar(lerp(0.18, 1, fill));
      (surface.current.material as THREE.MeshStandardMaterial).opacity = weight * fill;
      (crema.current.material as THREE.MeshStandardMaterial).opacity = weight * fill * 0.9;
    }
  });

  return (
    <>
      <Model
        url="/models/espresso-machine.glb"
        progressRef={progressRef}
        start={0.64}
        end={0.845}
        position={[-0.16, -0.9, -0.18]}
        rotation={[0, 0.05, 0]}
        scale={2.05}
        animate={(group, progress) => {
          const q = segment(progress, 0.66, 0.805);
          group.position.x = lerp(-0.28, 0.2, q);
          group.rotation.y = 0.24 - q * 0.19;
        }}
      />
      <Model
        url="/models/espresso-cup.glb"
        progressRef={progressRef}
        start={0.66}
        end={0.845}
        position={[0.3, -0.84, 0.4]}
        rotation={[0, -0.18, 0]}
        scale={5.2}
        animate={(group, progress) => {
          const q = segment(progress, 0.66, 0.805);
          group.position.x = lerp(0.52, 0.22, q);
          group.position.z = lerp(0.62, 0.4, q);
        }}
      />
      <mesh ref={liquid} position={[0.24, -0.45, 0.4]}>
        <cylinderGeometry args={[0.034, 0.045, 0.38, 24]} />
        <meshPhysicalMaterial color="#c66a28" emissive="#5a2108" emissiveIntensity={0.55} roughness={0.12} metalness={0.02} clearcoat={0.45} transparent opacity={0} />
      </mesh>
      <mesh ref={surface} position={[0.23, -0.565, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.17, 48]} />
        <meshStandardMaterial color="#2a140d" roughness={0.22} transparent opacity={0} />
      </mesh>
      <mesh ref={crema} position={[0.23, -0.558, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.06, 0.17, 48]} />
        <meshStandardMaterial color="#c88943" roughness={0.36} transparent opacity={0} />
      </mesh>
    </>
  );
}

function GoldLabel({ opacityRef }: { opacityRef: MutableRefObject<number> }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 1024, 1024);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#d6b77c';
      ctx.font = '500 176px Georgia, serif';
      ctx.letterSpacing = '18px';
      ctx.fillText('MIZIZI', 512, 420);
      ctx.font = '700 28px Arial, sans-serif';
      ctx.letterSpacing = '10px';
      ctx.fillText('KENYAN SPECIALTY COFFEE', 512, 505);
      ctx.strokeStyle = 'rgba(214,183,124,.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(312, 560);
      ctx.lineTo(712, 560);
      ctx.stroke();
      ctx.font = '400 25px Georgia, serif';
      ctx.fillText('ROOTED IN THE LAND', 512, 625);
      ctx.fillText('CRAFTED FOR THE MOMENT', 512, 668);
    }
    const next = new THREE.CanvasTexture(canvas);
    next.colorSpace = THREE.SRGBColorSpace;
    return next;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const clipMaterial = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (material.current) material.current.opacity = opacityRef.current;
    if (clipMaterial.current) clipMaterial.current.opacity = opacityRef.current;
  });
  return (
    <>
      <mesh position={[0, 0.07, 0.352]}>
        <planeGeometry args={[0.86, 0.86]} />
        <meshStandardMaterial ref={material} map={texture} transparent opacity={0} roughness={0.28} metalness={0.32} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      <mesh position={[0, 0.94, 0.03]}>
        <boxGeometry args={[0.68, 0.038, 0.075]} />
        <meshStandardMaterial ref={clipMaterial} color="#d6b77c" roughness={0.32} metalness={0.28} transparent opacity={0} />
      </mesh>
    </>
  );
}

function ProductScene({ progressRef }: { progressRef: ProgressRef }) {
  const labelOpacity = useRef(0);
  const beans = useMemo(() => Array.from({ length: 14 }, (_, index) => ({
    angle: (index / 14) * Math.PI * 2,
    radius: 0.62 + (index % 4) * 0.11,
    y: -0.82 + (index % 3) * 0.025,
    s: 0.24 + (index % 3) * 0.035,
  })), []);
  const scatter = useRef<THREE.Group>(null);
  const labelRig = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const p = progressRef.current;
    const weight = sceneWeight(p, 0.795, 1.01, 0.025);
    const q = segment(p, 0.805, 0.94);
    labelOpacity.current = weight * smooth01((q - 0.28) / 0.45);
    if (labelRig.current) {
      labelRig.current.position.set(0.02, lerp(-1.25, -0.18, q), 0.02);
      labelRig.current.rotation.set(lerp(0.1, 0, q), lerp(-1.15, -0.08, q), 0);
    }
    if (scatter.current) {
      scatter.current.visible = weight > 0.01;
      scatter.current.rotation.y = q * 0.34;
      scatter.current.children.forEach((child, index) => {
        const item = beans[index];
        const settle = smooth01((q - 0.1 - index * 0.015) / 0.6);
        child.position.set(Math.cos(item.angle) * item.radius, lerp(item.y + 0.8, item.y, settle), Math.sin(item.angle) * item.radius * 0.42);
        child.rotation.set(index * 0.7 + q * 0.6, index * 1.1, item.angle + Math.sin(clock.elapsedTime * 0.3 + index) * 0.02);
        child.traverse((mesh) => {
          const m = mesh as THREE.Mesh;
          if (m.isMesh) {
            const material = m.material as THREE.Material;
            material.opacity = weight * settle;
            material.transparent = true;
          }
        });
      });
    }
  });

  return (
    <>
      <Model
        url="/models/coffee-bag.glb"
        progressRef={progressRef}
        start={0.79}
        end={1.01}
        position={[0.02, -0.16, 0.02]}
        rotation={[0, -0.16, 0]}
        scale={0.88}
        tintForest
        animate={(group, progress) => {
          const q = segment(progress, 0.805, 0.94);
          group.position.y = lerp(-1.25, -0.18, q);
          group.rotation.y = lerp(-1.15, -0.08, q);
          group.rotation.x = lerp(0.1, 0, q);
        }}
      />
      <group ref={labelRig} position={[0.02, -0.16, 0.02]} scale={0.88}>
        <GoldLabel opacityRef={labelOpacity} />
      </group>
      <group ref={scatter}>
        {beans.map((bean, index) => <CoffeeBean key={index} color="#5b3523" scale={bean.s} />)}
      </group>
    </>
  );
}

function Atmosphere({ progressRef }: { progressRef: ProgressRef }) {
  const warm = useRef<THREE.PointLight>(null);
  const key = useRef<THREE.SpotLight>(null);
  const productKey = useRef<THREE.PointLight>(null);
  const productRim = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const p = progressRef.current;
    const warmth = smooth01((p - 0.38) / 0.2) * (1 - smooth01((p - 0.82) / 0.16));
    const productGlow = smooth01((p - 0.775) / 0.11);
    if (warm.current) warm.current.intensity = 0.9 + warmth * 5.2;
    if (key.current) key.current.intensity = 3.8 + warmth * 2.2 + productGlow * 0.8;
    if (productKey.current) productKey.current.intensity = productGlow * 5.8;
    if (productRim.current) productRim.current.intensity = productGlow * 3.2;
  });
  return (
    <>
      <ambientLight intensity={0.52} color="#d8e2cf" />
      <spotLight ref={key} position={[3.6, 4.8, 4.2]} angle={0.48} penumbra={0.72} intensity={3.8} color="#f0d7a5" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight ref={warm} position={[-2.2, 0.8, 2.4]} intensity={0.7} color="#c87432" distance={6} />
      <pointLight ref={productKey} position={[0.25, 1.05, 2.2]} intensity={0} color="#f3d59a" distance={4.5} />
      <pointLight ref={productRim} position={[-1.8, 1.6, -1.2]} intensity={0} color="#7fbf91" distance={5} />
      <directionalLight position={[-4, 2.4, -3]} intensity={0.82} color="#8fb195" />
      <Sparkles count={70} scale={[5, 3, 4]} size={1.4} speed={0.08} opacity={0.28} color="#d6b77c" position={[0, 0.7, 0]} />
    </>
  );
}

function ReadyProbe({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 8) onReady?.();
  });
  return null;
}

export default function CoffeeCanvas({ progressRef, onReady }: { progressRef: ProgressRef; onReady?: () => void }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [3.3, 1.25, 5.2], fov: 42, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      performance={{ min: 0.55 }}
    >
      <color attach="background" args={['#0b1210']} />
      <fog attach="fog" args={['#0b1210', 4.6, 9.8]} />
      <CameraRig progressRef={progressRef} />
      <Atmosphere progressRef={progressRef} />
      <Suspense fallback={null}>
        <PlantScene progressRef={progressRef} />
        <FallingCherry progressRef={progressRef} />
        <TransformationScene progressRef={progressRef} />
        <RoastScene progressRef={progressRef} />
        <GrinderScene progressRef={progressRef} />
        <EspressoScene progressRef={progressRef} />
        <ProductScene progressRef={progressRef} />
        <ContactShadows position={[0, -0.95, 0]} opacity={0.42} scale={7} blur={2.6} far={2.4} color="#050606" />
      </Suspense>
      <ReadyProbe onReady={onReady} />
    </Canvas>
  );
}
