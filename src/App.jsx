import React, { useEffect, useRef, useState } from 'react'
import { Music2, Sparkles } from 'lucide-react'
import WorldCanvas from './components/WorldCanvas.jsx'
import PhoneHud from './components/PhoneHud.jsx'
import PhotoModal from './components/PhotoModal.jsx'
import useMoveInput from './hooks/useMoveInput.js'

const STORAGE_KEY = 'our-little-world-photos'

function starterArt(background, accent, caption) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="#443945"/></linearGradient></defs><rect width="900" height="700" fill="url(#g)"/><circle cx="680" cy="145" r="95" fill="#ffe4bf" opacity=".8"/><path d="M0 490Q190 360 380 480T900 440V700H0Z" fill="${accent}" opacity=".8"/><path d="M0 570Q230 450 450 565T900 515V700H0Z" fill="#5a4855" opacity=".82"/><circle cx="420" cy="375" r="76" fill="#f2c5a6"/><circle cx="535" cy="378" r="73" fill="#e9b6a9"/><path d="M330 585Q345 435 420 450Q492 452 505 600M450 600Q480 450 550 454Q628 463 650 600" fill="${accent}"/><text x="450" y="655" text-anchor="middle" fill="#fff4e8" font-family="serif" font-size="30">${caption}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const STARTER_PHOTOS = [
  { src: starterArt('#c2827d', '#bd8b73', 'A day worth remembering'), caption: 'A day worth remembering' },
  { src: starterArt('#849392', '#bd988a', 'Always better together'), caption: 'Always better together' },
  { src: starterArt('#bd907a', '#907783', 'Our favorite little moment'), caption: 'Our favorite little moment' },
]

function loadPhotos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? [...JSON.parse(saved), ...STARTER_PHOTOS] : STARTER_PHOTOS
  } catch (error) {
    console.error('Could not load saved photos:', error)
    return STARTER_PHOTOS
  }
}

function imageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The selected photo could not be read.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('The selected file is not a readable image.'))
      image.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function ShutterSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(1150, context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(330, context.currentTime + 0.08)
    gain.gain.setValueAtTime(0.11, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.1)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.1)
    oscillator.onended = () => context.close()
  } catch (error) {
    console.error('Could not play the camera sound:', error)
  }
}

function playAmbientChord(synth, chordIndex) {
  const chords = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]]
  const now = synth.context.currentTime
  for (const frequency of chords[chordIndex % chords.length]) {
    const oscillator = synth.context.createOscillator()
    const envelope = synth.context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, now)
    envelope.gain.setValueAtTime(0.001, now)
    envelope.gain.exponentialRampToValueAtTime(0.16, now + 0.35)
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 2.6)
    oscillator.connect(envelope)
    envelope.connect(synth.master)
    oscillator.start(now)
    oscillator.stop(now + 2.65)
  }
}

function stopSynth(synth) {
  if (synth.timer) window.clearInterval(synth.timer)
  synth.timer = null
  if (synth.context) {
    const context = synth.context
    synth.context = null
    synth.master = null
    context.close().catch((error) => console.error('Could not close the music audio context:', error))
  }
}

export default function App() {
  const input = useMoveInput()
  const joystick = useRef({ x: 0, z: 0 })
  const canvas = useRef(null)
  const audio = useRef(null)
  const synth = useRef({ context: null, master: null, timer: null })
  const [active, setActive] = useState('boy')
  const [zone, setZone] = useState('Living room')
  const [destination, setDestination] = useState(null)
  const [hugging, setHugging] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0.55)
  const [audioUrl, setAudioUrl] = useState('')
  const [toast, setToast] = useState('')
  const [flash, setFlash] = useState(false)
  const [photos, setPhotos] = useState(loadPhotos)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [photoIndex, setPhotoIndex] = useState(0)
  const toastTimer = useRef(null)
  const hugTimer = useRef(null)
  const flashTimer = useRef(null)
  const customPhotos = photos.filter((photo) => photo.custom)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customPhotos))
    } catch (error) {
      console.error('Could not save photos to this device:', error)
      setToast('This device is out of photo storage. Remove a photo and try again.')
    }
  }, [photos])

  useEffect(() => {
    if (audio.current) audio.current.volume = volume
    if (synth.current.master) synth.current.master.gain.setValueAtTime(volume, synth.current.context.currentTime)
  }, [volume])

  useEffect(() => () => {
    clearTimeout(toastTimer.current)
    clearTimeout(hugTimer.current)
    clearTimeout(flashTimer.current)
    stopSynth(synth.current)
    if (audioUrl.startsWith('blob:')) URL.revokeObjectURL(audioUrl)
  }, [audioUrl])

  const showToast = (message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2800)
  }

  const teleport = (place) => {
    setDestination({ place, id: Date.now() })
    if (place === 'meet') setZone('Together')
    else if (place === 'gallery') setZone('At the memory wall')
    else setZone('Near the music corner')
  }

  const takePhoto = () => {
    if (!canvas.current) { showToast('Camera is getting ready—try again in a moment.'); return }
    try {
      const src = canvas.current.toDataURL('image/png')
      setPhotos((current) => [{ src, caption: 'A little moment together', custom: true }, ...current])
      setPhotoIndex(0)
      setFlash(true)
      ShutterSound()
      clearTimeout(flashTimer.current)
      flashTimer.current = setTimeout(() => setFlash(false), 180)
      showToast('A little memory, saved ♡')
    } catch (error) {
      console.error('Could not capture the 3D scene:', error)
      showToast('The photo could not be captured. Please try again.')
    }
  }

  const doHug = () => {
    setHugging(true)
    showToast('A hug for your favorite person ♡')
    clearTimeout(hugTimer.current)
    hugTimer.current = setTimeout(() => setHugging(false), 2400)
  }

  const toggleMusic = async () => {
    const player = audio.current
    if (playing) {
      if (audioUrl && player) player.pause()
      else stopSynth(synth.current)
      setPlaying(false)
      return
    }
    try {
      if (audioUrl && player) await player.play()
      else {
        if (!synth.current.context) {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext
          if (!AudioContextClass) throw new Error('Web Audio is unavailable in this browser.')
          synth.current.context = new AudioContextClass()
          synth.current.master = synth.current.context.createGain()
          synth.current.master.gain.setValueAtTime(volume, synth.current.context.currentTime)
          synth.current.master.connect(synth.current.context.destination)
        }
        await synth.current.context.resume()
        playAmbientChord(synth.current, 0)
        let chord = 1
        synth.current.timer = window.setInterval(() => playAmbientChord(synth.current, chord++), 2500)
      }
      setPlaying(true)
    } catch (error) {
      console.error('Could not start music playback:', error)
      showToast('Music could not play. Try choosing another audio file.')
    }
  }

  const interact = () => {
    if (zone.includes('music')) { toggleMusic(); showToast(playing ? 'Music paused' : 'Now playing in the room ♫') }
    else if (zone.includes('memory')) { setGalleryOpen(true); showToast('A wall full of little moments ♡') }
    else if (zone === 'Together') doHug()
    else showToast('Walk closer to the music corner or memory wall to interact.')
  }

  const onAudioUpload = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('audio/')) { showToast('Choose an audio file to play.'); return }
    stopSynth(synth.current)
    setAudioUrl(URL.createObjectURL(file))
    setPlaying(false)
    showToast('Your song is ready to play ♫')
    event.target.value = ''
  }

  const onPhotoUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { showToast('Choose an image file for your gallery.'); return }
    try {
      const src = await imageToDataUrl(file)
      setPhotos((current) => [{ src, caption: '', custom: true }, ...current])
      setPhotoIndex(0)
      showToast('Added to your memory wall ♡')
    } catch (error) {
      console.error('Could not add photo:', error)
      showToast(error.message)
    }
    event.target.value = ''
  }

  const deletePhoto = (index) => {
    if (!photos[index]?.custom) return
    setPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))
    setPhotoIndex((current) => Math.max(0, Math.min(current, photos.length - 2)))
  }

  const updateCaption = (index, caption) => {
    setPhotos((current) => current.map((photo, photoIndex) => photoIndex === index ? { ...photo, caption } : photo))
  }

  return <main className="app-shell">
    <div className="phone-frame">
      <WorldCanvas input={input} joystick={joystick} active={active} hugging={hugging} playing={playing} teleport={destination} onZoneChange={setZone} onGallery={() => { setGalleryOpen(true); setPhotoIndex(0) }} onTV={() => { if (zone.includes('music')) toggleMusic(); else showToast('Come a little closer to the music corner.') }} onCanvas={(element) => { canvas.current = element }} />
      <div className="scene-vignette" />
      <PhoneHud joystick={joystick} zone={zone} active={active} onActive={() => setActive((value) => value === 'boy' ? 'girl' : 'boy')} onTeleport={teleport} onHug={doHug} onPhoto={takePhoto} onInteract={interact} onGallery={() => { setGalleryOpen(true); setPhotoIndex(0) }} playing={playing} onPlay={toggleMusic} audioUrl={audioUrl} onAudioUpload={onAudioUpload} volume={volume} onVolume={setVolume} toast={toast} flash={flash} />
      <audio ref={audio} src={audioUrl || undefined} loop onEnded={() => setPlaying(false)} />
      <PhotoModal open={galleryOpen} photos={photos} index={photoIndex} onClose={() => setGalleryOpen(false)} onChange={setPhotoIndex} onUpload={onPhotoUpload} onDelete={deletePhoto} onCaption={updateCaption} />
      <div className="desktop-hint"><Music2 size={13} /> Use WASD or the arrow keys to explore</div>
    </div>
  </main>
}
