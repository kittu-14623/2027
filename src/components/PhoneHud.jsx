import React, { useRef } from 'react'
import { Camera, Heart, Image, Mail, MapPin, Music2, Pause, Play, Radio, Users, Volume2 } from 'lucide-react'

function Joystick({ joystick }) {
  const base = useRef(null)
  const knob = useRef(null)
  const update = (event) => {
    if (!base.current) return
    const bounds = base.current.getBoundingClientRect()
    const radius = bounds.width * 0.34
    const dx = event.clientX - (bounds.left + bounds.width / 2)
    const dy = event.clientY - (bounds.top + bounds.height / 2)
    const length = Math.hypot(dx, dy)
    const scale = length > radius ? radius / length : 1
    joystick.current.x = (dx * scale) / radius
    joystick.current.z = (dy * scale) / radius
    if (knob.current) knob.current.style.transform = `translate(${joystick.current.x * 25}px, ${joystick.current.z * 25}px)`
  }
  const end = () => {
    joystick.current.x = 0
    joystick.current.z = 0
    if (knob.current) knob.current.style.transform = 'translate(0, 0)'
  }
  return <div className="joystick" ref={base} aria-label="Movement joystick" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); update(event) }} onPointerMove={(event) => { if (event.buttons) update(event) }} onPointerUp={end} onPointerCancel={end}>
    <span className="joy-knob" ref={knob} />
  </div>
}

export default function PhoneHud({ joystick, zone, active, onActive, onTeleport, onHug, onPhoto, onInteract, onGallery, onLetter, playing, youtubeOpen, onPlay, audioUrl, onAudioUpload, volume, onVolume, toast, flash }) {
  const fileInput = useRef(null)
  const near = zone.includes('music') || zone.includes('memory') || zone === 'Together'
  return <div className="hud">
    <header className="hud-top">
      <div className="brand-mark"><span>✦</span></div>
      <div className="location-pill"><span className="live-dot" /><div><strong>{zone}</strong><small>Our little world</small></div></div>
      <button className="icon-chip" onClick={onGallery} aria-label="Open memories"><Image size={19} /></button>
    </header>
    <nav className="teleports" aria-label="Quick locations">
      <button onClick={() => onTeleport('meet')}><Users size={14} /> Meet</button>
      <button onClick={() => onTeleport('gallery')}><Image size={14} /> Gallery</button>
      <button onClick={() => onTeleport('tv')}><Music2 size={14} /> Music</button>
      <button onClick={onLetter}><Mail size={14} /> Letter</button>
    </nav>
    <div className="hud-spacer" />
    {toast && <div className="toast"><span>♡</span>{toast}</div>}
    {flash && <div className="camera-flash" />}
    <section className="music-card" aria-label="Music player">
      <div className="music-cover"><Radio size={17} /></div>
      <div className="track-info"><strong>{audioUrl ? 'Your song' : 'New Year song'}</strong><small>{playing ? 'Playing for Priya ♫' : 'A little song for Priya'}</small></div>
      <button className="play-button" onClick={onPlay} aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
      <button className="tiny-button" onClick={() => fileInput.current?.click()} aria-label="Choose music"><Music2 size={16} /></button>
      <input ref={fileInput} type="file" accept="audio/*" hidden onChange={onAudioUpload} />
      {playing && audioUrl && <div className="volume-control"><Volume2 size={14} /><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => onVolume(Number(event.target.value))} /></div>}
    </section>
    {youtubeOpen && !audioUrl && <div className="youtube-player-wrap">
      <iframe
        title="New Year song for Priya"
        src="https://www.youtube-nocookie.com/embed/caq00rBc5Y8?autoplay=1&playsinline=1&rel=0"
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      <a href="https://www.youtube.com/watch?v=caq00rBc5Y8" target="_blank" rel="noopener noreferrer">Open song on YouTube</a>
    </div>}
    <footer className="hud-bottom">
      <div className="movement-area"><Joystick joystick={joystick} /><small>MOVE</small></div>
      <div className="action-area">
        <button className="switch-character" onClick={onActive}><span className="switch-avatar">{active === 'boy' ? 'D' : 'P'}</span>Lead: {active === 'boy' ? 'Dev' : 'Priya'}</button>
        <div className="action-row">
          <button className="action-button hug-action" onClick={onHug}><span className="action-icon"><Heart size={22} fill="currentColor" /></span><small>Hug</small></button>
          <button className="action-button photo-action" onClick={onPhoto}><span className="action-icon"><Camera size={22} /></span><small>Photo</small></button>
          <button className={`action-button interact-action ${near ? 'nearby' : ''}`} onClick={onInteract}><span className="action-icon"><MapPin size={22} /></span><small>Interact</small></button>
        </div>
        <div className="keyboard-hint">WASD / arrows to walk</div>
      </div>
    </footer>
  </div>
}
