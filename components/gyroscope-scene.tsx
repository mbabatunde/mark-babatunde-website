"use client"

import { useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import type { Group } from "three"

// Each ring sits inside the one before it and turns on its own axis, so the
// motions compound the way a real gimbal's do.
const RINGS = [
  { radius: 1.6, axis: "y", speed: 0.22 },
  { radius: 1.32, axis: "x", speed: 0.31 },
  { radius: 1.04, axis: "y", speed: -0.42 },
  { radius: 0.76, axis: "x", speed: 0.55 },
] as const

const TUBE = 0.018

interface SceneProps {
  color: string
  core: string
  still: boolean
}

function Rings({ color, core, still }: SceneProps) {
  const tilt = useRef<Group>(null)
  const rings = useRef<(Group | null)[]>([])

  useFrame((state, delta) => {
    if (still) return
    // Cap the step so a tab coming back from the background doesn't jump.
    const step = Math.min(delta, 1 / 20)
    RINGS.forEach((ring, i) => {
      const group = rings.current[i]
      if (group) group.rotation[ring.axis] += ring.speed * step
    })
    // Lean gently toward the pointer.
    const target = tilt.current
    if (target) {
      target.rotation.x += (state.pointer.y * -0.25 - target.rotation.x) * 0.04
      target.rotation.y += (state.pointer.x * 0.35 - target.rotation.y) * 0.04
    }
  })

  // Nest the rings: each one's group holds the next.
  const nested = RINGS.reduceRight<React.ReactNode>(
    (inner, ring, i) => (
      <group
        ref={(group) => {
          rings.current[i] = group
        }}
        // A resting pose, so the still version (and the first frame) reads
        // as a gimbal rather than flat circles.
        rotation={[i * 0.5 + 0.3, i * 0.7, 0]}
      >
        <mesh>
          <torusGeometry args={[ring.radius, TUBE, 16, 160]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
        </mesh>
        {inner}
      </group>
    ),
    <mesh>
      <sphereGeometry args={[0.26, 48, 48]} />
      <meshStandardMaterial color={core} roughness={0.4} metalness={0.1} />
    </mesh>
  )

  return (
    <group ref={tilt} rotation={[0.25, -0.35, 0]}>
      {nested}
    </group>
  )
}

export default function GyroscopeScene({ active, ...props }: SceneProps & { active: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov: 40 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      // Render on demand while still or off screen; every frame otherwise.
      frameloop={active && !props.still ? "always" : "demand"}
      aria-hidden="true"
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <directionalLight position={[-4, -2, -3]} intensity={0.8} />
      <Rings {...props} />
    </Canvas>
  )
}
