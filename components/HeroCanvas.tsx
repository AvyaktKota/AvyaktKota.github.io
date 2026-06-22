"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

/**
 * HeroCanvas: the WebGL centerpiece, a living neural network.
 *
 * ~110 nodes sit in a clustered 3D layout, wired to their nearest neighbors.
 * Signals (bright dots) travel along the edges in real time; when a signal
 * reaches a node it "fires" that node and cascades new signals down its
 * outgoing edges, so activation spreads in waves. Hovering fires the nearest
 * node and bursts a cascade from that point. The whole structure slowly orbits,
 * and spontaneous firings keep it alive with no input.
 *
 * Rendering is deliberately cheap so it can be the hero without wrecking
 * Lighthouse:
 *  - Three draw calls: edges (LineSegments), nodes (Points), signals (Points).
 *  - Node/edge positions are static; only small per-frame attribute updates
 *    (activation, signal positions) touch the GPU. No geometry rebuilds.
 *  - Glow is faked with soft additive points, so there is NO post-processing
 *    pass (no bloom/chromatic EffectComposer), which keeps fill rate low.
 *  - Imported via next/dynamic({ ssr:false }) so three.js is code-split out of
 *    the initial bundle and never runs on the server.
 *  - An IntersectionObserver parks the render loop when off-screen; DPR clamped.
 *  - Under prefers-reduced-motion it renders a static gradient and never mounts
 *    the Canvas.
 */
export default function HeroCanvas() {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (reduced) return <StaticFallback />;

  return (
    <div ref={containerRef} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.6]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0, 7], fov: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <NeuralNetwork />
      </Canvas>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Network construction                                                       */
/* -------------------------------------------------------------------------- */

const NODE_COUNT = 110;
const NEIGHBORS = 3; // edges from each node to its k nearest neighbors
const MAX_SIGNALS = 140;

interface NetworkData {
  positions: Float32Array; // node positions (NODE_COUNT * 3)
  nodeIndex: Float32Array; // per-node index attribute
  edges: [number, number][]; // unique edges
  linePositions: Float32Array; // edge endpoints (edges*2 * 3)
  lineNode: number[]; // node index for each line vertex
  adjacency: number[][]; // outgoing neighbors per node
}

/** Build clustered nodes, connect nearest neighbors, derive line geometry. */
function buildNetwork(): NetworkData {
  // A few cluster centers give the cloud structure instead of uniform noise.
  const clusters = 5;
  const centers: THREE.Vector3[] = [];
  for (let i = 0; i < clusters; i++) {
    centers.push(
      new THREE.Vector3(
        (Math.random() - 0.5) * 5.5,
        (Math.random() - 0.5) * 4.5,
        (Math.random() - 0.5) * 4.5,
      ),
    );
  }

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    const c = centers[i % clusters];
    pts.push(
      new THREE.Vector3(
        c.x + (Math.random() - 0.5) * 3.2,
        c.y + (Math.random() - 0.5) * 3.2,
        c.z + (Math.random() - 0.5) * 3.2,
      ),
    );
  }

  const positions = new Float32Array(NODE_COUNT * 3);
  const nodeIndex = new Float32Array(NODE_COUNT);
  pts.forEach((p, i) => {
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
    nodeIndex[i] = i;
  });

  // Nearest-neighbor edges (deduped), plus an adjacency list for cascades.
  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  const adjacency: number[][] = Array.from({ length: NODE_COUNT }, () => []);

  for (let i = 0; i < NODE_COUNT; i++) {
    const dists = pts
      .map((p, j) => ({ j, d: pts[i].distanceToSquared(p) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, NEIGHBORS);

    for (const { j } of dists) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (edgeSet.has(key)) continue;
      edgeSet.add(key);
      edges.push([i, j]);
      adjacency[i].push(j);
      adjacency[j].push(i);
    }
  }

  const linePositions = new Float32Array(edges.length * 2 * 3);
  const lineNode: number[] = [];
  edges.forEach(([a, b], e) => {
    linePositions[e * 6] = pts[a].x;
    linePositions[e * 6 + 1] = pts[a].y;
    linePositions[e * 6 + 2] = pts[a].z;
    linePositions[e * 6 + 3] = pts[b].x;
    linePositions[e * 6 + 4] = pts[b].y;
    linePositions[e * 6 + 5] = pts[b].z;
    lineNode.push(a, b);
  });

  return {
    positions,
    nodeIndex,
    edges,
    linePositions,
    lineNode,
    adjacency,
  };
}

/* -------------------------------------------------------------------------- */
/* Simulation + rendering                                                     */
/* -------------------------------------------------------------------------- */

function NeuralNetwork() {
  const groupRef = useRef<THREE.Group>(null);
  const nodeActAttr = useRef<THREE.BufferAttribute>(null);
  const lineActAttr = useRef<THREE.BufferAttribute>(null);
  const signalPosAttr = useRef<THREE.BufferAttribute>(null);
  const signalBrightAttr = useRef<THREE.BufferAttribute>(null);

  const { camera, size } = useThree();

  const net = useMemo(buildNetwork, []);

  // --- Mutable simulation state (kept in refs, never triggers re-render) ----
  const sim = useRef({
    // Per-node activation level (decays toward 0).
    activation: new Float32Array(NODE_COUNT).fill(0),
    // Signal pool. `active` marks a slot in use.
    sigActive: new Uint8Array(MAX_SIGNALS),
    sigFrom: new Int32Array(MAX_SIGNALS),
    sigTo: new Int32Array(MAX_SIGNALS),
    sigT: new Float32Array(MAX_SIGNALS),
    sigSpeed: new Float32Array(MAX_SIGNALS),
    spontaneousTimer: 0,
    fireCooldown: 0,
  });

  // Per-frame attribute buffers for the signal Points (positions + brightness).
  const signalPositions = useMemo(
    () => new Float32Array(MAX_SIGNALS * 3),
    [],
  );
  const signalBright = useMemo(() => new Float32Array(MAX_SIGNALS), []);
  const nodeAct = useMemo(() => new Float32Array(NODE_COUNT), []);
  const lineAct = useMemo(
    () => new Float32Array(net.lineNode.length),
    [net.lineNode.length],
  );

  // Pointer (normalized device coords) + a throttle for hover firing.
  const pointer = useRef({ x: 0, y: 0, has: false });

  /** Allocate a signal traveling from node `from` toward node `to`. */
  const spawnSignal = (from: number, to: number) => {
    const s = sim.current;
    for (let i = 0; i < MAX_SIGNALS; i++) {
      if (!s.sigActive[i]) {
        s.sigActive[i] = 1;
        s.sigFrom[i] = from;
        s.sigTo[i] = to;
        s.sigT[i] = 0;
        s.sigSpeed[i] = 0.6 + Math.random() * 0.9;
        return;
      }
    }
  };

  /** Fire a node: light it up and cascade signals down some of its edges. */
  const fireNode = (i: number, prob: number) => {
    const s = sim.current;
    s.activation[i] = 1;
    for (const j of net.adjacency[i]) {
      if (Math.random() < prob) spawnSignal(i, j);
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.current.has = true;
    };
    const onLeave = () => {
      pointer.current.has = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Reused scratch vector for projecting nodes to screen space.
  const scratch = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = sim.current;
    const group = groupRef.current;
    if (!group) return;

    // Slow orbit + gentle pointer parallax.
    group.rotation.y += dt * 0.12;
    group.rotation.x += (pointer.current.y * 0.25 - group.rotation.x) * 0.04;

    // Decay activations toward rest.
    const decay = Math.pow(0.12, dt); // ~ per-second decay factor
    for (let i = 0; i < NODE_COUNT; i++) s.activation[i] *= decay;

    // Advance signals; on arrival, fire the destination and cascade.
    for (let i = 0; i < MAX_SIGNALS; i++) {
      if (!s.sigActive[i]) {
        signalBright[i] = 0;
        signalPositions[i * 3] = 9999; // park off-screen
        continue;
      }
      s.sigT[i] += s.sigSpeed[i] * dt;
      const from = s.sigFrom[i];
      const to = s.sigTo[i];

      if (s.sigT[i] >= 1) {
        s.sigActive[i] = 0;
        signalBright[i] = 0;
        signalPositions[i * 3] = 9999;
        // Cascade with decreasing probability so waves fade out, not explode.
        if (
          s.activation[to] < 0.6 &&
          countActive(s.sigActive) < MAX_SIGNALS - NEIGHBORS
        ) {
          fireNode(to, 0.45);
        } else {
          s.activation[to] = 1;
        }
        continue;
      }

      // Interpolate position along the edge; brightness peaks mid-travel.
      const t = s.sigT[i];
      const ax = net.positions[from * 3];
      const ay = net.positions[from * 3 + 1];
      const az = net.positions[from * 3 + 2];
      const bx = net.positions[to * 3];
      const by = net.positions[to * 3 + 1];
      const bz = net.positions[to * 3 + 2];
      signalPositions[i * 3] = ax + (bx - ax) * t;
      signalPositions[i * 3 + 1] = ay + (by - ay) * t;
      signalPositions[i * 3 + 2] = az + (bz - az) * t;
      signalBright[i] = Math.sin(Math.PI * t);
    }

    // Spontaneous firing keeps the network alive without any input.
    s.spontaneousTimer -= dt;
    if (s.spontaneousTimer <= 0) {
      s.spontaneousTimer = 0.6 + Math.random() * 1.2;
      fireNode((Math.random() * NODE_COUNT) | 0, 0.7);
    }

    // Hover: fire the node nearest the pointer (throttled by a cooldown).
    s.fireCooldown -= dt;
    if (pointer.current.has && s.fireCooldown <= 0) {
      let best = -1;
      let bestD = 0.05; // squared NDC distance threshold
      group.updateWorldMatrix(true, false);
      for (let i = 0; i < NODE_COUNT; i++) {
        scratch
          .set(
            net.positions[i * 3],
            net.positions[i * 3 + 1],
            net.positions[i * 3 + 2],
          )
          .applyMatrix4(group.matrixWorld)
          .project(camera);
        const dx = scratch.x - pointer.current.x;
        const dy = scratch.y - pointer.current.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best >= 0) {
        fireNode(best, 0.85);
        s.fireCooldown = 0.12;
      }
    }

    // Push activation into the node + line attributes (with a small rest floor
    // so the structure is always faintly visible).
    for (let i = 0; i < NODE_COUNT; i++) {
      nodeAct[i] = Math.max(s.activation[i], 0.12);
    }
    for (let v = 0; v < net.lineNode.length; v++) {
      lineAct[v] = s.activation[net.lineNode[v]];
    }

    // Flag the GPU buffers we mutated.
    if (nodeActAttr.current) {
      (nodeActAttr.current.array as Float32Array).set(nodeAct);
      nodeActAttr.current.needsUpdate = true;
    }
    if (lineActAttr.current) {
      (lineActAttr.current.array as Float32Array).set(lineAct);
      lineActAttr.current.needsUpdate = true;
    }
    if (signalPosAttr.current) {
      (signalPosAttr.current.array as Float32Array).set(signalPositions);
      signalPosAttr.current.needsUpdate = true;
    }
    if (signalBrightAttr.current) {
      (signalBrightAttr.current.array as Float32Array).set(signalBright);
      signalBrightAttr.current.needsUpdate = true;
    }
  });

  // Pixel ratio uniform shared by the point materials.
  const dpr = useMemo(
    () =>
      typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.6) : 1,
    [],
  );

  return (
    <group ref={groupRef}>
      {/* Edges */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[net.linePositions, 3]}
          />
          <bufferAttribute
            ref={lineActAttr}
            attach="attributes-aAct"
            args={[new Float32Array(net.lineNode.length), 1]}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={lineVertex}
          fragmentShader={lineFragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Nodes */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[net.positions, 3]}
          />
          <bufferAttribute
            ref={nodeActAttr}
            attach="attributes-aAct"
            args={[new Float32Array(NODE_COUNT), 1]}
          />
        </bufferGeometry>
        <shaderMaterial
          uniforms={{ uDpr: { value: dpr } }}
          vertexShader={nodeVertex}
          fragmentShader={nodeFragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Signals */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            ref={signalPosAttr}
            attach="attributes-position"
            args={[signalPositions, 3]}
          />
          <bufferAttribute
            ref={signalBrightAttr}
            attach="attributes-aBright"
            args={[signalBright, 1]}
          />
        </bufferGeometry>
        <shaderMaterial
          uniforms={{ uDpr: { value: dpr } }}
          vertexShader={signalVertex}
          fragmentShader={signalFragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

/** Count signals currently in flight (used to cap cascade growth). */
function countActive(arr: Uint8Array): number {
  let n = 0;
  for (let i = 0; i < arr.length; i++) n += arr[i];
  return n;
}

/* -------------------------------------------------------------------------- */
/* Shaders                                                                     */
/* -------------------------------------------------------------------------- */

const nodeVertex = /* glsl */ `
  uniform float uDpr;
  attribute float aAct;
  varying float vAct;
  void main() {
    vAct = aAct;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // Active nodes swell; size attenuates with distance.
    gl_PointSize = (10.0 + aAct * 34.0) * uDpr * (1.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const nodeFragment = /* glsl */ `
  precision highp float;
  varying float vAct;
  void main() {
    // Soft round glow.
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float core = smoothstep(0.5, 0.0, d);
    float glow = core * core;
    // Cyan at rest, blowing out to white as it fires.
    vec3 cyan = vec3(0.22, 0.88, 0.78);
    vec3 white = vec3(0.95, 1.0, 0.99);
    vec3 col = mix(cyan, white, vAct);
    gl_FragColor = vec4(col, glow * (0.35 + vAct * 0.65));
  }
`;

const lineVertex = /* glsl */ `
  attribute float aAct;
  varying float vAct;
  void main() {
    vAct = aAct;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const lineFragment = /* glsl */ `
  precision highp float;
  varying float vAct;
  void main() {
    // Faint teal at rest, brightening toward cyan when its nodes are active.
    vec3 dim = vec3(0.10, 0.34, 0.32);
    vec3 bright = vec3(0.22, 0.88, 0.78);
    vec3 col = mix(dim, bright, vAct);
    gl_FragColor = vec4(col, 0.16 + vAct * 0.6);
  }
`;

const signalVertex = /* glsl */ `
  uniform float uDpr;
  attribute float aBright;
  varying float vBright;
  void main() {
    vBright = aBright;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (6.0 + aBright * 16.0) * uDpr * (1.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const signalFragment = /* glsl */ `
  precision highp float;
  varying float vBright;
  void main() {
    if (vBright <= 0.001) discard; // skip parked/unused signals
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float glow = smoothstep(0.5, 0.0, d);
    glow *= glow;
    // Violet traveling pulse, blowing to white at its peak.
    vec3 violet = vec3(0.55, 0.36, 0.96);
    vec3 white = vec3(0.95, 0.95, 1.0);
    vec3 col = mix(violet, white, vBright * 0.7);
    gl_FragColor = vec4(col, glow * vBright);
  }
`;

/* -------------------------------------------------------------------------- */
/* Reduced-motion / loading fallback                                          */
/* -------------------------------------------------------------------------- */

/**
 * Static cyan gradient shown under prefers-reduced-motion (and reused as the
 * dynamic() loading state). No animation, no WebGL.
 */
export function StaticFallback() {
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-canvas">
      <div className="absolute right-[10%] top-[14%] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(56,225,200,0.16),transparent_60%)] blur-2xl" />
      <div className="absolute left-[6%] top-[32%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.12),transparent_60%)] blur-2xl" />
    </div>
  );
}
