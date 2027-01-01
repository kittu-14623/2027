import React, { forwardRef, useRef } from 'react'
import { Float, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

export const Character = forwardRef(function Character({ name, hair, clothes, outfit, position, walking = false, hugging = false, pose = 'idle' }, forwardedRef) {
  const body = useRef(null)
  const leftArm = useRef(null)
  const rightArm = useRef(null)
  const leftLeg = useRef(null)
  const rightLeg = useRef(null)
  const dressEmbroidery = Array.from({ length: 18 }, (_, index) => {
    const row = Math.floor(index / 6)
    const column = index % 6
    const x = (column - 2.5) * 0.105
    const y = 0.34 + row * 0.18
    const radius = 0.53 - ((y - 0.16) / 0.98) * 0.24
    const z = Math.sqrt(Math.max(0.01, radius ** 2 - x ** 2)) + 0.008
    return { x, y, z, key: index }
  })
  const shirtPattern = Array.from({ length: 24 }, (_, index) => {
    const row = Math.floor(index / 6)
    const column = index % 6
    const angle = (column / 6) * Math.PI * 2
    return {
      x: Math.sin(angle) * 0.34,
      y: 0.83 + row * 0.15,
      z: Math.cos(angle) * 0.34,
      rotation: -angle,
      key: index,
    }
  })

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const moving = forwardedRef?.current?.userData.walking ?? walking
    const embracing = forwardedRef?.current?.userData.hugging ?? hugging
    const currentPose = forwardedRef?.current?.userData.pose ?? pose
    if (body.current) {
      body.current.position.y = currentPose === 'sit' ? -0.42 + Math.sin(time * 2) * 0.025 : currentPose === 'kneel' ? -0.28 : moving ? Math.abs(Math.sin(time * 8)) * 0.08 : Math.sin(time * 2) * 0.022
      body.current.rotation.x = currentPose === 'sit' ? -0.12 : currentPose === 'kneel' ? -0.32 : 0
      body.current.rotation.z = embracing ? Math.sin(time * 2.5) * 0.035 : 0
    }
    if (leftArm.current) {
      leftArm.current.rotation.set(embracing ? -1.3 : currentPose === 'kneel' ? -0.45 : 0, 0, embracing ? 0.56 + Math.sin(time * 2.5) * 0.035 : moving ? Math.sin(time * 8) * 0.28 : 0)
    }
    if (rightArm.current) {
      rightArm.current.rotation.set(embracing ? -1.3 : currentPose === 'kneel' ? -0.65 : 0, 0, embracing ? -0.56 - Math.sin(time * 2.5) * 0.035 : moving ? -Math.sin(time * 8) * 0.28 : 0)
    }
    if (leftLeg.current) leftLeg.current.rotation.x = currentPose === 'sit' ? -0.8 : currentPose === 'kneel' ? -1.2 : moving ? Math.sin(time * 8) * 0.35 : 0
    if (rightLeg.current) rightLeg.current.rotation.x = currentPose === 'sit' ? -0.8 : currentPose === 'kneel' ? 0.15 : moving ? -Math.sin(time * 8) * 0.35 : 0
  })

  return (
    <group ref={forwardedRef} position={position}>
      <group ref={body}>
        {outfit === 'dress' ? <>
          <mesh castShadow position={[0, 0.65, 0]}><cylinderGeometry args={[0.53, 0.29, 0.98, 24]} /><meshStandardMaterial color={clothes} roughness={0.88} /></mesh>
          <mesh castShadow position={[0, 1.19, 0]}><capsuleGeometry args={[0.29, 0.3, 5, 10]} /><meshStandardMaterial color={clothes} roughness={0.82} /></mesh>
          {[0.2, 0.38].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[y === 0.2 ? 0.49 : 0.4, 0.012, 5, 32]} /><meshStandardMaterial color="#d7b778" metalness={0.35} roughness={0.6} /></mesh>)}
          {dressEmbroidery.map(({ x, y, z, key }) => <mesh key={key} position={[x, y, z]} rotation={[0, 0, Math.PI / 4]}><octahedronGeometry args={[0.026, 0]} /><meshStandardMaterial color="#e8d5a9" roughness={0.8} /></mesh>)}
        </> : <>
          <mesh castShadow position={[0, 1.05, 0]}><capsuleGeometry args={[0.34, 0.52, 5, 10]} /><meshStandardMaterial color={clothes} roughness={0.82} /></mesh>
          {shirtPattern.map(({ x, y, z, rotation, key }) => <mesh key={key} position={[x, y, z]} rotation={[0, rotation, Math.PI / 4]}><octahedronGeometry args={[0.035, 0]} /><meshStandardMaterial color="#777268" roughness={0.8} /></mesh>)}
          <mesh position={[0, 1.05, 0.335]}><boxGeometry args={[0.035, 0.42, 0.012]} /><meshStandardMaterial color="#d3cabb" /></mesh>
        </>}
        <mesh castShadow position={[0, 1.72, 0]}><sphereGeometry args={[0.32, 20, 16]} /><meshStandardMaterial color="#f1c8a5" roughness={0.85} /></mesh>
        <mesh castShadow position={[0, 1.9, -0.055]}><sphereGeometry args={[0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color={hair} roughness={0.9} /></mesh>
        <mesh position={[-0.105, 1.73, 0.285]}><sphereGeometry args={[0.025, 8, 8]} /><meshStandardMaterial color="#34262c" /></mesh>
        <mesh position={[0.105, 1.73, 0.285]}><sphereGeometry args={[0.025, 8, 8]} /><meshStandardMaterial color="#34262c" /></mesh>
        {outfit === 'dress' ? <>
          {[-0.22, 0.22].map((x) => <mesh key={x} castShadow position={[x, 1.49, -0.12]}><capsuleGeometry args={[0.105, 0.5, 5, 8]} /><meshStandardMaterial color={hair} roughness={0.9} /></mesh>)}
          <mesh position={[0, 1.38, 0.28]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.12, 0.012, 5, 20]} /><meshStandardMaterial color="#d7b778" metalness={0.45} /></mesh>
          {[-0.16, 0.16].map((x) => <mesh key={x} castShadow position={[x, 0.055, 0.08]}><boxGeometry args={[0.19, 0.1, 0.34]} /><meshStandardMaterial color="#6c5558" roughness={0.7} /></mesh>)}
        </> : <>
          {[[-0.105, 1.73, 0.31], [0.105, 1.73, 0.31]].map(([x, y, z]) => <mesh key={x} position={[x, y, z]}><boxGeometry args={[0.13, 0.075, 0.025]} /><meshStandardMaterial color="#171719" metalness={0.4} roughness={0.32} /></mesh>)}
          <mesh position={[0, 1.73, 0.32]}><boxGeometry args={[0.08, 0.022, 0.025]} /><meshStandardMaterial color="#171719" metalness={0.4} roughness={0.32} /></mesh>
          <mesh ref={leftLeg} castShadow position={[-0.16, 0.44, 0]}><capsuleGeometry args={[0.12, 0.44, 4, 8]} /><meshStandardMaterial color="#252429" roughness={0.88} /></mesh>
          <mesh ref={rightLeg} castShadow position={[0.16, 0.44, 0]}><capsuleGeometry args={[0.12, 0.44, 4, 8]} /><meshStandardMaterial color="#252429" roughness={0.88} /></mesh>
          {[-0.16, 0.16].map((x) => <mesh key={x} castShadow position={[x, 0.08, 0.08]}><boxGeometry args={[0.23, 0.12, 0.36]} /><meshStandardMaterial color="#35333a" roughness={0.65} /></mesh>)}
        </>}
        <group ref={leftArm} position={[-0.37, 1.48, 0]}>
          <mesh castShadow position={[0, -0.28, 0]}><capsuleGeometry args={[0.09, 0.34, 4, 8]} /><meshStandardMaterial color={clothes} /></mesh>
          <mesh castShadow position={[0, -0.53, 0]}><sphereGeometry args={[0.095, 12, 10]} /><meshStandardMaterial color="#f1c8a5" roughness={0.85} /></mesh>
        </group>
        <group ref={rightArm} position={[0.37, 1.48, 0]}>
          <mesh castShadow position={[0, -0.28, 0]}><capsuleGeometry args={[0.09, 0.34, 4, 8]} /><meshStandardMaterial color={clothes} /></mesh>
          <mesh castShadow position={[0, -0.53, 0]}><sphereGeometry args={[0.095, 12, 10]} /><meshStandardMaterial color="#f1c8a5" roughness={0.85} /></mesh>
        </group>
      </group>
      <Float speed={1.4} floatIntensity={0.12} rotationIntensity={0}>
        <Html position={[0, 2.35, 0]} center><span className="world-name">{name}</span></Html>
      </Float>
    </group>
  )
})
