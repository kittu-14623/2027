import React, { useEffect, useRef, useState } from 'react'
import { Music2, Sparkles } from 'lucide-react'
import WorldCanvas from './components/WorldCanvas.jsx'
import PhoneHud from './components/PhoneHud.jsx'
import PhotoModal from './components/PhotoModal.jsx'
import LoveLetter from './components/LoveLetter.jsx'
import useMoveInput from './hooks/useMoveInput.js'
import priya1 from './assets/priya1.jpeg'
import priya2 from './assets/priya2.jpeg'
import priya3 from './assets/priya3.jpeg'

const STORAGE_KEY = 'our-little-world-photos'
const STARTER_PHOTOS = [
  { src: priya1, caption: 'A little New Year sparkle', custom: false },
  { src: priya2, caption: 'One of my favorite smiles', custom: false },
  { src: priya3, caption: 'A night to remember', custom: false },
]
const GALLERY_IMAGES = STARTER_PHOTOS.map((photo) => photo.src)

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

export default function App() {
  const input = useMoveInput()
  const joystick = useRef({ x: 0, z: 0 })
  const canvas = useRef(null)
  const audio = useRef(null)
  const [active, setActive] = useState('girl')
  const [zone, setZone] = useState('Living room')
  const [destination, setDestination] = useState(null)
  const [hugging, setHugging] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [youtubeOpen, setYoutubeOpen] = useState(false)
  const [volume, setVolume] = useState(0.55)
  const [audioUrl, setAudioUrl] = useState('')
  const [toast, setToast] = useState('')
  const [flash, setFlash] = useState(false)
  const [photos, setPhotos] = useState(loadPhotos)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [letterOpen, setLetterOpen] = useState(false)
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
  }, [volume])

  useEffect(() => () => {
    clearTimeout(toastTimer.current)
    clearTimeout(hugTimer.current)
    clearTimeout(flashTimer.current)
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
    hugTimer.current = setTimeout(() => setHugging(false), 4000)
  }

  const toggleMusic = async () => {
    const player = audio.current
    if (!audioUrl) {
      const nextOpen = !youtubeOpen
      setYoutubeOpen(nextOpen)
      setPlaying(nextOpen)
      showToast(nextOpen ? 'Your New Year song is playing ♫' : 'Music paused')
      return
    }
    if (playing) {
      player?.pause()
      setPlaying(false)
      return
    }
    try {
      await player.play()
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
    setYoutubeOpen(false)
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
      <WorldCanvas input={input} joystick={joystick} active={active} hugging={hugging} playing={playing} youtubeOpen={youtubeOpen} teleport={destination} galleryImages={GALLERY_IMAGES} onZoneChange={setZone} onGallery={() => { setGalleryOpen(true); setPhotoIndex(0) }} onTV={() => { if (zone.includes('music')) toggleMusic(); else showToast('Come a little closer to the music corner.') }} onCanvas={(element) => { canvas.current = element }} />
      <div className="scene-vignette" />
      <PhoneHud joystick={joystick} zone={zone} active={active} onActive={() => setActive((value) => value === 'boy' ? 'girl' : 'boy')} onTeleport={teleport} onHug={doHug} onPhoto={takePhoto} onInteract={interact} onGallery={() => { setGalleryOpen(true); setPhotoIndex(0) }} onLetter={() => setLetterOpen(true)} playing={playing} onPlay={toggleMusic} audioUrl={audioUrl} onAudioUpload={onAudioUpload} volume={volume} onVolume={setVolume} toast={toast} flash={flash} />
      <audio ref={audio} src={audioUrl || undefined} loop onEnded={() => setPlaying(false)} />
      <PhotoModal open={galleryOpen} photos={photos} index={photoIndex} onClose={() => setGalleryOpen(false)} onChange={setPhotoIndex} onUpload={onPhotoUpload} onDelete={deletePhoto} onCaption={updateCaption} />
      <LoveLetter open={letterOpen} onClose={() => setLetterOpen(false)} />
      <div className="desktop-hint"><Music2 size={13} /> Use WASD or the arrow keys to explore</div>
    </div>
  </main>
}
