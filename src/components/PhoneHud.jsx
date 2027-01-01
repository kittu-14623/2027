import React, { useEffect, useRef } from 'react'
import { Camera, Check, Music2, Pause, Play, RotateCcw, Settings, Sparkles, Sun, Volume2, X } from 'lucide-react'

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
  return <div ref={base} className="joystick" aria-label="Movement joystick" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); update(event) }} onPointerMove={(event) => { if (event.buttons) update(event) }} onPointerUp={end} onPointerCancel={end}>
    <span className="joy-knob" ref={knob} />
  </div>
}

export default function PhoneHud({
  joystick, zone, interaction, musicOpen, onMusicOpen, onContextAction,
  onPhoto, onReset, playing, youtubeOpen, musicSource, onPlay, onFeaturedSong, onLocalSong,
  audioUrl, audioName, onAudioUpload, volume, onVolume,
  quality, onQuality, lighting, onLighting,
  settingsOpen, onSettingsOpen, toast, hidden,
}) {
  const fileInput = useRef(null)
  const youtubeFrame = useRef(null)
  const setYoutubeVolume = () => youtubeFrame.current?.contentWindow?.postMessage(
    JSON.stringify({ event: 'command', func: 'setVolume', args: [Math.round(volume * 100)] }),
    'https://www.youtube-nocookie.com',
  )
  useEffect(() => {
    if (!youtubeOpen) return undefined
    const timer = setTimeout(setYoutubeVolume, 500)
    return () => clearTimeout(timer)
  }, [volume, youtubeOpen])
  const actionLabel = zone === 'Swing'
    ? interaction === 'sitting' ? 'Stand up' : 'Sit on Swing'
    : zone === 'Proposal garden'
      ? 'Propose'
      : zone === 'Mela stage'
        ? 'Play / Change Song'
        : ''
  return <div className={`hud ${hidden ? 'hud-hidden' : ''}`}>
    <header className="park-header">
      <div className="park-brand"><span>✦</span><div><strong>Mela Nights</strong><small>A little world for two</small></div></div>
      <div className="park-utilities">
        <button className="utility-button" onClick={onPhoto} aria-label="Take a photo"><Camera size={19} /></button>
        <button className="utility-button" onClick={() => onSettingsOpen(true)} aria-label="Open settings"><Settings size={19} /></button>
      </div>
    </header>

    <div className="park-location"><span className="live-dot" /><span>{zone}</span><i>·</i><span>Dev &amp; Priya</span></div>

    <section className="park-music" aria-label="Music controls">
      <div className="park-music-icon"><Music2 size={17} /></div>
      <div className="park-track"><strong>{audioName || 'Mela Nights · Featured song'}</strong><small>{playing ? 'Playing across the park ♫' : 'A song for Dev & Priya'}</small></div>
      <button className="park-play-button" onClick={onPlay} aria-label={playing ? 'Pause song' : 'Play featured song'}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
      {youtubeOpen && <div className="youtube-player">
        <iframe ref={youtubeFrame} onLoad={setYoutubeVolume} title="Mela Nights featured song" src={`https://www.youtube-nocookie.com/embed/caq00rBc5Y8?autoplay=1&playsinline=1&rel=0&controls=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`} allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      </div>}
    </section>

    {actionLabel && <button className="context-action" onClick={onContextAction}>
      {zone === 'Proposal garden' ? <Sparkles size={17} /> : zone === 'Mela stage' ? <Music2 size={17} /> : <span className="swing-action-icon">♡</span>}
      {actionLabel}
    </button>}

    <footer className="park-controls">
      <div className="movement-area"><Joystick joystick={joystick} /><small>MOVE DEV</small></div>
      <div className="camera-hint"><span>↔</span> Drag to look around</div>
    </footer>

    {musicOpen && <div className="menu-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onMusicOpen(false) }}>
      <section className="park-menu song-menu" aria-label="Song selector">
        <div className="menu-heading"><div><span className="menu-kicker">MELA STAGE</span><h2>Pick a song</h2></div><button className="menu-close" onClick={() => onMusicOpen(false)} aria-label="Close song selector"><X size={18} /></button></div>
        {audioUrl && <button className={`song-choice ${musicSource === 'local' ? 'selected' : ''}`} onClick={onLocalSong}>
          <span className="song-choice-icon"><Music2 size={15} /></span><span><strong>{audioName}</strong><small>On this device · positional audio</small></span>{musicSource === 'local' && playing && <Pause size={17} />}
        </button>}
        <button className={`song-choice ${musicSource === 'youtube' ? 'selected' : ''}`} onClick={onFeaturedSong}>
          <span className="song-choice-icon"><Play size={15} fill="currentColor" /></span><span><strong>Featured song</strong><small>YouTube · plays on the stage screen</small></span>{youtubeOpen && <Check size={17} />}
        </button>
        <button className="upload-song" onClick={() => fileInput.current?.click()}><Music2 size={16} /> Choose a song from this device</button>
        <input ref={fileInput} type="file" accept="audio/*" hidden onChange={onAudioUpload} />
        <p className="menu-note">Songs from your device get quieter as you wander away from the stage.</p>
      </section>
    </div>}

    {settingsOpen && <div className="menu-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onSettingsOpen(false) }}>
      <section className="park-menu settings-menu" aria-label="Game settings">
        <div className="menu-heading"><div><span className="menu-kicker">YOUR LITTLE WORLD</span><h2>Settings</h2></div><button className="menu-close" onClick={() => onSettingsOpen(false)} aria-label="Close settings"><X size={18} /></button></div>
        <label className="setting-label"><span><Volume2 size={17} /> Sound &amp; music</span><output>{Math.round(volume * 100)}%</output></label>
        <input className="settings-range" aria-label="Sound and music volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => onVolume(Number(event.target.value))} />
        <div className="setting-label"><span><Sparkles size={17} /> Graphics</span></div>
        <div className="segmented-control">
          <button className={quality === 'low' ? 'selected' : ''} onClick={() => onQuality('low')}>Low</button>
          <button className={quality === 'high' ? 'selected' : ''} onClick={() => onQuality('high')}>High</button>
        </div>
        <div className="setting-label"><span><Sun size={17} /> Lighting</span></div>
        <div className="segmented-control lighting-options">
          <button className={lighting === 'day' ? 'selected' : ''} onClick={() => onLighting('day')}>Day</button>
          <button className={lighting === 'evening' ? 'selected' : ''} onClick={() => onLighting('evening')}>Evening</button>
          <button className={lighting === 'night' ? 'selected' : ''} onClick={() => onLighting('night')}>Night</button>
        </div>
        <button className="reset-position" onClick={onReset}><RotateCcw size={15} /> Reset position</button>
      </section>
    </div>}

    {toast && <div className="toast"><span>♡</span>{toast}</div>}
  </div>
}
