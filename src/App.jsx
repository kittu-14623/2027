import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Music2 } from 'lucide-react'
import WorldCanvas from './components/WorldCanvas.jsx'
import PhoneHud from './components/PhoneHud.jsx'
import useMoveInput from './hooks/useMoveInput.js'

const PARK_START = { x: 0, y: 0, z: 13 }

export default function App() {
  const input = useMoveInput()
  const joystick = useRef({ x: 0, z: 0 })
  const canvas = useRef(null)
  const audio = useRef(null)
  const audioNodes = useRef(null)
  const actionTimers = useRef([])
  const toastTimer = useRef(null)
  const [zone, setZone] = useState('Park')
  const [interaction, setInteraction] = useState('idle')
  const [teleport, setTeleport] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [youtubeOpen, setYoutubeOpen] = useState(false)
  const [musicSource, setMusicSource] = useState('youtube')
  const [audioUrl, setAudioUrl] = useState('')
  const [audioName, setAudioName] = useState('')
  const [volume, setVolume] = useState(0.65)
  const [quality, setQuality] = useState('low')
  const [lighting, setLighting] = useState('night')
  const [musicOpen, setMusicOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [toast, setToast] = useState('')

  const showToast = useCallback((message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2800)
  }, [])

  const handleCanvas = useCallback((element) => { canvas.current = element }, [])

  useEffect(() => () => {
    if (audioUrl.startsWith('blob:')) URL.revokeObjectURL(audioUrl)
  }, [audioUrl])

  useEffect(() => () => {
    clearTimeout(toastTimer.current)
    actionTimers.current.forEach(clearTimeout)
  }, [])

  useEffect(() => () => {
    if (audioNodes.current?.context) audioNodes.current.context.close()
  }, [])

  const changeVolume = (nextVolume) => {
    setVolume(nextVolume)
    const gain = audioNodes.current?.gain
    if (gain) gain.gain.setTargetAtTime(nextVolume, audioNodes.current.context.currentTime, 0.04)
  }

  const playLocalSong = async () => {
    if (!audioUrl) {
      showToast('Choose a song from this device first.')
      return
    }
    if (playing && musicSource === 'local') {
      audio.current?.pause()
      setPlaying(false)
      return
    }
    try {
      let nodes = audioNodes.current
      if (!nodes) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        if (!AudioContextClass) throw new Error('Web Audio is not supported in this browser.')
        const context = new AudioContextClass()
        const source = context.createMediaElementSource(audio.current)
        const panner = context.createPanner()
        const gain = context.createGain()
        panner.panningModel = 'HRTF'
        panner.distanceModel = 'inverse'
        panner.refDistance = 2
        panner.maxDistance = 42
        panner.rolloffFactor = 1.4
        panner.positionX.value = 0
        panner.positionY.value = 2
        panner.positionZ.value = -8
        gain.gain.value = volume
        source.connect(panner)
        panner.connect(gain)
        gain.connect(context.destination)
        nodes = { context, source, panner, gain, listener: context.listener }
        audioNodes.current = nodes
      }
      if (nodes.context.state === 'suspended') await nodes.context.resume()
      await audio.current.play()
      setMusicSource('local')
      setYoutubeOpen(false)
      setPlaying(true)
    } catch (error) {
      console.error('Could not start positional music playback:', error)
      showToast(error.message || 'Music could not play. Try choosing another audio file.')
    }
  }

  const toggleMusic = async () => {
    if (musicSource === 'youtube') {
      const nextOpen = !youtubeOpen
      setYoutubeOpen(nextOpen)
      setPlaying(nextOpen)
      showToast(nextOpen ? 'Featured song sent to the stage ♫' : 'Music paused')
      return
    }
    await playLocalSong()
  }

  const selectFeaturedSong = () => {
    if (musicSource === 'local' && playing) audio.current?.pause()
    setMusicSource('youtube')
    setYoutubeOpen(true)
    setPlaying(true)
  }

  const selectLocalSong = async () => {
    if (youtubeOpen) setYoutubeOpen(false)
    if (musicSource === 'local' && playing) {
      audio.current?.pause()
      setPlaying(false)
      return
    }
    await playLocalSong()
  }

  const onAudioUpload = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('audio/')) {
      showToast('Choose an audio file to play.')
      event.target.value = ''
      return
    }
    audio.current?.pause()
    const nextUrl = URL.createObjectURL(file)
    setAudioUrl(nextUrl)
    setAudioName(file.name)
    setMusicSource('local')
    setYoutubeOpen(false)
    setPlaying(false)
    showToast('Song ready — press play to hear it around the park ♫')
    event.target.value = ''
  }

  const runProposal = () => {
    actionTimers.current.forEach(clearTimeout)
    setInteraction('proposing')
    showToast('A little question, under the roses…')
    actionTimers.current = [
      setTimeout(() => { setInteraction('yes'); showToast('She said yes! ♡') }, 2600),
      setTimeout(() => setInteraction('together'), 4400),
      setTimeout(() => setInteraction('hugging'), 7000),
      setTimeout(() => setInteraction('idle'), 11200),
    ]
  }

  const onContextAction = () => {
    if (zone === 'Swing') {
      setInteraction((current) => current === 'sitting' ? 'idle' : 'sitting')
      return
    }
    if (zone === 'Proposal garden') {
      runProposal()
      return
    }
    if (zone === 'Mela stage') setMusicOpen(true)
  }

  const takePhoto = async () => {
    if (!canvas.current) {
      showToast('The camera is getting ready—try again in a moment.')
      return
    }
    setHidden(true)
    try {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const image = canvas.current.toDataURL('image/png')
      const link = document.createElement('a')
      link.href = image
      link.download = `mela-nights-${new Date().toISOString().slice(0, 10)}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      showToast('A little moment saved to your photos ♡')
    } catch (error) {
      console.error('Could not save the park photo:', error)
      showToast('The photo could not be saved. Please try again.')
    } finally {
      setHidden(false)
    }
  }

  const resetPosition = () => {
    actionTimers.current.forEach(clearTimeout)
    setInteraction('idle')
    setTeleport({ position: PARK_START, id: Date.now() })
    setSettingsOpen(false)
    showToast('Back to the mela entrance')
  }

  return <main className="app-shell park-shell">
    <div className="phone-frame park-frame">
      <WorldCanvas
        input={input}
        joystick={joystick}
        interaction={interaction}
        playing={playing}
        teleport={teleport}
        lighting={lighting}
        quality={quality}
        audioNodes={audioNodes}
        onZoneChange={setZone}
        onCanvas={handleCanvas}
      />
      <div className="scene-vignette park-vignette" />
      <PhoneHud
        joystick={joystick}
        zone={zone}
        interaction={interaction}
        musicOpen={musicOpen}
        onMusicOpen={setMusicOpen}
        onContextAction={onContextAction}
        onPhoto={takePhoto}
        onReset={resetPosition}
        playing={playing}
        youtubeOpen={youtubeOpen}
        musicSource={musicSource}
        onPlay={toggleMusic}
        onFeaturedSong={selectFeaturedSong}
        onLocalSong={selectLocalSong}
        audioUrl={audioUrl}
        audioName={audioName}
        onAudioUpload={onAudioUpload}
        volume={volume}
        onVolume={changeVolume}
        quality={quality}
        onQuality={setQuality}
        lighting={lighting}
        onLighting={setLighting}
        settingsOpen={settingsOpen}
        onSettingsOpen={setSettingsOpen}
        toast={toast}
        hidden={hidden}
      />
      <audio ref={audio} src={audioUrl || undefined} loop onEnded={() => setPlaying(false)} />
      <div className="desktop-hint"><Music2 size={13} /> WASD / arrows to walk · drag to look around</div>
    </div>
  </main>
}
