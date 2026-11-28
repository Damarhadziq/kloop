import type { SessionPhase } from '@/types'

const PHASE_META: Record<SessionPhase, { label: string; badgeClass: string; hint: string }> = {
  open: {
    label: 'Sesi Terbuka',
    badgeClass: 'bg-[#f2f3e6] text-[#a6bb18]',
    hint: 'Teman bisa join pakai kode ini untuk langsung pilih menunya sendiri.',
  },
  locked: {
    label: 'Terkunci',
    badgeClass: 'bg-[#f2f3e6] text-[#054131]',
    hint: 'Bagikan kode agar teman bisa melihat rincian porsi masing-masing tanpa perlu add Circle.',
  },
  settled: {
    label: 'Selesai',
    badgeClass: 'bg-[#2acb70]/12 text-[#2acb70]',
    hint: 'Semua peserta pada sesi patungan ini sudah dikonfirmasi lunas.',
  },
}

export function JoinCodeCard({
  joinCode,
  phase,
  title,
  compact = false,
  onCopyCode,
  onShareLink,
}: {
  joinCode: string
  phase: SessionPhase
  title: string
  compact?: boolean
  onCopyCode: () => void
  onShareLink: () => void
}) {
  const meta = PHASE_META[phase]

  if (compact) {
    return (
      <div className="flex w-full items-center justify-between gap-[10px] rounded-[12px] border border-[#ececec] bg-[#fefef8] px-[12px] py-[10px]">
        <div className="flex min-w-0 flex-col gap-[2px]">
          <div className="flex items-center gap-[6px]">
            <span className="font-['Outfit'] text-[11px] font-normal text-[#8e8e8e]">Kode Join</span>
            <span className={`rounded-[4px] px-[6px] py-[1px] font-['Outfit'] text-[10px] font-medium ${meta.badgeClass}`}>
              {meta.label}
            </span>
          </div>
          <p className="font-['Outfit'] text-[16px] font-semibold tracking-[0.06em] text-[#054131] tabular-nums">
            {joinCode}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-[6px]">
          <button
            type="button"
            onClick={onCopyCode}
            className="rounded-[8px] bg-[#f2f3e6] px-[10px] py-[7px] font-['Outfit'] text-[12px] font-medium text-[#a6bb18] transition hover:bg-[#e8ead2] active:scale-[0.97]"
          >
            Salin
          </button>
          <button
            type="button"
            onClick={onShareLink}
            aria-label={`Bagikan kode patungan ${title}`}
            className="rounded-[8px] bg-[#a6bb18] px-[10px] py-[7px] font-['Outfit'] text-[12px] font-medium text-white transition hover:bg-[#97ab12] active:scale-[0.97]"
          >
            Bagikan
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-[10px] rounded-[12px] border border-[#ececec] bg-[#fefef8] p-[12px]">
      <div className="flex items-center justify-between gap-[8px]">
        <div className="flex items-center gap-[6px]">
          <span className="font-['Outfit'] text-[12px] font-normal text-[#8e8e8e]">Kode Join Patungan</span>
          <span className={`rounded-[4px] px-[6px] py-[2px] font-['Outfit'] text-[11px] font-medium ${meta.badgeClass}`}>
            {meta.label}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-[10px]">
        <p className="font-['Outfit'] text-[22px] leading-none font-semibold tracking-[0.08em] text-[#054131] tabular-nums">
          {joinCode}
        </p>

        <div className="flex shrink-0 items-center gap-[6px]">
          <button
            type="button"
            onClick={onCopyCode}
            className="rounded-[8px] bg-[#f2f3e6] px-[12px] py-[8px] font-['Outfit'] text-[13px] font-medium text-[#a6bb18] transition hover:bg-[#e8ead2] active:scale-[0.97]"
          >
            Salin Kode
          </button>
          <button
            type="button"
            onClick={onShareLink}
            aria-label={`Bagikan link patungan ${title}`}
            className="rounded-[8px] bg-[#a6bb18] px-[12px] py-[8px] font-['Outfit'] text-[13px] font-medium text-white transition hover:bg-[#97ab12] active:scale-[0.97]"
          >
            Bagikan
          </button>
        </div>
      </div>

      <p className="font-['Outfit'] text-[11px] leading-[16px] text-[#8e8e8e]">{meta.hint}</p>
    </div>
  )
}
