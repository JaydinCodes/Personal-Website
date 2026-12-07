'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei/core/Environment'
import { Lightformer } from '@react-three/drei/core/Lightformer'
import { MathUtils } from 'three'

function Form({ pointer, active, onReady }) {
  const form = useRef(null)
  const flecks = useRef(null)
  const frameReady = useRef(false)
  const phase = useRef(0)
  const invalidate = useThree((state) => state.invalidate)
  const positions = useMemo(() => {
    const points = new Float32Array(186)
    for (let index = 0; index < points.length; index += 3) {
      const angle = index * 2.399963
      const radius = 1.65 + (Math.sin(index * 11) + 1) * 0.67
      points[index] = Math.sin(angle) * radius
      points[index + 1] = Math.cos(angle) * radius * 0.83
      points[index + 2] = Math.sin(angle * 3) * 1.5
    }
    return points
  }, [])

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(invalidate, 1000 / 30)
    return () => window.clearInterval(timer)
  }, [active, invalidate])

  useFrame((state, delta) => {
    const elapsed = Math.min(delta, 0.04)
    phase.current += elapsed
    const { horizontal, vertical } = pointer.current
    form.current.rotation.x = MathUtils.damp(form.current.rotation.x, 0.42 + vertical * 0.27, 3, elapsed)
    form.current.rotation.y = MathUtils.damp(form.current.rotation.y, -0.48 + horizontal * 0.33 + Math.sin(phase.current * 0.44) * 0.55, 2.4, elapsed)
    form.current.position.y = Math.sin(phase.current * 0.9) * 0.12
    flecks.current.rotation.z += elapsed * 0.05
    if (!frameReady.current) {
      frameReady.current = true
      onReady(true)
    }
  })

  return <>
    <Environment resolution={128} frames={1}>
      <Lightformer position={[0, 2.8, 2.5]} rotation={[0.3, 0, -0.5]} scale={[5, 1.8]} intensity={5} color="#e3e6ff" />
      <Lightformer position={[-3, 0, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[3.5, 0.85]} intensity={4} color="#bcb4ff" />
      <Lightformer position={[2.5, -2, 0.1]} rotation={[0, Math.PI / 2, 0.45]} scale={[4, 0.8]} intensity={3} color="#dbff69" />
      <Lightformer position={[0, -2, -2]} rotation={[0, Math.PI, -0.65]} scale={[4, 2]} intensity={1.6} color="#6354dd" />
    </Environment>
    <group ref={form} rotation={[0.42, -0.48, 0.31]}>
      <mesh>
        <torusKnotGeometry args={[1.15, 0.32, 180, 30, 2, 3]} />
        <meshStandardMaterial color="#b5b3c8" metalness={0.94} roughness={0.235} envMapIntensity={1.2} />
      </mesh>
      <mesh rotation={[0.86, -0.55, -0.42]}>
        <torusGeometry args={[2.02, 0.008, 5, 90]} />
        <meshBasicMaterial color="#b3a4ed" transparent opacity={0.48} />
      </mesh>
      <mesh position={[1.8, 0.93, 0.6]} rotation={[0.4, 0.4, 0.5]}>
        <octahedronGeometry args={[0.14]} />
        <meshStandardMaterial color="#dfff62" metalness={0.25} roughness={0.25} />
      </mesh>
      <mesh position={[-1.8, -0.98, 0.4]}>
        <octahedronGeometry args={[0.093]} />
        <meshBasicMaterial color="#c9b9fc" wireframe />
      </mesh>
    </group>
    <points ref={flecks}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color="#cfc4f9" size={0.022} transparent opacity={0.65} depthWrite={false} />
    </points>
  </>
}

export default function Sculpture({ pointer, active, onReady }) {
  return <Canvas camera={{ position: [0, 0, 6.9], fov: 38 }} dpr={[1, 1.25]} frameloop="demand" gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
    <Form pointer={pointer} active={active} onReady={onReady} />
  </Canvas>
}