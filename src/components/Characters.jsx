import React, { forwardRef, useRef } from 'react'
import { Float, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

export const Character = forwardRef(function Character({ name, hair, clothes, position, walking = false, hugging = false }, forwardedRef) {
  const body = useRef(null)
  const leftArm = useRef(null)
  const rightArm = useRef(null)
  const leftLeg = useRef(null)
  const rightLeg = useRef(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const moving = forwardedRef?.current?.userData.walking ?? walking
    const embracing = forwardedRef?.current?.userData.hugging ?? hugging
    if (body.current) body.current.position.y = moving ? Math.abs(Math.sin(time * 8)) * 0.08 : Math.sin(time * 2) * 0.022
    if (leftArm.current) leftArm.current.rotation.z = embracing ? -1.15 : moving ? Math.sin(time * 8) * 0.28 : 0
    if (rightArm.current) rightArm.current.rotation.z = embracing ? 1.15 : moving ? -Math.sin(time * 8) * 0.28 : 0
    if (leftLeg.current) leftLeg.current.rotation.x = moving ? Math.sin(time * 8) * 0.35 : 0
    if (rightLeg.current) rightLeg.current.rotation.x = moving ? -Math.sin(time * 8) * 0.35 : 0
  })

  return (
    <group ref={forwardedRef} position={position}>
      <group ref={body}>
        <mesh castShadow position={[0, 1.05, 0]}>
          <capsuleGeometry args={[0.34, 0.52, 5, 10]} /><meshStandardMaterial color={clothes} roughness={0.82} />
        </mesh>
        <mesh castShadow position={[0, 1.72, 0]}>
          <sphereGeometry args={[0.32, 20, 16]} /><meshStandardMaterial color="#f1c8a5" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, 1.9, -0.055]}>
          <sphereGeometry args={[0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color={hair} roughness={0.9} />
        </mesh>
        <mesh position={[-0.105, 1.73, 0.285]}><sphereGeometry args={[0.025, 8, 8]} /><meshStandardMaterial color="#34262c" /></mesh>
        <mesh position={[0.105, 1.73, 0.285]}><sphereGeometry args={[0.025, 8, 8]} /><meshStandardMaterial color="#34262c" /></mesh>
        <mesh ref={leftLeg} castShadow position={[-0.16, 0.44, 0]}>
          <capsuleGeometry args={[0.12, 0.44, 4, 8]} /><meshStandardMaterial color="#d9a486" />
        </mesh>
        <mesh ref={rightLeg} castShadow position={[0.16, 0.44, 0]}>
          <capsuleGeometry args={[0.12, 0.44, 4, 8]} /><meshStandardMaterial color="#d9a486" />
        </mesh>
        <mesh ref={leftArm} castShadow position={[-0.41, 1.17, 0]}>
          <capsuleGeometry args={[0.105, 0.43, 4, 8]} /><meshStandardMaterial color={clothes} />
        </mesh>
        <mesh ref={rightArm} castShadow position={[0.41, 1.17, 0]}>
          <capsuleGeometry args={[0.105, 0.43, 4, 8]} /><meshStandardMaterial color={clothes} />
        </mesh>
      </group>
      <Float speed={1.4} floatIntensity={0.12} rotationIntensity={0}>
        <Text position={[0, 2.35, 0]} fontSize={0.2} color="#fff8ed" outlineWidth={0.018} outlineColor="#4a3641" anchorX="center">{name}</Text>
      </Float>
    </group>
  )
})
