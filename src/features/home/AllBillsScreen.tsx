import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Skeleton, useSimulatedLoading } from '@/components/skeletons'
import { PullToRefresh, RoundIconButton } from '@/components/ui'
import { HOME_IMAGES, SCAN_ICONS } from '@/services/bill.service'
import type { Bill } from '@/types'
import { ActiveBillCard } from './ActiveBillCard'

type BillFilterKey = 'all' | 'unreminded' | 'unpaid'

const FILTER_ICONS = {
  semua: '/assets/semua-bill-icon.svg',
  semuaAktif: '/assets/semua-bill-icon-aktif.svg',
  belumDitagih: '/assets/belum-ditagih-icon.svg',
  belumDitagihAktif: '/assets/belum-ditagih-icon-aktif.svg',
  belumLunas: '/assets/belum-lunas-icon.svg',
  belumLunasAktif: '/assets/belum-lunas-icon-aktif.svg',
} as const

const UI_ICONS: Record<'search' | 'clear' | 'empty', ReactNode> = {
  search: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M17.5 17.5L22 22"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 11C20 6.02944 15.9706 2 11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  ),
  clear: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  empty: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M19.5 3.5V20.5L17 19L14.5 20.5L12 19L9.5 20.5L7 19L4.5 20.5V3.5C4.5 2.67157 5.17157 2 6 2H18C18.8284 2 19.5 2.67157 19.5 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9 10H15M9 14H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
}

const SETTLED_PREVIEW_LIMIT = 3

const FILTER_CHIPS: readonly { key: BillFilterKey; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'unreminded', label: 'Belum Ditagih' },
  { key: 'unpaid', label: 'Belum Lunas' },
] as const

function BillCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Memuat daftar tagihan" className="flex flex-col gap-[14px]">
      <Skeleton className="h-[16px] w-[164px] rounded-[5px]" tone="muted" />
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[#ECECEC] bg-white p-[12px]"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-[18px] w-[104px] rounded-[6px]" />
            <Skeleton className="h-[16px] w-[88px] rounded-[6px]" tone="muted" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-[22px] w-[164px] rounded-[6px]" tone="muted" />
            <Skeleton className="h-[24px] w-[106px] rounded-[6px]" />
          </div>
          <div className="h-[2px] w-full border-t border-dashed border-[#DEDEDE]" />
          <div className="grid grid-cols-3 gap-[12px]">
            {[0, 1, 2].map((a) => (
              <div key={a} className="flex items-center gap-[6px]">
                <Skeleton className="size-[24px] shrink-0 rounded-full" tone="muted" />
                <Skeleton className="h-[16px] flex-1 rounded-[5px]" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function AllBillsSkeleton() {
  return (
    <div role="status" aria-label="Memuat daftar tagihan" className="flex flex-col gap-[16px]">
      <Skeleton className="h-[46px] w-full rounded-[12px]" tone="muted" />
      <div className="flex items-center gap-[8px] overflow-hidden">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[34px] w-[112px] shrink-0 rounded-full" tone={i === 0 ? 'muted' : 'soft'} />
        ))}
      </div>
      <BillCardsSkeleton count={3} />
    </div>
  )
}

export function AllBillsScreen({
  bills,
  reminded,
  onBack,
  onRemind,
  onTogglePaid,
  onOpenDetail,
}: {
  bills: Bill[]
  reminded: Record<string, boolean>
  onBack: () => void
  onRemind: (billId: string, name: string) => void
  onTogglePaid: (billId: string, name: string) => void
  onOpenDetail: (bill: Bill) => void
}) {
  const requiredAssets = useMemo(
    () => [
      SCAN_ICONS.back,
      HOME_IMAGES.chefHat,
      HOME_IMAGES.dashedLine,
      HOME_IMAGES.verified,
      HOME_IMAGES.bellSmall,
      ...Object.values(FILTER_ICONS),
      ...bills.flatMap((b) => b.participants.map((p) => p.avatarUrl)),
    ],
    [bills],
  )
  const { isLoading, triggerLoading } = useSimulatedLoading(true, 550, requiredAssets)

  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<BillFilterKey>('all')
  const [showAllSettled, setShowAllSettled] = useState(false)
  const [isFilterLoading, setIsFilterLoading] = useState(false)
  const filterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (filterTimerRef.current) clearTimeout(filterTimerRef.current)
    }
  }, [])

  const handleSelectFilter = (nextFilter: BillFilterKey) => {
    if (nextFilter === activeFilter) return
    setActiveFilter(nextFilter)
    setShowAllSettled(false)
    setIsFilterLoading(true)
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current)
    filterTimerRef.current = setTimeout(() => {
      setIsFilterLoading(false)
      filterTimerRef.current = null
    }, 340)
  }

  const isBillSettled = (b: Bill) => b.participants.every((p) => p.paid)
  const hasUnremindedParticipant = (b: Bill) =>
    b.participants.some((p) => !p.paid && !reminded[`${b.id}-${p.name}`])

  const filteredBills = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bills.filter((b) => {
      const settled = isBillSettled(b)
      if (activeFilter === 'unreminded' && (settled || !hasUnremindedParticipant(b))) return false
      if (activeFilter === 'unpaid' && settled) return false

      if (!q) return true
      const matchTitle = b.title.toLowerCase().includes(q)
      const matchCategory = b.category.toLowerCase().includes(q)
      const matchParticipant = b.participants.some((p) => p.name.toLowerCase().includes(q))
      return matchTitle || matchCategory || matchParticipant
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bills, query, activeFilter, reminded])

  const activeBills = useMemo(() => filteredBills.filter((b) => !isBillSettled(b)), [filteredBills])
  const settledBills = useMemo(() => filteredBills.filter((b) => isBillSettled(b)), [filteredBills])
  const visibleSettledBills = useMemo(
    () => (showAllSettled ? settledBills : settledBills.slice(0, SETTLED_PREVIEW_LIMIT)),
    [settledBills, showAllSettled],
  )
  const hiddenSettledCount = Math.max(0, settledBills.length - visibleSettledBills.length)
  const displayedTotalCount = activeBills.length + visibleSettledBills.length

  const renderChipIcon = (key: BillFilterKey, active: boolean) => {
    const src =
      key === 'all'
        ? active
          ? FILTER_ICONS.semuaAktif
          : FILTER_ICONS.semua
        : key === 'unreminded'
          ? active
            ? FILTER_ICONS.belumDitagihAktif
            : FILTER_ICONS.belumDitagih
          : active
            ? FILTER_ICONS.belumLunasAktif
            : FILTER_ICONS.belumLunas

    return <img src={src} alt="" aria-hidden className="size-[16px] shrink-0" />
  }

  return (
    <PullToRefresh onRefresh={() => void triggerLoading(550)}>
      <div className="min-h-dvh w-full bg-white text-[#054131]">
        <div className="mx-auto flex w-full max-w-[430px] flex-col gap-[18px] px-[16px] pt-[24px] pb-[48px]">
          {/* Header */}
          <header className="flex items-center justify-between gap-[10px]">
            <RoundIconButton label="Kembali ke beranda" src={SCAN_ICONS.back} onClick={onBack} skeleton="rounded-[5px]" />
            <div className="flex min-w-0 flex-1 items-center justify-center gap-[6px]">
              <h1 className="truncate font-['Outfit'] text-[18px] leading-[normal] font-medium tracking-[-0.2px] text-[#054131]">
                Tagihan Berjalan
              </h1>
              <span className="flex size-[20px] shrink-0 items-center justify-center rounded-[4px] bg-[#f2f3e6] text-center font-['Outfit'] text-[12px] font-medium tabular-nums text-[#a6bb18]">
                {bills.length}
              </span>
            </div>
            <span className="size-[40px] shrink-0" aria-hidden />
          </header>

          {isLoading ? (
            <AllBillsSkeleton />
          ) : (
            <div className="stagger flex flex-col gap-[16px]">
              {/* Search Bar */}
              <div className="flex w-full items-center gap-[10px] rounded-[12px] border border-[#ececec] bg-[#fefef8] px-[12px] py-[10px] transition-colors duration-200 focus-within:border-[#a6bb18]">
                <span className="shrink-0 text-[#8e8e8e]">{UI_ICONS.search}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama tempat atau nama teman..."
                  className="min-w-0 flex-1 bg-transparent font-['Outfit'] text-[14px] text-[#054131] outline-none placeholder:text-[#8e8e8e]"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Hapus pencarian"
                    onClick={() => setQuery('')}
                    className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#f2f3e6] text-[#054131] transition hover:bg-[#e8ead2] active:scale-95"
                  >
                    {UI_ICONS.clear}
                  </button>
                )}
              </div>

              {/* Payment Status Filter Chips (3 chips, horizontal, no scrollbar) */}
              <div
                role="tablist"
                aria-label="Filter status tagihan"
                className="flex items-center gap-[8px] overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {FILTER_CHIPS.map((chip) => {
                  const active = activeFilter === chip.key
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectFilter(chip.key)}
                      className={`flex shrink-0 items-center gap-[6px] rounded-full border px-[12px] py-[7px] font-['Outfit'] text-[13px] font-medium transition duration-200 active:scale-95 ${
                        active
                          ? 'border-[#a6bb18] bg-[#a6bb18] text-white'
                          : 'border-[#ececec] bg-white text-[#054131] hover:border-[#a6bb18] hover:bg-[#fefef8]'
                      }`}
                    >
                      {renderChipIcon(chip.key, active)}
                      <span>{chip.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Bills List (with skeleton transition when switching filter chips) */}
              {isFilterLoading ? (
                <BillCardsSkeleton count={2} />
              ) : (
                <div className="flex flex-col gap-[14px]">
                  <div className="flex items-center justify-between">
                    <p className="font-['Outfit'] text-[12px] text-[#8e8e8e]">
                      Menampilkan {displayedTotalCount} dari {filteredBills.length} tagihan
                    </p>
                    {(query || activeFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('')
                          setShowAllSettled(false)
                          if (activeFilter !== 'all') handleSelectFilter('all')
                        }}
                        className="font-['Outfit'] text-[12px] font-medium text-[#a6bb18] hover:underline active:scale-95"
                      >
                        Reset Filter
                      </button>
                    )}
                  </div>

                  {filteredBills.length > 0 ? (
                    <>
                      {/* Active (Unsettled) Bills — always show all */}
                      {activeBills.map((b) => (
                        <ActiveBillCard
                          key={b.id}
                          bill={b}
                          reminded={reminded}
                          onRemind={onRemind}
                          onTogglePaid={onTogglePaid}
                          onOpenDetail={onOpenDetail}
                        />
                      ))}

                      {/* Divider + Faded Settled Bills Section (initially capped at 3 cards with expand button) */}
                      {settledBills.length > 0 && (
                        <div className="mt-[6px] flex flex-col gap-[14px]">
                          <div className="flex items-center gap-[10px]">
                            <div className="h-px flex-1 bg-[#ececec]" />
                            <div className="flex shrink-0 items-center gap-[6px]">
                              <span className="font-['Outfit'] text-[12px] font-medium text-[#8e8e8e]">
                                Tagihan Selesai
                              </span>
                              <span className="flex size-[18px] items-center justify-center rounded-[4px] bg-[#f2f3e6] text-center font-['Outfit'] text-[11px] font-medium tabular-nums text-[#8e8e8e]">
                                {settledBills.length}
                              </span>
                            </div>
                            <div className="h-px flex-1 bg-[#ececec]" />
                          </div>

                          <div className="flex flex-col gap-[14px] opacity-60 saturate-[0.7] transition-opacity duration-200">
                            {visibleSettledBills.map((b) => (
                              <ActiveBillCard
                                key={b.id}
                                bill={b}
                                reminded={reminded}
                                onRemind={onRemind}
                                onTogglePaid={onTogglePaid}
                                onOpenDetail={onOpenDetail}
                              />
                            ))}
                          </div>

                          {settledBills.length > SETTLED_PREVIEW_LIMIT && (
                            <button
                              type="button"
                              onClick={() => setShowAllSettled((prev) => !prev)}
                              className="flex w-full items-center justify-center gap-[6px] rounded-[12px] border border-[#ececec] bg-[#fefef8] py-[11px] font-['Outfit'] text-[13px] font-medium text-[#054131] transition hover:border-[#a6bb18] hover:bg-[#f2f3e6] active:scale-[0.98]"
                            >
                              <span>
                                {showAllSettled ? 'Tampilkan Lebih Sedikit' : 'Tampilkan Lebih Banyak'}
                              </span>
                              {!showAllSettled && hiddenSettledCount > 0 && (
                                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[#f2f3e6] px-[5px] font-['Outfit'] text-[11px] font-medium tabular-nums text-[#a6bb18]">
                                  +{hiddenSettledCount}
                                </span>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-[10px] rounded-[14px] border border-dashed border-[#dedede] bg-[#fefef8] px-[20px] py-[36px] text-center">
                      <div className="flex size-[48px] items-center justify-center rounded-full bg-[#f2f3e6] text-[#a6bb18]">
                        {UI_ICONS.empty}
                      </div>
                      <p className="font-['Outfit'] text-[15px] font-medium text-[#054131]">
                        Tagihan tidak ditemukan
                      </p>
                      <p className="max-w-[260px] font-['Outfit'] text-[13px] text-[#8e8e8e]">
                        Tidak ada tagihan yang cocok dengan pencarian atau filter yang kamu pilih.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PullToRefresh>
  )
}
