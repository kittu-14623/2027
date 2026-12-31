import React, { useEffect, useRef } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { Float, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Character } from './Characters.jsx'
import { FOLLOW_DISTANCE, HUG_DISTANCE, ZONES, slidePastFurniture } from '../worldBounds.js'

const initialBoy = new THREE.Vector3(-0.42, 0, 2.8)
const initialGirl = new THREE.Vector3(0.42, 0, 2.8)
const destinations = { meet: [0, 0, 3], gallery: [3.15, 0, -2.1], tv: [-4.6, 0, -1.9] }
const zoneKeys = ['tv', 'gallery', 'meet']
const hugOffsets = {
  boy: new THREE.Vector3(-HUG_DISTANCE / 2, 0, 0),
  girl: new THREE.Vector3(HUG_DISTANCE / 2, 0, 0),
}

function Sofa() {
  return <group position={[1.8, 0, 1.2]}>
    <mesh castShadow receiveShadow position={[0, 0.43, 0]}><boxGeometry args={[2.7, 0.65, 1.25]} /><meshStandardMaterial color="#92746d" roughness={0.88} /></mesh>
    <mesh castShadow position={[0, 0.88, -0.48]}><boxGeometry args={[2.8, 0.9, 0.3]} /><meshStandardMaterial color="#a4867d" roughness={0.9} /></mesh>
    {[-0.82, 0, 0.82].map((x) => <mesh key={x} castShadow position={[x, 0.8, 0.03]}><boxGeometry args={[0.72, 0.56, 0.22]} /><meshStandardMaterial color="#c2a197" roughness={0.95} /></mesh>)}
    {[-1.05, 1.05].map((x) => <mesh key={x} position={[x, 0.2, 0]}><boxGeometry args={[0.13, 0.35, 0.13]} /><meshStandardMaterial color="#5b4544" /></mesh>)}
  </group>
}

function GalleryFrames({ onOpen, images }) {
  const textures = useLoader(THREE.TextureLoader, images)
  textures.forEach((texture) => { texture.colorSpace = THREE.SRGBColorSpace })
  const frames = [{ x: 1.5, color: '#d9b58e' }, { x: 3.25, color: '#a7b8a4' }, { x: 4.45, color: '#dca9a4' }]
  return <group>
    {frames.map(({ x }, i) => <group key={x} position={[x, 2.1, -5.02]} onClick={(event) => { event.stopPropagation(); onOpen() }}>
      <mesh castShadow><boxGeometry args={[0.94, 1.12, 0.12]} /><meshStandardMaterial color="#b68a63" /></mesh>
      <mesh position={[0, 0, 0.067]}><boxGeometry args={[0.76, 0.91, 0.012]} /><meshStandardMaterial color="#f0e2cf" /></mesh>
      <mesh position={[0, -0.04, 0.079]}><planeGeometry args={[0.55, 0.83]} /><meshStandardMaterial map={textures[i]} roughness={1} /></mesh>
    </group>)}
  </group>
}

function TV({ playing, youtubeOpen, onInteract }) {
  return <group position={[-3, 0, -4.3]} onClick={(event) => { event.stopPropagation(); onInteract() }}>
    <mesh castShadow position={[0, 0.45, 0]}><boxGeometry args={[2.5, 0.72, 0.85]} /><meshStandardMaterial color="#87685b" roughness={0.8} /></mesh>
    <mesh position={[0, 1.43, -0.07]}><boxGeometry args={[1.82, 1.22, 0.14]} /><meshStandardMaterial color="#201d26" metalness={0.3} roughness={0.3} /></mesh>
    <mesh position={[0, 1.43, 0.015]}>
      <planeGeometry args={[1.65, 1.04]} /><meshStandardMaterial color={youtubeOpen ? '#050505' : playing ? '#8b647f' : '#39343f'} emissive={playing && !youtubeOpen ? '#cf769b' : '#594858'} emissiveIntensity={playing && !youtubeOpen ? 1.15 : 0.35} />
      {playing && !youtubeOpen && <group position={[0, 0, 0.02]}>{Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-0.6 + i * 0.3, -0.28 + (i % 2) * 0.1, 0]}><boxGeometry args={[0.1, 0.18 + (i % 3) * 0.12, 0.02]} /><meshStandardMaterial color="#ffe1c5" emissive="#ff9baf" emissiveIntensity={1} /></mesh>)}</group>}
      {youtubeOpen && <Html transform position={[0, 0, 0.04]} distanceFactor={10} pointerEvents="auto" occlude>
        <div className="tv-youtube-screen">
          <iframe title="New Year song for Priya" src="https://www.youtube-nocookie.com/embed/caq00rBc5Y8?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        </div>
      </Html>}
    </mesh>
    <mesh position={[0, 0.9, 0]}><boxGeometry args={[0.12, 0.3, 0.12]} /><meshStandardMaterial color="#26232a" /></mesh>
  </group>
}

function HugEffect({ positions }) {
  const group = useRef(null)
  const midpoint = useRef(new THREE.Vector3())
  useFrame(() => {
    if (!group.current) return
    group.current.position.copy(midpoint.current.copy(positions.current.boy).add(positions.current.girl).multiplyScalar(0.5))
  })
  return <group ref={group}>
    <Float speed={2} floatIntensity={0.3}>
      <Html position={[0, 2.8, 0]} center><span className="world-heart">♥　♥</span></Html>
    </Float>
  </group>
}

function WorldScene({ input, joystick, active, hugging, playing, youtubeOpen, teleport, galleryImages, onZoneChange, onGallery, onTV }) {
  const boy = useRef(null)
  const girl = useRef(null)
  const positions = useRef({ boy: initialBoy.clone(), girl: initialGirl.clone() })
  const cameraTarget = useRef(new THREE.Vector3())
  const zoneRef = useRef('Living room')
  const tmp = useRef({ old: new THREE.Vector3(), direction: new THREE.Vector3(), midpoint: new THREE.Vector3(), hugBoy: new THREE.Vector3(), hugGirl: new THREE.Vector3() })

  useEffect(() => {
    if (!teleport) return
    const [x, y, z] = destinations[teleport.place] || destinations.meet
    positions.current.boy.set(x - 0.38, y, z)
    positions.current.girl.set(x + 0.38, y, z)
  }, [teleport?.id])

  useFrame(({ camera }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const leaderName = active === 'boy' ? 'boy' : 'girl'
    const followerName = leaderName === 'boy' ? 'girl' : 'boy'
    const leader = positions.current[leaderName]
    const follower = positions.current[followerName]
    const leaderGroup = leaderName === 'boy' ? boy.current : girl.current
    const followerGroup = followerName === 'boy' ? boy.current : girl.current
    const old = tmp.current.old.copy(leader)
    let leaderWalking = false
    let followerWalking = false

    if (hugging) {
      const mid = tmp.current.midpoint.copy(positions.current.boy).add(positions.current.girl).multiplyScalar(0.5)
      positions.current.boy.lerp(tmp.current.hugBoy.copy(mid).add(hugOffsets.boy), Math.min(1, dt * 3))
      positions.current.girl.lerp(tmp.current.hugGirl.copy(mid).add(hugOffsets.girl), Math.min(1, dt * 3))
      if (boy.current) boy.current.rotation.y = Math.PI / 3
      if (girl.current) girl.current.rotation.y = -Math.PI / 3
    } else {
      let x = input.current.x + joystick.current.x
      let z = input.current.z + joystick.current.z
      const magnitude = Math.hypot(x, z)
      if (magnitude > 1) { x /= magnitude; z /= magnitude }
      if (magnitude > 0.04) {
        leader.x += x * 2.45 * dt
        leader.z += z * 2.45 * dt
        leaderWalking = true
        if (leaderGroup) leaderGroup.rotation.y = Math.atan2(x, z)
      }
      slidePastFurniture(leader, old)

      const distance = follower.distanceTo(leader)
      if (distance > FOLLOW_DISTANCE) {
        const direction = tmp.current.direction.subVectors(leader, follower).normalize()
        tmp.current.old.copy(follower)
        follower.addScaledVector(direction, Math.min(distance - FOLLOW_DISTANCE, 1.9 * dt))
        slidePastFurniture(follower, tmp.current.old)
        followerWalking = true
        if (followerGroup) followerGroup.rotation.y = Math.atan2(direction.x, direction.z)
      } else if (followerGroup) {
        const direction = tmp.current.direction.subVectors(leader, follower)
        if (direction.lengthSq() > 0.001) followerGroup.rotation.y = Math.atan2(direction.x, direction.z)
      }
    }

    if (boy.current) { boy.current.position.copy(positions.current.boy); boy.current.userData.walking = leaderName === 'boy' ? leaderWalking : followerWalking; boy.current.userData.hugging = hugging }
    if (girl.current) { girl.current.position.copy(positions.current.girl); girl.current.userData.walking = leaderName === 'girl' ? leaderWalking : followerWalking; girl.current.userData.hugging = hugging }
    const cameraPoint = active === 'boy' ? positions.current.boy : positions.current.girl
    cameraTarget.current.set(cameraPoint.x, 4.5, cameraPoint.z + 6.3)
    camera.position.lerp(cameraTarget.current, 1 - Math.exp(-dt * 2.2))
    camera.lookAt(cameraPoint.x, 0.65, cameraPoint.z - 0.2)

    let nearby = null
    for (const key of zoneKeys) {
      const zone = ZONES[key]
      if (Math.hypot(cameraPoint.x - zone.x, cameraPoint.z - zone.z) < zone.radius) { nearby = key; break }
    }
    const label = nearby === 'tv' ? 'Near the music corner' : nearby === 'gallery' ? 'At the memory wall' : nearby === 'meet' ? 'Together' : 'Living room'
    if (label !== zoneRef.current) { zoneRef.current = label; onZoneChange(label) }
  })

  return <>
    <color attach="background" args={['#292633']} /><fog attach="fog" args={['#292633', 10, 21]} />
    <ambientLight intensity={0.72} color="#ffe3cc" /><hemisphereLight intensity={0.72} color="#ffddc3" groundColor="#483c53" />
    <directionalLight position={[-4, 8, 5]} intensity={2.1} color="#ffd5ac" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[4, 3, -3]} intensity={32} distance={8} color="#eaa6a3" /><pointLight position={[-3, 2.4, -3]} intensity={17} distance={5} color="#ffc27d" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow><planeGeometry args={[10.5, 10.5]} /><meshStandardMaterial color="#8e796d" roughness={0.92} /></mesh>
    <gridHelper args={[10.4, 20, '#b19682', '#a18a7b']} position={[0, -0.035, 0]} />
    <mesh position={[0, 2.5, -5.25]} receiveShadow><boxGeometry args={[10.5, 5, 0.15]} /><meshStandardMaterial color="#504753" roughness={1} /></mesh>
    <mesh position={[-5.25, 2.5, 0]}><boxGeometry args={[0.15, 5, 10.5]} /><meshStandardMaterial color="#5d4c50" /></mesh>
    <mesh position={[5.25, 2.5, 0]}><boxGeometry args={[0.15, 5, 10.5]} /><meshStandardMaterial color="#58494e" /></mesh>
    <mesh position={[0, 4.95, 0]}><boxGeometry args={[10.5, 0.15, 10.5]} /><meshStandardMaterial color="#35313c" /></mesh>
    <Sofa /><TV playing={playing} youtubeOpen={youtubeOpen} onInteract={onTV} /><GalleryFrames images={galleryImages} onOpen={onGallery} />
    <mesh position={[-4.45, 1.55, 2.8]}><cylinderGeometry args={[0.07, 0.07, 2.5, 12]} /><meshStandardMaterial color="#614c49" /></mesh>
    <mesh position={[-4.45, 2.85, 2.8]}><coneGeometry args={[0.65, 0.8, 18]} /><meshStandardMaterial color="#e7ae72" emissive="#f3a45e" emissiveIntensity={0.55} /></mesh>
    <Character ref={boy} name="Dev" hair="#40313a" clothes="#71869a" position={positions.current.boy} /><Character ref={girl} name="Priya" hair="#6f4543" clothes="#bd8290" position={positions.current.girl} />
    {hugging && <HugEffect positions={positions} />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} onClick={(event) => { if (event.point.x > 0.5 && event.point.z < -2) onGallery() }}><planeGeometry args={[10.2, 10.2]} /><meshBasicMaterial transparent opacity={0} /></mesh>
  </>
}

class CanvasErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="webgl-fallback">This little world could not start on this device. Try a browser with WebGL enabled.</div> : this.props.children }
}

export default function WorldCanvas(props) {
  return <CanvasErrorBoundary><Canvas shadows dpr={[1, 1.6]} camera={{ position: [0, 4.5, 8], fov: 48 }} gl={{ preserveDrawingBuffer: true, antialias: true }} onCreated={({ gl }) => props.onCanvas(gl.domElement)}><WorldScene {...props} /></Canvas></CanvasErrorBoundary>
}
