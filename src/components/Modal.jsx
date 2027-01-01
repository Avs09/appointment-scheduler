import { useEffect, useRef } from 'react'

// <dialog> traps the focus, closes with Escape and returns the focus to the
// element that opened it.
export default function Modal({ title, onClose, children }) {
  const dialogRef = useRef(null)
  const titleRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    const firstField = dialog.querySelector('input')
    ;(firstField ?? titleRef.current).focus()
  }, [])

  return (
    <dialog ref={dialogRef} aria-labelledby="modal-title" onClose={onClose}>
      <h2 id="modal-title" ref={titleRef} tabIndex={-1}>
        {title}
      </h2>
      {children}
      <button
        type="button"
        className="close"
        aria-label="Cerrar"
        onClick={() => dialogRef.current.close()}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path
            d="M6 6l12 12M18 6L6 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </dialog>
  )
}
