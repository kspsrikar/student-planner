import React from "react"
import { cx } from "class-variance-authority"
import { AnimatePresence, motion } from "motion/react"

import { Button } from "./button"
import { cn } from "../../lib/utils"

const ColorOrb = ({
  dimension = "192px",
  className,
  tones,
  spinDuration = 20,
}) => {
  const fallbackTones = {
    base: "hsl(226, 23%, 11%)",
    accent1: "hsl(263, 90%, 64%)",
    accent2: "hsl(180, 85%, 45%)",
    accent3: "hsl(328, 100%, 65%)",
  }

  const palette = { ...fallbackTones, ...tones }
  const dimValue = parseInt(dimension.replace("px", ""), 10)

  const blurStrength =
    dimValue < 50 ? Math.max(dimValue * 0.008, 1) : Math.max(dimValue * 0.015, 4)

  const contrastStrength =
    dimValue < 50 ? Math.max(dimValue * 0.004, 1.2) : Math.max(dimValue * 0.008, 1.5)

  const pixelDot = dimValue < 50 ? Math.max(dimValue * 0.004, 0.05) : Math.max(dimValue * 0.008, 0.1)
  const shadowRange = dimValue < 50 ? Math.max(dimValue * 0.004, 0.5) : Math.max(dimValue * 0.008, 2)
  const maskRadius =
    dimValue < 30 ? "0%" : dimValue < 50 ? "5%" : dimValue < 100 ? "15%" : "25%"

  const adjustedContrast =
    dimValue < 30 ? 1.1 : dimValue < 50 ? Math.max(contrastStrength * 1.2, 1.3) : contrastStrength

  return (
    <div
      className={cn("color-orb", className)}
      style={{
        width: dimension,
        height: dimension,
        "--base": palette.base,
        "--accent1": palette.accent1,
        "--accent2": palette.accent2,
        "--accent3": palette.accent3,
        "--spin-duration": `${spinDuration}s`,
        "--blur": `${blurStrength}px`,
        "--contrast": adjustedContrast,
        "--dot": `${pixelDot}px`,
        "--shadow": `${shadowRange}px`,
        "--mask": maskRadius,
        borderRadius: "50%",
        display: "grid",
        gridTemplateAreas: '"stack"',
        overflow: "hidden",
        position: "relative",
        transform: "scale(1.1)"
      }}
    >
      <style>{`
        @property --angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }

        .color-orb::before,
        .color-orb::after {
          content: "";
          display: block;
          grid-area: stack;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          transform: translateZ(0);
        }

        .color-orb::before {
          background:
            conic-gradient(
              from conic-gradient(from calc(var(--angle) * 2) at 25% 70%, var(--accent3), transparent 20% 80%, var(--accent3)),
              conic-gradient(from calc(var(--angle) * 2) at 45% 75%, var(--accent2), transparent 30% 60%, var(--accent2)),
              conic-gradient(from calc(var(--angle) * -3) at 80% 20%, var(--accent1), transparent 40% 60%, var(--accent1)),
              conic-gradient(from calc(var(--angle) * 2) at 15% 5%, var(--accent2), transparent 10% 90%, var(--accent2)),
              conic-gradient(from calc(var(--angle) * 1) at 20% 80%, var(--accent1), transparent 10% 90%, var(--accent1)),
              conic-gradient(from calc(var(--angle) * -2) at 85% 10%, var(--accent3), transparent 20% 80%, var(--accent3))
            );
          background-color: var(--base);
          filter: blur(var(--blur)) contrast(var(--contrast));
          animation: orb-spin var(--spin-duration) linear infinite;
        }

        @keyframes orb-spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  )
}

const SPEED_FACTOR = 1
const FORM_WIDTH = 360
const FORM_HEIGHT = 160

const FormContext = React.createContext({})
const useFormContext = () => React.useContext(FormContext)

export function MorphPanel({ onSend }) {
  const wrapperRef = React.useRef(null)
  const textareaRef = React.useRef(null)

  const [showForm, setShowForm] = React.useState(false)
  const [successFlag, setSuccessFlag] = React.useState(false)

  const triggerClose = React.useCallback(() => {
    setShowForm(false)
    if (textareaRef.current) textareaRef.current.blur()
  }, [])

  const triggerOpen = React.useCallback(() => {
    setShowForm(true)
    setTimeout(() => {
      if (textareaRef.current) textareaRef.current.focus()
    })
  }, [])

  const handleSuccess = React.useCallback((text) => {
    if (onSend) {
      onSend(text)
    }
    triggerClose()
    setSuccessFlag(true)
    setTimeout(() => setSuccessFlag(false), 1500)
  }, [triggerClose, onSend])

  React.useEffect(() => {
    function clickOutsideHandler(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target) && showForm) {
        triggerClose()
      }
    }
    document.addEventListener("mousedown", clickOutsideHandler)
    return () => document.removeEventListener("mousedown", clickOutsideHandler)
  }, [showForm, triggerClose])

  const ctx = React.useMemo(
    () => ({ showForm, successFlag, triggerOpen, triggerClose }),
    [showForm, successFlag, triggerOpen, triggerClose]
  )

  return (
    <div className="flex items-center justify-center" style={{ width: FORM_WIDTH, height: 44, position: "relative" }}>
      <motion.div
        ref={wrapperRef}
        className={cx(
          "glass-panel relative flex flex-col items-center overflow-hidden"
        )}
        initial={false}
        animate={{
          width: showForm ? FORM_WIDTH : 150,
          height: showForm ? FORM_HEIGHT : 40,
          borderRadius: showForm ? 16 : 20,
        }}
        style={{
          border: '1px solid var(--glass-border)',
          background: 'rgba(6, 6, 8, 0.98)',
          boxShadow: '0 16px 40px 0 rgba(0, 0, 0, 0.85)',
          position: "absolute",
          bottom: showForm ? 0 : 2
        }}
        transition={{
          type: "spring",
          stiffness: 550 / SPEED_FACTOR,
          damping: 45,
          mass: 0.7,
          delay: showForm ? 0 : 0.08,
        }}
      >
        <FormContext.Provider value={ctx}>
          <DockBar />
          <InputForm ref={textareaRef} onSuccess={handleSuccess} />
        </FormContext.Provider>
      </motion.div>
    </div>
  )
}

function DockBar() {
  const { showForm, triggerOpen } = useFormContext()
  return (
    <footer className="mt-auto flex h-[40px] items-center justify-center whitespace-nowrap select-none w-full">
      <div className="flex items-center justify-between gap-2 px-3 w-full">
        {!showForm && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', justifyContent: 'center' }} onClick={triggerOpen}>
            <ColorOrb dimension="16px" tones={{ base: "hsl(263, 90%, 64%)" }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'hsl(var(--text-secondary))', cursor: 'pointer' }}>Ask FocusFlow AI</span>
          </div>
        )}
      </div>
    </footer>
  )
}

function InputForm({ onSuccess }, ref) {
  const { triggerClose, showForm } = useFormContext()
  const btnRef = React.useRef(null)
  const [msg, setMsg] = React.useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!msg.trim()) return
    onSuccess(msg)
    setMsg('')
  }

  function handleKeys(e) {
    if (e.key === "Escape") triggerClose()
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      btnRef.current?.click()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="absolute bottom-0 left-0 right-0"
      style={{ width: FORM_WIDTH, height: FORM_HEIGHT, pointerEvents: showForm ? "all" : "none" }}
    >
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 550 / SPEED_FACTOR, damping: 45, mass: 0.7 }}
            className="flex h-full flex-col p-2"
          >
            <div className="flex justify-between py-1 px-2 items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <ColorOrb dimension="16px" tones={{ base: "hsl(263, 90%, 64%)" }} />
                <span className="text-foreground z-2 flex items-center gap-[6px] select-none" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white' }}>
                  AI Prompt Input
                </span>
              </div>
              <button
                type="submit"
                ref={btnRef}
                className="text-foreground flex cursor-pointer items-center justify-center gap-1 rounded-[12px] bg-transparent text-center select-none"
                style={{ background: 'none', border: 'none', color: 'hsl(var(--secondary))', fontWeight: 600, fontSize: '0.8rem' }}
              >
                Send <KeyHint>Enter</KeyHint>
              </button>
            </div>
            <textarea
              ref={ref}
              placeholder="E.g., Schedule work project tonight at 8 PM..."
              name="message"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              className="w-full resize-none scroll-py-2 outline-none"
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontSize: '0.85rem',
                padding: '0.75rem',
                fontFamily: 'var(--font-body)'
              }}
              required
              onKeyDown={handleKeys}
              spellCheck={false}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  )
}

const ForwardedInputForm = React.forwardRef(InputForm)

function KeyHint({ children, className }) {
  return (
    <kbd
      className={cx(
        "text-foreground flex h-5 w-fit items-center justify-center rounded-sm border px-[4px] font-sans",
        className
      )}
      style={{ fontSize: '0.65rem', borderColor: 'rgba(255,255,255,0.1)', color: 'hsl(var(--text-muted))', marginLeft: '0.25rem' }}
    >
      {children}
    </kbd>
  )
}

export default MorphPanel
