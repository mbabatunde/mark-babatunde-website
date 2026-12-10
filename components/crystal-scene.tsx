"use client"

import { useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { EdgesGeometry, IcosahedronGeometry, type Group } from "three"

export interface CrystalColors {
  /** The solid's faces. */
  body: string
  /** Its edges and the wire shell around it. */
  line: string
}

interface SceneProps {
  colors: CrystalColors
  still: boolean
}

function Crystal({ colors, still }: SceneProps) {
  const tilt = useRef<Group>(null)
  const core = useRef<Group>(null)
  const shell = useRef<Group>(null)

  const coreGeometry = useMemo(() => new IcosahedronGeometry(1, 0), [])
  const coreEdges = useMemo(() => new EdgesGeometry(coreGeometry), [coreGeometry])
  const shellEdges = useMemo(() => new EdgesGeometry(new IcosahedronGeometry(1.7, 1)), [])

  useFrame((state, delta) => {
    if (still) return
    // Cap the step so a tab coming back from the background doesn't jump.
    const step = Math.min(delta, 1 / 20)
    const t = state.clock.elapsedTime
    if (core.current) {
      core.current.rotation.x += 0.18 * step
      core.current.rotation.y += 0.32 * step
      core.current.position.y = Math.sin(t * 0.9) * 0.08
    }
    if (shell.current) {
      shell.current.rotation.y -= 0.08 * step
      shell.current.rotation.z += 0.04 * step
    }
    // Lean gently toward the pointer.
    const target = tilt.current
    if (target) {
      target.rotation.x += (state.pointer.y * -0.3 - target.rotation.x) * 0.04
      target.rotation.y += (state.pointer.x * 0.4 - target.rotation.y) * 0.04
    }
  })

  return (
    <group ref={tilt}>
      <group ref={core} rotation={[0.4, 0.6, 0]}>
        <mesh geometry={coreGeometry}>
          <meshStandardMaterial color={colors.body} flatShading roughness={0.55} metalness={0.05} />
        </mesh>
        <lineSegments geometry={coreEdges}>
          <lineBasicMaterial color={colors.line} transparent opacity={0.55} />
        </lineSegments>
      </group>
      <group ref={shell} rotation={[0.2, 0.3, 0.1]}>
        <lineSegments geometry={shellEdges}>
          <lineBasicMaterial color={colors.line} transparent opacity={0.18} />
        </lineSegments>
      </group>
    </group>
  )
}

export default function CrystalScene({ active, ...props }: SceneProps & { active: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.4], fov: 40 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      // Render on demand while still or off screen; every frame otherwise.
      frameloop={active && !props.still ? "always" : "demand"}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={2.6} />
      <directionalLight position={[-4, -1, 2]} intensity={0.7} />
      <Crystal {...props} />
    </Canvas>
  )
}
