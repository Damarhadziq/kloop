import { useEffect, useState, type FormEvent } from 'react'
import { PrimaryButton, Sheet } from '@/components/ui'
import { normalizeJoinCode } from '@/services/bill.service'

const DEMO_CODES = [
  { code: 'KLP-888', desc: 'Sesi Terbuka (Pilih Menu)' },
  { code: 'KLP-742', desc: 'Mode Bayar (Rincian)' },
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
  const [code, setCode] = useState('')

  useEffect(() => {
    if (open) {
      setCode('')
    }
  }, [open])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const clean = normalizeJoinCode(code)
    if (clean.replace(/-/g, '').length < 4) return
    onSubmitCode(clean)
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
          <div className="flex flex-col gap-[6px]">
            <label htmlFor="join-code-input" className="font-['Outfit'] text-[13px] font-medium text-[#054131]">
              Kode Sesi
            </label>
            <input
              id="join-code-input"
              value={code}
              onChange={(e) => setCode(normalizeJoinCode(e.target.value))}
              placeholder="Contoh: KLP-888"
              autoComplete="off"
              autoCapitalize="characters"
              maxLength={7}
              className="w-full rounded-[12px] border border-[#ececec] bg-[#fefef8] px-[14px] py-[13px] text-center font-['Outfit'] text-[20px] font-semibold tracking-[0.14em] text-[#054131] uppercase outline-none transition placeholder:text-[15px] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#8e8e8e] focus:border-[#a6bb18]"
            />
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
                  onClick={() => {
                    setCode(demo.code)
                    onSubmitCode(demo.code)
                  }}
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

          <PrimaryButton type="submit" disabled={isSearching || code.replace(/-/g, '').length < 4}>
            {isSearching ? 'Mencari sesi...' : 'Gabung Sekarang'}
          </PrimaryButton>
        </form>
      </div>
    </Sheet>
  )
}
