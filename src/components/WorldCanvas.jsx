import React, { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Character } from './Characters.jsx'

const START = new THREE.Vector3(0, 0, 13)
const PLACES = {
  swing: new THREE.Vector3(-12, 0, 3),
  proposal: new THREE.Vector3(11, 0, -3),
  music: new THREE.Vector3(0, 0, -8),
}
const ZONES = [
  { id: 'swing', name: 'Swing', position: PLACES.swing, radius: 4 },
  { id: 'proposal', name: 'Proposal garden', position: PLACES.proposal, radius: 4 },
  { id: 'music', name: 'Mela stage', position: PLACES.music, radius: 5 },
]

function Stars() {
  const points = useMemo(() => {
    let seed = 73
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
    const vertices = new Float32Array(450 * 3)
    for (let index = 0; index < 450; index += 1) {
      vertices[index * 3] = (random() - 0.5) * 100
      vertices[index * 3 + 1] = 9 + random() * 28
      vertices[index * 3 + 2] = (random() - 0.5) * 100
    }
    return vertices
  }, [])
  return <points position={[0, 0, -8]}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[points, 3]} /></bufferGeometry>
    <pointsMaterial color="#fff0c8" size={0.12} sizeAttenuation transparent opacity={0.9} />
  </points>
}

function Grass() {
  const tufts = useMemo(() => Array.from({ length: 140 }, (_, index) => {
    const x = Math.sin(index * 127.1) * 22
    const z = Math.sin(index * 311.7) * 22
    return [x, -0.01, z, (index * 0.47) % Math.PI, 0.7 + (index % 5) * 0.1]
  }), [])
  const instances = useRef(null)
  const geometry = useMemo(() => new THREE.ConeGeometry(0.13, 0.42, 4), [])
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), [])
  useEffect(() => {
    if (!instances.current) return
    const matrix = new THREE.Matrix4()
    const position = new THREE.Vector3()
    const scale = new THREE.Vector3()
    const rotation = new THREE.Quaternion()
    tufts.forEach(([x, y, z, angle, size], index) => {
      position.set(x, y, z)
      scale.set(size, size, size)
      rotation.setFromEuler(new THREE.Euler(0, angle, 0))
      matrix.compose(position, rotation, scale)
      instances.current.setMatrixAt(index, matrix)
      instances.current.setColorAt(index, new THREE.Color(index % 3 === 0 ? '#6d965c' : '#527b50'))
    })
    instances.current.instanceMatrix.needsUpdate = true
    if (instances.current.instanceColor) instances.current.instanceColor.needsUpdate = true
  }, [tufts])
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
      <planeGeometry args={[58, 58]} /><meshStandardMaterial color="#62835d" roughness={1} />
    </mesh>
    <instancedMesh ref={instances} args={[geometry, material, tufts.length]} />
  </>
}

function Pathways() {
  const stones = useMemo(() => Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 84) * Math.PI * 2
    const radius = 9 + (index % 3) * 0.28
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, rotation: -angle, key: index }
  }), [])
  return <>
    <mesh position={[0, -0.065, 1]}><boxGeometry args={[3.6, 0.1, 29]} /><meshStandardMaterial color="#c4ad89" roughness={0.95} /></mesh>
    <mesh position={[-4, -0.06, -1]} rotation={[0, Math.PI / 4, 0]}><boxGeometry args={[2.4, 0.1, 16]} /><meshStandardMaterial color="#b5a27f" roughness={0.95} /></mesh>
    <mesh position={[4, -0.06, -1]} rotation={[0, -Math.PI / 4, 0]}><boxGeometry args={[2.4, 0.1, 16]} /><meshStandardMaterial color="#b5a27f" roughness={0.95} /></mesh>
    {stones.map(({ x, z, rotation, key }) => <mesh key={key} position={[x, -0.005, z]} rotation={[-Math.PI / 2, 0, rotation]}>
      <circleGeometry args={[0.25 + (key % 3) * 0.04, 6]} /><meshStandardMaterial color={key % 2 ? '#bbaa8a' : '#d0ba95'} roughness={1} />
    </mesh>)}
  </>
}

function StringLights() {
  const rows = [-19, -10, 0, 10]
  const bulbs = Array.from({ length: 5 }, (_, index) => index)
  return <group>
    {rows.map((z, row) => <group key={z}>
      <mesh position={[0, 10 + (row % 2) * 0.8, z]}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([
          new THREE.Vector3(-24, 2, 0), new THREE.Vector3(-12, 0.6, 0),
          new THREE.Vector3(0, 0, 0), new THREE.Vector3(12, 0.6, 0), new THREE.Vector3(24, 2, 0),
        ]), 32, 0.035, 5, false]} />
        <meshStandardMaterial color="#69573d" />
      </mesh>
      {bulbs.map((index) => {
        const x = -22 + index * 11
        const y = 10 + (row % 2) * 0.8 + Math.abs(x / 12) * 0.6
        return <group key={index} position={[x, y, z]}>
          <mesh><sphereGeometry args={[0.12, 8, 8]} /><meshStandardMaterial color={['#ffd887', '#ffaaa0', '#a8edcd', '#bfd9ff'][index % 4]} emissive={['#ffb947', '#ff776f', '#55d893', '#76aaff'][index % 4]} emissiveIntensity={2.5} /></mesh>
        </group>
      })}
    </group>)}
  </group>
}

function FerrisWheel() {
  const wheel = useRef(null)
  useFrame((_, delta) => { if (wheel.current) wheel.current.rotation.z += delta * 0.17 })
  const cabins = Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2
    return [Math.cos(angle) * 4, Math.sin(angle) * 4, index]
  })
  return <group position={[-8, 0, -16]}>
    <mesh position={[-1.3, 2.1, 0]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.14, 0.22, 5.2, 8]} /><meshStandardMaterial color="#76523e" /></mesh>
    <mesh position={[1.3, 2.1, 0]} rotation={[0, 0, 0.35]}><cylinderGeometry args={[0.14, 0.22, 5.2, 8]} /><meshStandardMaterial color="#76523e" /></mesh>
    <group ref={wheel} position={[0, 5.1, 0.1]}>
      <mesh><torusGeometry args={[4, 0.11, 8, 48]} /><meshStandardMaterial color="#e8bb68" emissive="#8b542c" emissiveIntensity={0.55} /></mesh>
      {Array.from({ length: 8 }, (_, index) => <group key={index} rotation={[0, 0, (index / 8) * Math.PI * 2]}>
        <mesh position={[2, 0, 0]}><boxGeometry args={[4, 0.045, 0.045]} /><meshStandardMaterial color="#d9aa5b" /></mesh>
        <mesh position={[4, 0, 0]}><sphereGeometry args={[0.14, 8, 8]} /><meshStandardMaterial color="#ffe290" emissive="#ffc447" emissiveIntensity={2.4} /></mesh>
      </group>)}
      {cabins.map(([x, y, key]) => <group key={key} position={[x, y, 0]}>
        <mesh position={[0, -0.38, 0]}><boxGeometry args={[0.72, 0.72, 0.58]} /><meshStandardMaterial color={['#df6d68', '#65b9a1', '#719bd1', '#e8b64e'][key % 4]} emissive={['#9d292a', '#185d4d', '#253f77', '#8e5d14'][key % 4]} emissiveIntensity={0.55} /></mesh>
        <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.035, 0.035, 0.4, 6]} /><meshStandardMaterial color="#ead59b" /></mesh>
      </group>)}
      <mesh><cylinderGeometry args={[0.24, 0.24, 0.55, 12]} /><meshStandardMaterial color="#f2d580" emissive="#d49b36" emissiveIntensity={0.8} /></mesh>
    </group>
    <pointLight position={[0, 5, 1]} color="#ffc66b" intensity={5} distance={12} />
  </group>
}

function MelaStall({ position, color, name }) {
  return <group position={position}>
    <mesh castShadow position={[0, 1.25, 0]}><boxGeometry args={[4.2, 2.5, 2.1]} /><meshStandardMaterial color="#714c3d" roughness={0.84} /></mesh>
    <mesh castShadow position={[0, 2.65, 0]}><boxGeometry args={[4.7, 0.3, 2.55]} /><meshStandardMaterial color="#f3d5a4" /></mesh>
    {Array.from({ length: 5 }, (_, index) => <mesh key={index} position={[-1.8 + index * 0.9, 2.45, 0.02]} rotation={[0, 0, 0.08]}>
      <boxGeometry args={[0.92, 0.38, 2.54]} /><meshStandardMaterial color={index % 2 ? color : '#f4dfb8'} emissive={index % 2 ? color : '#000000'} emissiveIntensity={index % 2 ? 0.4 : 0} />
    </mesh>)}
    <mesh position={[0, 1.45, 1.08]}><boxGeometry args={[3.2, 0.12, 0.5]} /><meshStandardMaterial color="#d19a60" /></mesh>
    <Html position={[0, 2.95, 0.8]} center><span className="park-sign">{name}</span></Html>
  </group>
}

function TreeAndSwing({ swinging }) {
  const swing = useRef(null)
  useFrame(({ clock }) => {
    if (swing.current) swing.current.rotation.x = swinging ? Math.sin(clock.elapsedTime * 1.5) * 0.11 : Math.sin(clock.elapsedTime * 0.7) * 0.012
  })
  const lights = Array.from({ length: 8 }, (_, index) => {
    const angle = index * 4.5
    return [Math.cos(angle) * 3.5, 4.1 + Math.sin(index * 1.7) * 1.4, Math.sin(angle) * 3.5]
  })
  return <group position={[-12, 0, 3]}>
    <mesh castShadow position={[0, 2, 0]}><cylinderGeometry args={[0.48, 0.72, 4, 9]} /><meshStandardMaterial color="#654936" roughness={0.95} /></mesh>
    {[-1.3, 0, 1.3].map((x) => <mesh key={x} position={[x, 4.6, 0]} rotation={[0, 0, x * 0.24]}><cylinderGeometry args={[0.13, 0.22, 3.1, 8]} /><meshStandardMaterial color="#6c4b37" /></mesh>)}
    {[[-1.6, 5, 0], [0, 5.1, 0], [1.6, 5, 0]].map(([x, y, z], index) => <mesh key={index} position={[x, y, z]}><dodecahedronGeometry args={[1.8, 1]} /><meshStandardMaterial color={index % 2 ? '#315c3e' : '#396845'} roughness={1} /></mesh>)}
    {lights.map(([x, y, z], index) => <group key={index} position={[x, y, z]}>
      <mesh><sphereGeometry args={[0.1, 8, 8]} /><meshStandardMaterial color="#ffe7aa" emissive="#ffbd60" emissiveIntensity={2} /></mesh>
    </group>)}
    <mesh position={[0, 4.7, 0]}><torusGeometry args={[3.2, 0.028, 5, 48]} /><meshStandardMaterial color="#dbb576" emissive="#ac7534" emissiveIntensity={0.45} /></mesh>
    <group ref={swing} position={[0, 3.5, 1.65]}>
      {[-0.72, 0.72].map((x) => <mesh key={x} position={[x, -1.55, 0]}><cylinderGeometry args={[0.025, 0.025, 3.1, 6]} /><meshStandardMaterial color="#d8c18f" metalness={0.45} /></mesh>)}
      <mesh castShadow position={[0, -3.1, 0]}><boxGeometry args={[2.15, 0.18, 0.8]} /><meshStandardMaterial color="#906344" roughness={0.82} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} castShadow position={[side * 1.03, -3.45, -0.18]}><boxGeometry args={[0.15, 0.7, 0.16]} /><meshStandardMaterial color="#80573c" /></mesh>)}
    </group>
    {swinging && <Html position={[0, 5.6, 0]} center><span className="world-name">Together on the swing ♡</span></Html>}
  </group>
}

function ProposalGarden({ interaction }) {
  const arch = useRef(null)
  useFrame(({ clock }) => {
    if (arch.current) arch.current.emissiveIntensity = 0.45 + Math.sin(clock.elapsedTime * 2.3) * 0.2
  })
  const roses = Array.from({ length: 18 }, (_, index) => {
    const angle = (index / 18) * Math.PI * 2
    return [Math.sin(angle) * 2.45, 2.7 + Math.cos(angle) * 2.45, index]
  })
  return <group position={[11, 0, -3]}>
    <mesh castShadow position={[0, 2.7, 0]}><torusGeometry args={[2.4, 0.13, 10, 56]} /><meshStandardMaterial ref={arch} color="#e8bd76" emissive="#ec9a52" emissiveIntensity={0.55} metalness={0.25} /></mesh>
    {roses.map(([x, y, index]) => <mesh key={index} position={[x, y, 0.08]}><dodecahedronGeometry args={[0.19, 1]} /><meshStandardMaterial color={index % 2 ? '#c73560' : '#ec6683'} emissive="#501327" emissiveIntensity={0.5} /></mesh>)}
    {[-2.35, 2.35].map((x) => <group key={x} position={[x, 0, 0]}>
      <mesh castShadow position={[0, 0.65, 0]}><cylinderGeometry args={[0.55, 0.7, 1.3, 8]} /><meshStandardMaterial color="#906742" /></mesh>
      {[0, 1, 2].map((index) => <mesh key={index} position={[(index - 1) * 0.23, 1.38, 0]}><sphereGeometry args={[0.28, 10, 10]} /><meshStandardMaterial color="#d92e58" emissive="#bd3150" emissiveIntensity={0.5} /></mesh>)}
      <mesh position={[0, 1.85, 0]}><sphereGeometry args={[0.1, 10, 10]} /><meshStandardMaterial color="#fff1b8" emissive="#ffc65b" emissiveIntensity={3} /></mesh>
    </group>)}
    {Array.from({ length: 5 }, (_, index) => <group key={index} position={[-2.5 + index * 1.25, 0, 2.7]}>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.16, 0.22, 0.42, 12]} /><meshStandardMaterial color="#e1c69b" /></mesh>
      <mesh position={[0, 0.47, 0]}><sphereGeometry args={[0.1, 8, 8]} /><meshStandardMaterial color="#fff0a1" emissive="#ffb637" emissiveIntensity={3} /></mesh>
    </group>)}
    <pointLight position={[0, 3.2, 3]} intensity={2} color="#ffb784" distance={10} />
    {interaction === 'yes' && <group position={[0, 5.5, 0]}>
      <Float speed={3} floatIntensity={0.5}><Html center><div className="proposal-yes">Yes! <span>♡</span></div></Html></Float>
      {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[Math.sin(index * 8) * 2.5, Math.cos(index * 4) * 1.5, 0.4]}><boxGeometry args={[0.09, 0.09, 0.04]} /><meshStandardMaterial color={['#ffd475', '#f8729a', '#f9eac0'][index % 3]} emissive="#bd5873" emissiveIntensity={0.4} /></mesh>)}
    </group>}
  </group>
}

function OutdoorStage({ playing }) {
  const screen = useRef(null)
  useFrame(({ clock }) => {
    if (screen.current && playing) screen.current.material.emissiveIntensity = 0.75 + Math.sin(clock.elapsedTime * 4) * 0.5
  })
  return <group position={[0, 0, -8]}>
    <mesh castShadow position={[0, 0.4, 0]}><boxGeometry args={[10, 0.8, 3.4]} /><meshStandardMaterial color="#553c37" roughness={0.85} /></mesh>
    <mesh position={[0, 2.7, -1.2]}><boxGeometry args={[9, 4.6, 0.4]} /><meshStandardMaterial color="#2d2834" /></mesh>
    <mesh ref={screen} position={[0, 2.75, -0.96]}><planeGeometry args={[7.6, 3.4]} /><meshStandardMaterial color={playing ? '#87506d' : '#464b8a'} emissive={playing ? '#d7539a' : '#555fc2'} emissiveIntensity={playing ? 2.2 : 1.2} /></mesh>
    {[-4.3, 4.3].map((x) => <group key={x} position={[x, 2.7, -0.65]}>
      <mesh><boxGeometry args={[0.24, 4.8, 0.24]} /><meshStandardMaterial color="#e4ad58" emissive="#d37b2d" emissiveIntensity={0.6} /></mesh>
    </group>)}
    <Html position={[0, 4.9, -0.6]} center><span className="park-sign stage-sign">MELA NIGHTS · DEV &amp; PRIYA</span></Html>
    <pointLight position={[0, 4, 3]} color="#e984c4" intensity={playing ? 5 : 2} distance={16} />
    <pointLight position={[-5, 1.6, 0]} color="#f29055" intensity={1.2} distance={7} />
  </group>
}

function WorldScene({ input, joystick, interaction, playing, teleport, lighting, audioNodes, onZoneChange, onCanvas }) {
  const dev = useRef(null)
  const priya = useRef(null)
  const positions = useRef({ dev: START.clone(), priya: START.clone().add(new THREE.Vector3(0.9, 0, 0.7)) })
  const { camera, gl } = useThree()
  const orbit = useRef({ yaw: 0, pitch: 0.05, dragging: false, lastX: 0, lastY: 0 })
  const zoneRef = useRef('')
  const cameraTarget = useRef(new THREE.Vector3())
  const cameraPosition = useRef(new THREE.Vector3())

  useEffect(() => {
    onCanvas(gl.domElement)
    const element = gl.domElement
    const startDrag = (event) => {
      orbit.current.dragging = true
      orbit.current.lastX = event.clientX
      orbit.current.lastY = event.clientY
    }
    const drag = (event) => {
      if (!orbit.current.dragging) return
      orbit.current.yaw -= (event.clientX - orbit.current.lastX) * 0.006
      orbit.current.pitch = THREE.MathUtils.clamp(orbit.current.pitch + (event.clientY - orbit.current.lastY) * 0.004, -0.15, 0.8)
      orbit.current.lastX = event.clientX
      orbit.current.lastY = event.clientY
    }
    const endDrag = () => { orbit.current.dragging = false }
    element.addEventListener('pointerdown', startDrag)
    window.addEventListener('pointermove', drag)
    window.addEventListener('pointerup', endDrag)
    return () => {
      element.removeEventListener('pointerdown', startDrag)
      window.removeEventListener('pointermove', drag)
      window.removeEventListener('pointerup', endDrag)
    }
  }, [gl, onCanvas])

  useEffect(() => {
    if (!teleport) return
    positions.current.dev.copy(teleport.position || START)
    positions.current.priya.copy(positions.current.dev).add(new THREE.Vector3(0.9, 0, 0.7))
  }, [teleport?.id])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const time = state.clock.elapsedTime
    const { dev: devPosition, priya: priyaPosition } = positions.current
    const activeInteraction = interaction !== 'idle'
    let devWalking = false
    let priyaWalking = false
    let devPose = 'idle'
    let priyaPose = 'idle'

    if (interaction === 'sitting') {
      devPosition.lerp(new THREE.Vector3(PLACES.swing.x - 0.48, 0, PLACES.swing.z + 1.15), Math.min(1, dt * 2))
      priyaPosition.lerp(new THREE.Vector3(PLACES.swing.x + 0.48, 0, PLACES.swing.z + 1.15), Math.min(1, dt * 2))
      devPose = 'sit'; priyaPose = 'sit'
    } else if (['proposing', 'yes', 'together', 'hugging'].includes(interaction)) {
      const devGoal = new THREE.Vector3(PLACES.proposal.x - (interaction === 'hugging' ? 0.3 : 0.75), 0, PLACES.proposal.z + 1.2)
      const priyaGoal = new THREE.Vector3(PLACES.proposal.x + (interaction === 'hugging' ? 0.3 : 0.75), 0, PLACES.proposal.z + 1.2)
      devPosition.lerp(devGoal, Math.min(1, dt * 2))
      priyaPosition.lerp(priyaGoal, Math.min(1, dt * 2))
      if (interaction === 'proposing') devPose = 'kneel'
      if (interaction === 'together') { devWalking = true; priyaWalking = true }
      if (interaction === 'hugging') { devPose = 'hug'; priyaPose = 'hug' }
    } else {
      const x = input.current.x + joystick.current.x
      const z = input.current.z + joystick.current.z
      const magnitude = Math.hypot(x, z)
      const scale = magnitude > 1 ? 1 / magnitude : 1
      if (magnitude > 0.04) {
        devPosition.x += x * scale * 4 * dt
        devPosition.z += z * scale * 4 * dt
        devWalking = true
        if (dev.current) dev.current.rotation.y = Math.atan2(x, z)
      }
      devPosition.x = THREE.MathUtils.clamp(devPosition.x, -25, 25)
      devPosition.z = THREE.MathUtils.clamp(devPosition.z, -25, 23)
      const distance = priyaPosition.distanceTo(devPosition)
      if (distance > 1.4) {
        const direction = devPosition.clone().sub(priyaPosition).normalize()
        priyaPosition.addScaledVector(direction, Math.min(distance - 1.25, 2.5 * dt))
        priyaWalking = true
        if (priya.current) priya.current.rotation.y = Math.atan2(direction.x, direction.z)
      }
    }
    if (dev.current) {
      dev.current.position.copy(devPosition)
      dev.current.userData.walking = devWalking
      dev.current.userData.pose = devPose
      dev.current.userData.hugging = interaction === 'hugging'
      if (['proposing', 'yes', 'together', 'hugging'].includes(interaction)) dev.current.rotation.y = Math.PI * 0.82
    }
    if (priya.current) {
      priya.current.position.copy(priyaPosition)
      priya.current.userData.walking = priyaWalking
      priya.current.userData.pose = priyaPose
      priya.current.userData.hugging = interaction === 'hugging'
      if (['proposing', 'yes', 'together', 'hugging'].includes(interaction)) priya.current.rotation.y = -Math.PI * 0.82
    }

    const activeZone = ZONES.find(({ position, radius }) => Math.hypot(devPosition.x - position.x, devPosition.z - position.z) < radius)
    const zoneName = activeZone?.id || 'park'
    if (zoneName !== zoneRef.current) { zoneRef.current = zoneName; onZoneChange(activeZone?.name || 'Park') }
    if (audioNodes.current?.listener) {
      const listener = audioNodes.current.listener
      if (listener.positionX) {
        listener.positionX.setTargetAtTime(devPosition.x, audioNodes.current.context.currentTime, 0.08)
        listener.positionY.setTargetAtTime(1.6, audioNodes.current.context.currentTime, 0.08)
        listener.positionZ.setTargetAtTime(devPosition.z, audioNodes.current.context.currentTime, 0.08)
      }
    }

    if (interaction === 'hugging') orbit.current.yaw += dt * 0.17
    const focus = activeInteraction
      ? cameraTarget.current.copy(devPosition).add(priyaPosition).multiplyScalar(0.5)
      : cameraTarget.current.copy(devPosition)
    focus.y += 1
    if (!activeInteraction) focus.z -= 4.5
    const radius = activeInteraction ? 11 : 14
    const pitch = orbit.current.pitch
    cameraPosition.current.set(
      focus.x + Math.sin(orbit.current.yaw) * radius * Math.cos(pitch),
      focus.y + 1.8 + Math.sin(pitch) * radius,
      focus.z + Math.cos(orbit.current.yaw) * radius * Math.cos(pitch),
    )
    camera.rotation.order = 'YXZ'
    camera.position.lerp(cameraPosition.current, 1 - Math.exp(-dt * 3))
    camera.lookAt(focus)
    camera.updateMatrixWorld()
    if (dev.current) dev.current.userData.animationTime = time
  })

  const evening = lighting === 'evening'
  const day = lighting === 'day'
  const skyColor = day ? '#a6d7e8' : evening ? '#473b55' : '#111b38'
  return <>
    <color attach="background" args={[skyColor]} />
    <fog attach="fog" args={[skyColor, 35, 72]} />
    <ambientLight intensity={day ? 1.15 : evening ? 1.2 : 1.05} color={day ? '#fff3dc' : '#b3c2eb'} />
    <hemisphereLight intensity={day ? 0.85 : 0.9} color={day ? '#def3ff' : '#c3d0f0'} groundColor="#394c3b" />
    <directionalLight position={[-8, 16, 6]} intensity={day ? 2 : evening ? 0.75 : 0.35} color={day ? '#fff4db' : '#a9b7ec'} castShadow shadow-mapSize={[1024, 1024]} />
    {!day && <Stars />}
    <Grass /><Pathways />
    <mesh position={[0, -0.06, 0]}><circleGeometry args={[6.4, 64]} /><meshStandardMaterial color="#cdb68d" roughness={1} /></mesh>
    <StringLights />
    <FerrisWheel />
    <MelaStall position={[-11, 0, -17]} color="#ed6a5b" name="CHAI & JALEBI" />
    <MelaStall position={[-6, 0, -17]} color="#54a68c" name="MELA TREATS" />
    <MelaStall position={[6, 0, -17]} color="#e9ae50" name="GOLGAPPE" />
    <MelaStall position={[11, 0, -17]} color="#8b78c5" name="SWEET SHOP" />
    <TreeAndSwing swinging={interaction === 'sitting'} />
    <ProposalGarden interaction={interaction} />
    <OutdoorStage playing={playing} />
    <Character ref={dev} name="Dev" outfit="shirt" hair="#302521" clothes="#eee7d8" position={positions.current.dev} />
    <Character ref={priya} name="Priya" outfit="dress" hair="#30201e" clothes="#754865" position={positions.current.priya} />
  </>
}

class CanvasErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="webgl-fallback">This little mela could not start on this device. Please try a browser with WebGL enabled.</div> : this.props.children }
}

export default function WorldCanvas(props) {
  return <CanvasErrorBoundary>
    <Canvas shadows={props.quality === 'high'} dpr={props.quality === 'high' ? [0.85, 1.2] : [0.5, 0.75]} camera={{ position: [0, 5, 20], fov: 52 }} gl={{ powerPreference: 'high-performance', preserveDrawingBuffer: true, antialias: props.quality === 'high' }} onCreated={({ gl }) => gl.setClearColor(props.lighting === 'day' ? '#a6d7e8' : '#111b38')}>
      <WorldScene {...props} />
    </Canvas>
  </CanvasErrorBoundary>
}
