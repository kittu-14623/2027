import React from 'react'
import { Heart, X } from 'lucide-react'

export default function LoveLetter({ open, onClose }) {
  if (!open) return null
  return <div className="modal-backdrop letter-backdrop" onClick={onClose}>
    <article className="love-letter" onClick={(event) => event.stopPropagation()}>
      <button className="close-button letter-close" onClick={onClose} aria-label="Close letter"><X size={20} /></button>
      <span className="letter-kicker">A LITTLE NEW YEAR WISH</span>
      <div className="letter-heart"><Heart size={22} fill="currentColor" /></div>
      <h2>For Priya</h2>
      <div className="letter-copy">
        <p>Naya saal aaya hai, nayi ummeedein laaya hai,<br />Har dua mein bas tera hi naam aaya hai...</p>
        <p>2027 mein bhi har pal bas tera hi saath rahe,<br />Mera har din, meri har shaam tere hi naam rahe.</p>
      </div>
      <div className="letter-signoff">
        <span>Happy New Year 2027,</span>
        <strong>Priya, babe! <span>❤️💖✨</span></strong>
      </div>
      <div className="letter-bottom">with love, always</div>
    </article>
  </div>
}
