'use client'

import { Stars } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { getSkyPalette } from '@/lib/sky'
import type { Mood } from '@/lib/weather-codes'

export type WeatherSceneProps = {
  mood: Mood
  isDay: boolean
  cloudCover: number
  windSpeed: number
  intensity: number
}

const input = { x: 0, y: 0, scroll: 0, motion: 1 }
const MAX_DELTA = 0.05
const CLOUD_COUNT = 10
const PARTICLE_COUNT = 900

function seededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.22, 'rgba(255,255,255,0.5)')
  gradient.addColorStop(0.55, 'rgba(255,255,255,0.12)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function Sky({ top, bottom }: { top: string; bottom: string }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color(top) },
          uBottom: { value: new THREE.Color(bottom) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDirection;
          void main() {
            vDirection = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uBottom;
          varying vec3 vDirection;
          void main() {
            float height = smoothstep(-0.3, 0.45, vDirection.y);
            gl_FragColor = vec4(mix(uBottom, uTop, height), 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    // The initial colors seed the uniforms; later changes are eased in useFrame.
    [],
  )
  const target = useMemo(() => new THREE.Color(), [])

  useEffect(() => () => material.dispose(), [material])

  useFrame((_, delta) => {
    const ease = 1 - Math.exp(-Math.min(delta, MAX_DELTA) * 2)
    material.uniforms.uTop.value.lerp(target.set(top), ease)
    material.uniforms.uBottom.value.lerp(target.set(bottom), ease)
  })

  return (
    <mesh scale={60} material={material}>
      <sphereGeometry args={[1, 32, 16]} />
    </mesh>
  )
}

function Celestial({
  isDay,
  visibility,
  compact,
}: {
  isDay: boolean
  visibility: number
  compact: boolean
}) {
  const group = useRef<THREE.Group>(null!)
  const body = useRef<THREE.Mesh>(null!)
  const halo = useRef<THREE.SpriteMaterial>(null!)
  const glow = useMemo(createGlowTexture, [])
  const size = compact ? 0.72 : 1

  useEffect(() => () => glow.dispose(), [glow])

  useFrame((state, delta) => {
    const dt = Math.min(delta, MAX_DELTA)
    const scale = THREE.MathUtils.damp(group.current.scale.x, size, 3, dt)
    group.current.scale.setScalar(scale)
    body.current.rotation.y += dt * 0.05 * input.motion
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.04 * input.motion
    halo.current.opacity = THREE.MathUtils.damp(
      halo.current.opacity,
      (isDay ? 0.9 : 0.5) * visibility * pulse,
      2,
      dt,
    )
  })

  return (
    <group ref={group} position={compact ? [0, 1.55, -1] : [2.5, 0.55, -1]} scale={0.001}>
      <sprite scale={isDay ? [9, 9, 1] : [5.5, 5.5, 1]}>
        <spriteMaterial
          ref={halo}
          map={glow}
          color={isDay ? '#ffb347' : '#8ea6ff'}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
          opacity={0}
        />
      </sprite>
      <mesh ref={body}>
        <sphereGeometry args={[1.1, 64, 48]} />
        {isDay ? (
          <meshBasicMaterial color="#ffd58a" toneMapped={false} />
        ) : (
          <meshStandardMaterial
            color="#d5dbe8"
            roughness={0.95}
            emissive="#7f93c9"
            emissiveIntensity={0.18}
          />
        )}
      </mesh>
    </group>
  )
}

type CloudSpec = {
  x: number
  y: number
  z: number
  scale: number
  speed: number
  puffs: { x: number; y: number; z: number; radius: number }[]
}

function buildClouds(): CloudSpec[] {
  const random = seededRandom(42)
  return Array.from({ length: CLOUD_COUNT }, () => {
    const puffCount = 5 + Math.floor(random() * 3)
    return {
      x: (random() - 0.5) * 14,
      y: 1 + random() * 1.9,
      z: random() * 2.4,
      scale: 0.65 + random() * 0.6,
      speed: 0.08 + random() * 0.12,
      puffs: Array.from({ length: puffCount }, (_, index) => {
        const centered = index - (puffCount - 1) / 2
        const falloff = 1 - Math.abs(centered) / puffCount
        return {
          x: centered * 0.55 + (random() - 0.5) * 0.2,
          y: (random() - 0.3) * 0.3,
          z: (random() - 0.5) * 0.5,
          radius: (0.34 + random() * 0.26) * (0.6 + falloff * 0.7),
        }
      }),
    }
  })
}

function Clouds({ active, color, wind }: { active: number; color: string; wind: number }) {
  const specs = useMemo(buildClouds, [])
  const groups = useRef<(THREE.Group | null)[]>([])
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 20, 16), [])
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0 }),
    // The initial color seeds the material; later changes are eased in useFrame.
    [],
  )
  const target = useMemo(() => new THREE.Color(), [])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, MAX_DELTA)
    material.color.lerp(target.set(color), 1 - Math.exp(-dt * 2))
    const drift = (0.4 + Math.min(wind, 60) / 30) * input.motion

    specs.forEach((spec, index) => {
      const group = groups.current[index]
      if (!group) return
      group.position.x += spec.speed * drift * dt
      if (group.position.x > 8) group.position.x = -8
      group.position.y =
        spec.y + Math.sin(state.clock.elapsedTime * 0.3 + index) * 0.08 * input.motion
      group.scale.setScalar(
        THREE.MathUtils.damp(group.scale.x, index < active ? spec.scale : 0.001, 2.5, dt),
      )
    })
  })

  return (
    <>
      {specs.map((spec, index) => (
        <group
          key={index}
          ref={(element) => {
            groups.current[index] = element
          }}
          position={[spec.x, spec.y, spec.z]}
          scale={0.001}
        >
          {spec.puffs.map((puff, puffIndex) => (
            <mesh
              key={puffIndex}
              geometry={geometry}
              material={material}
              position={[puff.x, puff.y, puff.z]}
              scale={puff.radius}
            />
          ))}
        </group>
      ))}
    </>
  )
}

function Precipitation({
  kind,
  intensity,
  wind,
}: {
  kind: 'rain' | 'snow'
  intensity: number
  wind: number
}) {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const particles = useMemo(() => {
    const random = seededRandom(kind === 'rain' ? 7 : 11)
    return Array.from({ length: PARTICLE_COUNT }, () => ({
      x: (random() - 0.5) * 16,
      y: random() * 12 - 6,
      z: (random() - 0.5) * 8 - 1,
      speed: 0.6 + random() * 0.8,
      phase: random() * Math.PI * 2,
    }))
  }, [kind])

  useFrame((state, delta) => {
    const dt = Math.min(delta, MAX_DELTA) * Math.max(input.motion, 0.25)
    const count = Math.floor(PARTICLE_COUNT * intensity)
    mesh.current.count = count
    if (count === 0) return

    const fall = kind === 'rain' ? 9 : 1.1
    const slant = kind === 'rain' ? Math.min(wind / 60, 0.5) : 0
    const tilt = Math.atan(slant * 0.5)

    for (let index = 0; index < count; index++) {
      const particle = particles[index]
      particle.y -= fall * particle.speed * dt
      particle.x +=
        kind === 'rain'
          ? slant * fall * particle.speed * dt * 0.5
          : Math.sin(state.clock.elapsedTime + particle.phase) * 0.35 * dt
      if (particle.y < -6) particle.y = 6
      if (particle.x > 8) particle.x = -8
      dummy.position.set(particle.x, particle.y, particle.z)
      dummy.rotation.z = tilt
      dummy.updateMatrix()
      mesh.current.setMatrixAt(index, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, PARTICLE_COUNT]} frustumCulled={false}>
      {kind === 'rain' ? (
        <boxGeometry args={[0.012, 0.36, 0.012]} />
      ) : (
        <sphereGeometry args={[0.035, 8, 8]} />
      )}
      <meshBasicMaterial
        color={kind === 'rain' ? '#b9d2ff' : '#ffffff'}
        transparent
        opacity={kind === 'rain' ? 0.55 : 0.9}
        depthWrite={false}
      />
    </instancedMesh>
  )
}

function Lightning() {
  const light = useRef<THREE.PointLight>(null!)
  const nextStrike = useRef(2)

  useFrame((state, delta) => {
    if (state.clock.elapsedTime > nextStrike.current) {
      light.current.intensity = 400
      nextStrike.current = state.clock.elapsedTime + 2.5 + Math.random() * 5
    }
    light.current.intensity = THREE.MathUtils.damp(light.current.intensity, 0, 9, delta)
  })

  return (
    <pointLight
      ref={light}
      position={[1, 2.5, 3]}
      color="#cdd6ff"
      intensity={0}
      distance={30}
      decay={2}
    />
  )
}

function World({
  mood,
  isDay,
  cloudCover,
  windSpeed,
  intensity,
  reducedMotion,
}: WeatherSceneProps & { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const compact = useThree((state) => state.size.width < 768)
  const palette = getSkyPalette(mood, isDay)

  const activeClouds =
    mood === 'clear'
      ? Math.round((cloudCover / 100) * 3)
      : mood === 'cloudy'
        ? 4 + Math.round((cloudCover / 100) * 4)
        : mood === 'storm'
          ? CLOUD_COUNT
          : 9
  const celestialVisibility =
    mood === 'clear' ? 1 : mood === 'cloudy' ? 1 - (cloudCover / 100) * 0.55 : 0.25
  const wet = mood === 'rain' || mood === 'storm'

  useFrame((_, delta) => {
    const dt = Math.min(delta, MAX_DELTA)
    const { rotation, position } = group.current
    rotation.y = THREE.MathUtils.damp(rotation.y, input.x * 0.1 * input.motion, 3, dt)
    rotation.x = THREE.MathUtils.damp(rotation.x, -input.y * 0.06 * input.motion, 3, dt)
    position.y = THREE.MathUtils.damp(position.y, Math.min(input.scroll * 0.003, 2.5), 4, dt)
  })

  return (
    <>
      <Sky top={palette.top} bottom={palette.bottom} />
      <ambientLight intensity={isDay ? 1.1 : 0.45} color={palette.light} />
      <directionalLight position={[5, 4, 5]} intensity={isDay ? 2.2 : 1.1} color={palette.light} />
      <group ref={group}>
        <group visible={!isDay && (mood === 'clear' || mood === 'cloudy')}>
          <Stars radius={40} depth={12} count={2500} factor={3} saturation={0} fade speed={0.4} />
        </group>
        <Celestial
          key={isDay ? 'sun' : 'moon'}
          isDay={isDay}
          visibility={celestialVisibility}
          compact={compact}
        />
        <Clouds active={activeClouds} color={palette.cloud} wind={windSpeed} />
        <Precipitation kind="rain" intensity={wet ? intensity : 0} wind={windSpeed} />
        <Precipitation kind="snow" intensity={mood === 'snow' ? intensity : 0} wind={windSpeed} />
        {mood === 'storm' && !reducedMotion && <Lightning />}
      </group>
    </>
  )
}

export default function WeatherScene(props: WeatherSceneProps) {
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => {
      setReducedMotion(query.matches)
      input.motion = query.matches ? 0.15 : 1
    }
    const onPointerMove = (event: PointerEvent) => {
      input.x = (event.clientX / window.innerWidth) * 2 - 1
      input.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    const onScroll = () => {
      input.scroll = window.scrollY
    }

    syncMotion()
    onScroll()
    query.addEventListener('change', syncMotion)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      query.removeEventListener('change', syncMotion)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 9], fov: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <World {...props} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
