import React, { useRef } from 'react'
import { ArrowLeft, ArrowRight, ImagePlus, Trash2, X } from 'lucide-react'

export default function PhotoModal({ open, photos, index, onClose, onChange, onUpload, onDelete, onCaption }) {
  const file = useRef(null)
  if (!open) return null
  const photo = photos[index]
  return <div className="modal-backdrop" onClick={onClose}>
    <section className="photo-modal" onClick={(event) => event.stopPropagation()}>
      <header className="modal-header"><div><span className="eyebrow">THE MEMORY WALL</span><h2>Little moments</h2></div><button className="close-button" onClick={onClose} aria-label="Close"><X size={20} /></button></header>
      {photo ? <>
        <div className="polaroid">
          <div className="photo-image-wrap"><img src={photo.src} alt={photo.caption || 'A favorite memory'} /></div>
          <input className="caption-input" value={photo.caption || ''} onChange={(event) => onCaption(index, event.target.value)} placeholder="Write a little note..." maxLength={80} aria-label="Photo caption" />
        </div>
        <div className="gallery-controls">
          <button className="round-control" onClick={() => onChange((index - 1 + photos.length) % photos.length)} aria-label="Previous photo"><ArrowLeft size={18} /></button>
          <span>{index + 1} <i>/</i> {photos.length}</span>
          <button className="round-control" onClick={() => onChange((index + 1) % photos.length)} aria-label="Next photo"><ArrowRight size={18} /></button>
        </div>
        <div className="modal-actions">
          <button className="upload-button" onClick={() => file.current?.click()}><ImagePlus size={16} /> Add a photo</button>
          {photo.custom && <button className="delete-button" onClick={() => onDelete(index)}><Trash2 size={16} /> Remove</button>}
          <input ref={file} type="file" accept="image/*" hidden onChange={onUpload} />
        </div>
      </> : <div className="empty-gallery"><div className="empty-icon">♡</div><h3>Your story starts here</h3><p>Take a little photo together or add one from your phone.</p><button className="upload-button" onClick={() => file.current?.click()}><ImagePlus size={16} /> Add a photo</button><input ref={file} type="file" accept="image/*" hidden onChange={onUpload} /></div>}
      <p className="modal-footnote">A tiny place for the moments you want to keep.</p>
    </section>
  </div>
}
