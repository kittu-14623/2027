import { useEffect, useRef } from 'react'

export default function useMoveInput() {
  const input = useRef({ x: 0, z: 0 })

  useEffect(() => {
    const keys = new Set()
    const update = () => {
      input.current.x = (keys.has('ArrowRight') || keys.has('d') || keys.has('D') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') || keys.has('A') ? 1 : 0)
      input.current.z = (keys.has('ArrowDown') || keys.has('s') || keys.has('S') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') || keys.has('W') ? 1 : 0)
    }
    const down = (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault()
      keys.add(event.key)
      update()
    }
    const up = (event) => { keys.delete(event.key); update() }
    const clear = () => { keys.clear(); update() }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [])

  return input
}
