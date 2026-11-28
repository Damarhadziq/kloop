import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react'
import { PrimaryButton, Sheet } from '@/components/ui'
import { normalizeJoinCode } from '@/services/bill.service'

const CODE_LENGTH = 6

const DEMO_CODES = [
  { code: 'KLP-888', desc: 'Sesi Terbuka (Pilih Menu)' },
  { code: 'KLP-742', desc: 'Rincian Tagihan (Terkunci)' },
] as const

export function JoinCodeSheet({
  open,
  onClose,
  onSubmitCode,
  isSearching = false,
  errorMessage = '',
}: {
  open: boolean
  onClose: () => void
  onSubmitCode: (code: string) => void
  isSearching?: boolean
  errorMessage?: string
}) {
  const [chars, setChars] = useState<string[]>(() => Array(CODE_LENGTH).fill(''))
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (open) {
      setChars(Array(CODE_LENGTH).fill(''))
      setFocusedIdx(0)
      const timer = setTimeout(() => inputRefs.current[0]?.focus(), 140)
      return () => clearTimeout(timer)
    }
    setFocusedIdx(null)
  }, [open])

  const joinedRaw = chars.join('')
  const formattedCode = normalizeJoinCode(joinedRaw)
  const isComplete = joinedRaw.length === CODE_LENGTH

  const fillFromString = (raw: string, startIdx = 0) => {
    const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!clean) return
    setChars((prev) => {
      const next = [...prev]
      for (let i = 0; i < clean.length && startIdx + i < CODE_LENGTH; i++) {
        next[startIdx + i] = clean[i]
      }
      return next
    })
    const nextFocus = Math.min(CODE_LENGTH - 1, startIdx + clean.length)
    inputRefs.current[nextFocus]?.focus()
  }

  const handleChange = (idx: number, value: string) => {
    const clean = value.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!clean) {
      setChars((prev) => {
        const next = [...prev]
        next[idx] = ''
        return next
      })
      return
    }
    if (clean.length > 1) {
      fillFromString(clean, idx)
      return
    }
    setChars((prev) => {
      const next = [...prev]
      next[idx] = clean[0]
      return next
    })
    if (idx < CODE_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus()
    }
  }

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (chars[idx]) {
        setChars((prev) => {
          const next = [...prev]
          next[idx] = ''
          return next
        })
      } else if (idx > 0) {
        e.preventDefault()
        setChars((prev) => {
          const next = [...prev]
          next[idx - 1] = ''
          return next
        })
        inputRefs.current[idx - 1]?.focus()
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault()
      inputRefs.current[idx - 1]?.focus()
    } else if (e.key === 'ArrowRight' && idx < CODE_LENGTH - 1) {
      e.preventDefault()
      inputRefs.current[idx + 1]?.focus()
    }
  }

  const handlePaste = (idx: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text')
    fillFromString(pasted, pasted.replace(/[^A-Za-z0-9]/g, '').length >= CODE_LENGTH ? 0 : idx)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (joinedRaw.length < 4) return
    onSubmitCode(formattedCode)
  }

  const handlePickDemo = (demoCode: string) => {
    const clean = demoCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH)
    setChars(Array.from({ length: CODE_LENGTH }, (_, i) => clean[i] ?? ''))
    setTimeout(() => onSubmitCode(demoCode), 220)
  }

  return (
    <Sheet open={open} onClose={onClose} labelledBy="join-code-title" className="px-[16px] pt-[12px] pb-[28px]">
      <div className="mx-auto mb-[16px] h-[4px] w-[40px] rounded-full bg-[#dedede]" />

      <div className="flex flex-col gap-[16px]">
        <div className="flex flex-col gap-[4px]">
          <h2
            id="join-code-title"
            className="font-['Outfit'] text-[18px] leading-[normal] font-medium tracking-[-0.2px] text-[#054131]"
          >
            Gabung Patungan via Kode
          </h2>
          <p className="font-['Outfit'] text-[13px] leading-[19px] text-[#8e8e8e]">
            Masukkan kode 6 karakter dari temanmu untuk langsung pilih menu atau cek rincian bayar tanpa perlu add Circle dulu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-[14px]">
          <div className="flex flex-col gap-[8px]">
            <span className="font-['Outfit'] text-[13px] font-medium text-[#054131]">Kode Sesi</span>

            {/* 6 Individual Animated-Fill Code Boxes (3 - 3 layout matching KLP-XXX) */}
            <div className="flex items-center justify-between gap-[6px]">
              {chars.map((char, idx) => {
                const isFilled = Boolean(char)
                const isFocused = focusedIdx === idx
                return (
                  <div key={idx} className="contents">
                    <div
                      className={`relative flex h-[52px] flex-1 items-center justify-center overflow-hidden rounded-[12px] border transition-colors duration-200 ${
                        isFocused
                          ? 'border-[#a6bb18] ring-2 ring-[#a6bb18]/20'
                          : isFilled
                            ? 'border-[#a6bb18]'
                            : 'border-[#ececec]'
                      } bg-[#fefef8]`}
                    >
                      {/* Animated bottom-to-top fill layer */}
                      <span
                        aria-hidden
                        className={`pointer-events-none absolute inset-0 origin-bottom bg-[#f2f3e6] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isFilled ? 'scale-y-100' : 'scale-y-0'
                        }`}
                      />
                      <input
                        ref={(el) => {
                          inputRefs.current[idx] = el
                        }}
                        type="text"
                        inputMode="text"
                        autoComplete="off"
                        autoCapitalize="characters"
                        maxLength={6}
                        value={char}
                        aria-label={`Karakter kode ke-${idx + 1}`}
                        onFocus={() => setFocusedIdx(idx)}
                        onBlur={() => setFocusedIdx((curr) => (curr === idx ? null : curr))}
                        onChange={(e) => handleChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        onPaste={(e) => handlePaste(idx, e)}
                        className={`relative z-10 size-full bg-transparent text-center font-['Outfit'] text-[20px] font-semibold uppercase text-[#054131] caret-[#a6bb18] outline-none ${
                          isFilled ? '[animation:code-box-fill_220ms_cubic-bezier(0.34,1.56,0.64,1)]' : ''
                        }`}
                      />
                    </div>
                    {idx === 2 && (
                      <span aria-hidden className="shrink-0 font-['Outfit'] text-[18px] font-medium text-[#dedede]">
                        -
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            {errorMessage && (
              <p className="font-['Outfit'] text-[12px] text-[#e5484d]">{errorMessage}</p>
            )}
          </div>

          <div className="flex flex-col gap-[8px]">
            <span className="font-['Outfit'] text-[11px] font-normal text-[#8e8e8e]">
              Coba cepat kode demo:
            </span>
            <div className="grid grid-cols-2 gap-[8px]">
              {DEMO_CODES.map((demo) => (
                <button
                  key={demo.code}
                  type="button"
                  onClick={() => handlePickDemo(demo.code)}
                  className="flex flex-col items-start gap-[2px] rounded-[10px] border border-[#ececec] bg-[#fefef8] px-[10px] py-[8px] text-left transition hover:border-[#a6bb18] hover:bg-[#f2f3e6] active:scale-[0.98]"
                >
                  <span className="font-['Outfit'] text-[13px] font-semibold tracking-[0.06em] text-[#a6bb18] tabular-nums">
                    {demo.code}
                  </span>
                  <span className="truncate font-['Outfit'] text-[11px] text-[#8e8e8e]">{demo.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <PrimaryButton type="submit" disabled={isSearching || (!isComplete && joinedRaw.length < 4)}>
            {isSearching ? 'Mencari sesi...' : 'Gabung Sekarang'}
          </PrimaryButton>
        </form>
      </div>
    </Sheet>
  )
}
