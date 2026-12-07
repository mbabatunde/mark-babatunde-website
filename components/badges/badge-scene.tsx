"use client"

import { useEffect, useMemo, useRef, type RefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Environment, Lightformer } from "@react-three/drei"
import * as THREE from "three"
import { BADGE_CENTER, BADGES, type BadgeInteraction } from "./badge-data"

const THICKNESS = 0.2
const RIM = 0.16 // how far the raised rim reaches in from the edge
const RECESS = 0.035 // how far the face sits below the rim
const FACE_RADIUS = 1 - RIM - 0.04

// A coin in profile: rounded outer edge, a raised rim, and a recessed face,
// spun around its axis. Built for radius 1 and scaled per badge.
function createCoinGeometry() {
  const h = THICKNESS / 2
  const bevel = 0.07
  const top: THREE.Vector2[] = [new THREE.Vector2(1, 0), new THREE.Vector2(1, h - bevel)]
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    top.push(new THREE.Vector2(1 - bevel + bevel * Math.cos(a), h - bevel + bevel * Math.sin(a)))
  }
  top.push(
    new THREE.Vector2(1 - RIM, h),
    new THREE.Vector2(1 - RIM - 0.04, h - RECESS),
    new THREE.Vector2(0, h - RECESS)
  )
  // Lathe profiles run bottom to top, so mirror the upper half beneath it.
  const bottom = top
    .slice(1)
    .reverse()
    .map((p) => new THREE.Vector2(p.x, -p.y))
  const geometry = new THREE.LatheGeometry([...bottom, ...top], 96)
  // Point the faces along z, toward the camera.
  geometry.rotateX(Math.PI / 2)
  return geometry
}

const TEXTURE_SIZE = 512

function createCanvas() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = TEXTURE_SIZE
  return canvas
}

function finishTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

const INKS = {
  dark: { highlight: "rgba(255,255,255,0.45)", ink: "rgba(22,22,26,0.82)" },
  light: { highlight: "rgba(0,0,0,0.45)", ink: "rgba(236,237,240,0.9)" },
}

// Draws the shape twice: an offset copy just below, then the ink on top, so
// it reads as cut into the metal.
function engrave(
  canvas: HTMLCanvasElement,
  ink: keyof typeof INKS,
  draw: (ctx: CanvasRenderingContext2D, color: string) => void
) {
  const ctx = canvas.getContext("2d")!
  ctx.clearRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE)
  ctx.save()
  ctx.translate(0, 3)
  draw(ctx, INKS[ink].highlight)
  ctx.restore()
  draw(ctx, INKS[ink].ink)
}

function createIconTexture(svgMarkup: string, ink: keyof typeof INKS, invalidate: () => void) {
  const canvas = createCanvas()
  const texture = finishTexture(canvas)
  const load = (color: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = reject
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
        svgMarkup.replaceAll("currentColor", color)
      )}`
    })

  const size = TEXTURE_SIZE * 0.5
  const offset = (TEXTURE_SIZE - size) / 2
  Promise.all([load(INKS[ink].highlight), load(INKS[ink].ink)])
    .then(([highlightImage, inkImage]) => {
      const ctx = canvas.getContext("2d")!
      ctx.drawImage(highlightImage, offset, offset + 3, size, size)
      ctx.drawImage(inkImage, offset, offset, size, size)
      texture.needsUpdate = true
      invalidate()
    })
    .catch(() => {
      // Leave the face plain rather than break the scene.
    })
  return texture
}

function createTextTexture(lines: [string, string], ink: keyof typeof INKS, fontFamily: string) {
  const canvas = createCanvas()
  engrave(canvas, ink, (ctx, color) => {
    ctx.fillStyle = color
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = `600 64px ${fontFamily}`
    ctx.fillText(lines[0], TEXTURE_SIZE / 2, TEXTURE_SIZE / 2 - 38, TEXTURE_SIZE * 0.62)
    ctx.font = `500 40px ${fontFamily}`
    ctx.fillText(lines[1], TEXTURE_SIZE / 2, TEXTURE_SIZE / 2 + 34, TEXTURE_SIZE * 0.62)
  })
  return finishTexture(canvas)
}

interface Spring {
  x: number
  v: number
}

function stepSpring(spring: Spring, target: number, stiffness: number, damping: number, dt: number) {
  // Two half steps keep stiff springs stable at low frame rates.
  for (let i = 0; i < 2; i++) {
    const h = dt / 2
    spring.v += (-stiffness * (spring.x - target) - damping * spring.v) * h
    spring.x += spring.v * h
  }
  return Math.abs(spring.x - target) > 1e-3 || Math.abs(spring.v) > 1e-3
}

interface BadgeProps {
  index: number
  geometry: THREE.BufferGeometry
  metal: string
  front: THREE.Texture
  back: THREE.Texture
  position: [number, number]
  radius: number
  interaction: RefObject<BadgeInteraction>
  reducedMotion: boolean
}

function Badge({ index, geometry, metal, front, back, position, radius, interaction, reducedMotion }: BadgeProps) {
  const ref = useRef<THREE.Group>(null)
  // Badges pop in one after another, spinning into place.
  const state = useRef({
    scale: { x: reducedMotion ? 1 : 0, v: 0 },
    flip: { x: reducedMotion ? 0 : -Math.PI * 2, v: 0 },
    tiltX: 0,
    tiltY: 0,
    startAt: reducedMotion ? 0 : 0.15 + index * 0.08,
  })

  useFrame((three, delta) => {
    const group = ref.current
    const it = interaction.current
    if (!group || !it) return

    const s = state.current
    const dt = Math.min(delta, 1 / 30)
    const t = three.clock.elapsedTime
    const hovered = it.hovered === index
    const idle = reducedMotion ? 0 : 1

    const scaleTarget = t >= s.startAt ? (hovered ? 1.07 : 1) : 0
    const flipTarget = it.flips[index] * Math.PI
    let moving: boolean
    if (reducedMotion) {
      s.scale.x = scaleTarget
      s.flip.x = flipTarget
      moving = false
    } else {
      const scaling = stepSpring(s.scale, scaleTarget, 220, 16, dt)
      const flipping = stepSpring(s.flip, flipTarget, 70, 11, dt)
      moving = scaling || flipping || t < s.startAt
    }

    const tiltXTarget = hovered ? -it.pointer.y * 0.45 : 0
    const tiltYTarget = hovered ? it.pointer.x * 0.55 : 0
    s.tiltX = THREE.MathUtils.damp(s.tiltX, tiltXTarget, 9, dt)
    s.tiltY = THREE.MathUtils.damp(s.tiltY, tiltYTarget, 9, dt)
    moving ||= Math.abs(s.tiltX - tiltXTarget) > 1e-3 || Math.abs(s.tiltY - tiltYTarget) > 1e-3

    group.position.set(
      position[0],
      position[1] + Math.sin(t * 1.1 + index * 0.9) * 0.05 * radius * idle,
      0
    )
    group.rotation.set(
      s.tiltX + Math.cos(t * 0.7 + index) * 0.07 * idle,
      s.flip.x + s.tiltY + Math.sin(t * 0.5 + index * 1.3) * 0.16 * idle,
      0
    )
    group.scale.setScalar(radius * Math.max(s.scale.x, 1e-4))

    // The scene only draws on demand: keep asking while anything moves.
    if (it.visible && (moving || idle)) three.invalidate()
  })

  const faceZ = THICKNESS / 2 - RECESS + 0.002
  return (
    <group ref={ref} scale={1e-4}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={metal}
          metalness={1}
          roughness={0.28}
          clearcoat={0.6}
          clearcoatRoughness={0.2}
        />
      </mesh>
      <mesh position-z={faceZ}>
        <circleGeometry args={[FACE_RADIUS, 64]} />
        <meshStandardMaterial map={front} transparent metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position-z={-faceZ} rotation-y={Math.PI}>
        <circleGeometry args={[FACE_RADIUS, 64]} />
        <meshStandardMaterial map={back} transparent metalness={0.4} roughness={0.45} />
      </mesh>
    </group>
  )
}

function BadgeGrid({
  icons,
  interaction,
  reducedMotion,
}: {
  icons: string[]
  interaction: RefObject<BadgeInteraction>
  reducedMotion: boolean
}) {
  const viewport = useThree((s) => s.viewport)
  const invalidate = useThree((s) => s.invalidate)
  const geometry = useMemo(createCoinGeometry, [])

  const textures = useMemo(() => {
    const fontFamily = getComputedStyle(document.body).fontFamily || "sans-serif"
    return BADGES.map((badge, i) => ({
      front: createIconTexture(icons[i], badge.ink, invalidate),
      back: createTextTexture(badge.back, badge.ink, fontFamily),
    }))
  }, [icons, invalidate])

  useEffect(() => {
    if (interaction.current) interaction.current.invalidate = invalidate
  }, [interaction, invalidate])

  useEffect(
    () => () => {
      geometry.dispose()
      textures.forEach(({ front, back }) => {
        front.dispose()
        back.dispose()
      })
    },
    [geometry, textures]
  )

  // Same grid as the overlay: six across when wide, three by two when not.
  const cols = viewport.width / viewport.height > 2.5 ? 6 : 3
  const rows = Math.ceil(BADGES.length / cols)
  const cellW = viewport.width / cols
  const cellH = viewport.height / rows
  const radius = Math.min(cellW * 0.36, cellH * 0.33)

  return BADGES.map((badge, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    return (
      <Badge
        key={badge.id}
        index={i}
        geometry={geometry}
        metal={badge.metal}
        front={textures[i].front}
        back={textures[i].back}
        position={[
          -viewport.width / 2 + cellW * (col + 0.5),
          viewport.height / 2 - cellH * (row + BADGE_CENTER),
        ]}
        radius={radius}
        interaction={interaction}
        reducedMotion={reducedMotion}
      />
    )
  })
}

export default function BadgeScene({
  icons,
  interaction,
  reducedMotion,
  onReady,
}: {
  icons: string[]
  interaction: RefObject<BadgeInteraction>
  reducedMotion: boolean
  onReady: () => void
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ position: [0, 0, 14], fov: 18 }}
      onCreated={() => onReady()}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 6]} intensity={1.4} />
      {/* Studio lighting built in place, so nothing is fetched at runtime. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 6]} scale={[12, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 1, 4]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={1} position={[6, -2, 4]} scale={[3, 8, 1]} />
        <Lightformer form="ring" intensity={2} position={[3, 3, 7]} scale={2} />
      </Environment>
      <BadgeGrid icons={icons} interaction={interaction} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
