import { Float, Text } from '@react-three/drei'
import React from 'react'

export function Character({ name, hair, clothes, position, rotation = 0, walking = false, hugging = false, time = 0 }) {
  const bob = walking ? Math.abs(Math.sin(time * 8)) * 0.09 : Math.sin(time * 2) * 0.025
  const armSwing = walking ? Math.sin(time * 8) * 0.35 : 0
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <group position={[0, bob, 0]}>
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
        <mesh castShadow position={[-0.16, 0.44 + (walking ? Math.sin(time * 8) * 0.06 : 0), 0]}>
          <capsuleGeometry args={[0.12, 0.44, 4, 8]} /><meshStandardMaterial color="#d9a486" />
        </mesh>
        <mesh castShadow position={[0.16, 0.44 - (walking ? Math.sin(time * 8) * 0.06 : 0), 0]}>
          <capsuleGeometry args={[0.12, 0.44, 4, 8]} /><meshStandardMaterial color="#d9a486" />
        </mesh>
        <mesh castShadow position={[-0.41, 1.17, 0]} rotation={[0, 0, hugging ? -1.3 : armSwing]}>
          <capsuleGeometry args={[0.105, 0.43, 4, 8]} /><meshStandardMaterial color={clothes} />
        </mesh>
        <mesh castShadow position={[0.41, 1.17, 0]} rotation={[0, 0, hugging ? 1.3 : -armSwing]}>
          <capsuleGeometry args={[0.105, 0.43, 4, 8]} /><meshStandardMaterial color={clothes} />
        </mesh>
      </group>
      <Float speed={1.4} floatIntensity={0.12} rotationIntensity={0}>
        <Text position={[0, 2.35, 0]} fontSize={0.2} color="#fff8ed" outlineWidth={0.018} outlineColor="#4a3641" anchorX="center">{name}</Text>
      </Float>
    </group>
  )
}
