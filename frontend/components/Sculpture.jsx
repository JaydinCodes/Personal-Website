'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector2 } from 'three'

const vertexShader = [
  'varying vec2 vUv;',
  'void main() {',
  '  vUv = uv;',
  '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
  '}',
].join('\n')

const fragmentShader = [
  'uniform vec2 uPointer;',
  'uniform float uTime;',
  'varying vec2 vUv;',
  'void main() {',
  '  vec2 uv = vUv;',
  '  vec2 lattice = abs(fract(uv * vec2(18.0, 14.0)) - 0.5);',
  '  float lines = smoothstep(0.44, 0.49, max(lattice.x, lattice.y));',
  '  float ripple = 0.5 + 0.5 * sin(uv.x * 13.0 + uv.y * 7.0 - uTime * 1.7);',
  '  float light = exp(-5.0 * length(uv - uPointer));',
  '  vec3 graphite = vec3(0.12, 0.14, 0.18);',
  '  vec3 ivory = vec3(0.80, 0.82, 0.74);',
  '  vec3 lime = vec3(0.70, 0.96, 0.34);',
  '  vec3 color = mix(graphite, ivory, 0.18 + light * 0.48);',
  '  color += lines * mix(ivory, lime, ripple) * (0.24 + 0.52 * light);',
  '  gl_FragColor = vec4(color, 1.0);',
  '}',
].join('\n')

const plates = [
  { y: -0.92, w: 3.25, d: 2.5, color: '#777b75' },
  { y: -0.16, w: 2.95, d: 2.24, color: '#c4c8b9' },
  { y: 0.6, w: 2.6, d: 1.96, color: '#dedfd5' },
]
const nodes = [[-0.74,-0.45],[0.74,-0.45],[-0.74,0.45],[0.74,0.45],[0,0]]

function Form({ pointer, active, onReady }) {
  const form = useRef(null)
  const frameReady = useRef(false)
  const phase = useRef(0)
  const invalidate = useThree((state) => state.invalidate)
  const uniforms = useMemo(() => ({ uPointer: { value: new Vector2(0.5,0.5) }, uTime: { value: 0 } }), [])

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(invalidate, 1000 / 30)
    return () => window.clearInterval(timer)
  }, [active, invalidate])

  useFrame((_, delta) => {
    const elapsed = Math.min(delta, 0.04)
    if (active) phase.current += elapsed
    const { horizontal, vertical } = pointer.current
    form.current.rotation.x = MathUtils.damp(form.current.rotation.x, vertical * 0.19, 3, elapsed)
    form.current.rotation.y = MathUtils.damp(form.current.rotation.y, -0.13 + horizontal * 0.48 + Math.sin(phase.current * 0.46) * 0.21, 3, elapsed)
    form.current.position.y = Math.sin(phase.current * 0.85) * 0.075
    uniforms.uPointer.value.x = MathUtils.damp(uniforms.uPointer.value.x, (horizontal + 1) / 2, 4, elapsed)
    uniforms.uPointer.value.y = MathUtils.damp(uniforms.uPointer.value.y, (1 - vertical) / 2, 4, elapsed)
    uniforms.uTime.value = phase.current
    if (!frameReady.current) { frameReady.current = true; onReady(true) }
  })

  return <>
    <ambientLight intensity={1.8} />
    <directionalLight position={[3,6,5]} intensity={3.2} color="#ffffff" />
    <directionalLight position={[-4,2,-3]} intensity={2.0} color="#c2cba7" />
    <group ref={form} rotation={[0,-0.13,0]}>
      {plates.map(({ y,w,d,color }, index) => <group key={y} position={[0,y,0]}>
        <mesh><boxGeometry args={[w,0.14,d]} /><meshStandardMaterial color={color} metalness={0.32} roughness={0.42} /></mesh>
        <mesh position={[0,0.075,0]} rotation={[-Math.PI / 2,0,0]}>
          <planeGeometry args={[w - 0.1,d - 0.1]} />
          {index === 2 ? <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} toneMapped={false} /> : <meshStandardMaterial color="#414641" metalness={0.45} roughness={0.52} />}
        </mesh>
        {nodes.map(([x,z],nodeIndex) => <mesh key={nodeIndex} position={[x,0.19,z]}>
          <boxGeometry args={[index === 2 ? 0.26 : 0.43,0.23,index === 2 ? 0.26 : 0.38]} />
          <meshStandardMaterial color={nodeIndex === 4 ? '#cbef71' : '#d9dacf'} emissive={nodeIndex === 4 ? '#7d9c2a' : '#000000'} emissiveIntensity={0.45} roughness={0.35} />
        </mesh>)}
      </group>)}
      {[[-1.12,-0.83],[-1.12,0.83],[1.12,-0.83],[1.12,0.83]].map(([x,z],index) => <mesh key={index} position={[x,-0.16,z]}>
        <cylinderGeometry args={[0.025,0.025,1.43,8]} /><meshBasicMaterial color="#aab6a1" transparent opacity={0.63} />
      </mesh>)}
      <mesh position={[0,-1.24,0]} rotation={[-Math.PI / 2,0,0]}><ringGeometry args={[1.78,1.79,64]} /><meshBasicMaterial color="#a9bb91" transparent opacity={0.5} /></mesh>
    </group>
  </>
}

export default function Sculpture({ pointer, active, onReady }) {
  return <Canvas camera={{ position: [4.5,3.25,6.6], fov: 36 }} dpr={[1,1.25]} frameloop="demand" gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
    <Form pointer={pointer} active={active} onReady={onReady} />
  </Canvas>
}
