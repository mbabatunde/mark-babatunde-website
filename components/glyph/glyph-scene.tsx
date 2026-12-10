"use client"

import { useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import {
  BufferGeometry,
  DodecahedronGeometry,
  EdgesGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  TetrahedronGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  BoxGeometry,
  type Group,
} from "three"

export type GlyphShape = "icosa" | "octa" | "tetra" | "dodeca" | "torus" | "knot" | "cube"

export interface GlyphColors {
  body: string
  line: string
  accent: string
}

function geometryFor(shape: GlyphShape): BufferGeometry {
  switch (shape) {
    case "octa":
      return new OctahedronGeometry(1.05, 0)
    case "tetra":
      return new TetrahedronGeometry(1.15, 0)
    case "dodeca":
      return new DodecahedronGeometry(1, 0)
    case "torus":
      return new TorusGeometry(0.78, 0.3, 6, 14)
    case "knot":
      return new TorusKnotGeometry(0.62, 0.2, 48, 6, 2, 3)
    case "cube":
      return new BoxGeometry(1.25, 1.25, 1.25)
    default:
      return new IcosahedronGeometry(1, 0)
  }
}

interface SceneProps {
  shape: GlyphShape
  colors: GlyphColors
  /** The glyph's host is hovered or focused: spin up and lean in. */
  hot: boolean
  still: boolean
}

function Solid({ shape, colors, hot, still }: SceneProps) {
  const spin = useRef<Group>(null)
  const speed = useRef(1)
  const geometry = useMemo(() => geometryFor(shape), [shape])
  // A knot's edges are a hairball at this size; its wireframe reads better.
  const edges = useMemo(() => (shape === "knot" ? null : new EdgesGeometry(geometry, 1)), [geometry, shape])

  useFrame((state, delta) => {
    const node = spin.current
    if (!node || still) return
    const step = Math.min(delta, 1 / 20)
    // Ease the speed toward its target, so hover spins up instead of snapping.
    speed.current += ((hot ? 5 : 1) - speed.current) * Math.min(1, step * 6)
    node.rotation.y += 0.35 * speed.current * step
    node.rotation.x += 0.12 * speed.current * step
    const lean = hot ? 0.18 : 0
    node.position.y += (Math.sin(state.clock.elapsedTime * 1.4) * 0.05 + lean * 0.2 - node.position.y) * 0.1
  })

  return (
    <group ref={spin} rotation={[0.5, 0.6, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={colors.body} flatShading roughness={0.6} transparent opacity={shape === "knot" ? 0.9 : 1} />
      </mesh>
      {edges ? (
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={hot ? colors.accent : colors.line} />
        </lineSegments>
      ) : (
        <mesh geometry={geometry}>
          <meshBasicMaterial color={hot ? colors.accent : colors.line} wireframe transparent opacity={0.35} />
        </mesh>
      )}
    </group>
  )
}

export default function GlyphScene({ active, ...props }: SceneProps & { active: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.2], fov: 38 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      // Draw every frame only while on screen and allowed to move.
      frameloop={active && !props.still ? "always" : "demand"}
      aria-hidden="true"
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <directionalLight position={[-4, -2, 2]} intensity={0.6} />
      <Solid {...props} />
    </Canvas>
  )
}
