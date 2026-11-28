import { useMemo, useState } from 'react'
import { BillSummarySkeleton, useSimulatedLoading } from '@/components/skeletons'
import { Badge, Icon, Img } from '@/components/ui'
import { JoinCodeCard } from '@/features/join-session'
import { ScanRoundButton } from '@/features/split-bill'
import { HOME_IMAGES, SCAN_ICONS, formatRupiah } from '@/services/bill.service'
import type { Bill, PaymentStatus } from '@/types'

export function BillSummaryScreen({
  bill,
  reminded,
  onBack,
  onRemind,
  onTogglePaid,
  onSaveGuestToCircle,
  notify,
}: {
  bill: Bill
  reminded: Record<string, boolean>
  onBack: () => void
  onRemind: (billId: string, name: string) => void
  onTogglePaid: (billId: string, name: string) => void
  onConfirmPayment?: (billId: string, name: string, status: PaymentStatus, proofUrl?: string) => void
  onSaveGuestToCircle?: (name: string) => void
  notify: (msg: string) => void
}) {
  const summaryAssets = useMemo(
    () => [
      ...bill.participants.map((p) => p.avatarUrl),
      HOME_IMAGES.chefHat,
      HOME_IMAGES.dashedLine,
      HOME_IMAGES.verified,
      HOME_IMAGES.bellSmall,
      SCAN_ICONS.back,
    ],
    [bill.participants],
  )
  const { isLoading } = useSimulatedLoading(true, 600, summaryAssets)
  const [savedGuests, setSavedGuests] = useState<Record<string, boolean>>({})

  const paidCount = bill.participants.filter((p) => p.paid).length
  const totalCount = bill.participants.length
  const effectivePhase = paidCount === totalCount && totalCount > 0 ? 'settled' : bill.sessionPhase

  const copyJoinCode = () => {
    navigator.clipboard?.writeText(bill.joinCode).catch(() => undefined)
    notify(`Kode ${bill.joinCode} berhasil disalin`)
  }

  const shareJoinLink = () => {
    const shareUrl = `${window.location.origin}/?join=${bill.joinCode}`
    if (navigator.share) {
      navigator
        .share({
          title: `Tagihan ${bill.title} di Kloop`,
          text: `Cek rincian tagihan "${bill.title}" pakai kode ${bill.joinCode}`,
          url: shareUrl,
        })
        .catch(() => {
          navigator.clipboard?.writeText(shareUrl).catch(() => undefined)
          notify('Link patungan berhasil disalin')
        })
    } else {
      navigator.clipboard?.writeText(shareUrl).catch(() => undefined)
      notify('Link patungan berhasil disalin')
    }
  }

  return (
    <div className="min-h-dvh w-full bg-white text-[#054131]">
      <div className="mx-auto flex w-full max-w-[430px] flex-col gap-[20px] px-[16px] pt-[24px] pb-[48px]">
        {/* Header */}
        <header className="flex items-center justify-between gap-[10px]">
          <ScanRoundButton label="Kembali ke beranda" icon={SCAN_ICONS.back} onClick={onBack} />
          <div className="flex min-w-0 flex-1 items-center justify-center gap-[6px]">
            <h1 className="truncate font-['Outfit'] text-[18px] leading-[normal] font-medium tracking-[-0.2px] text-[#054131]">
              Rincian Tagihan
            </h1>
            <Badge>{bill.splitMethod === 'equal' ? 'Bagi Rata' : 'Per Menu'}</Badge>
          </div>
          <span className="size-[40px] shrink-0" aria-hidden />
        </header>

        {isLoading ? (
          <BillSummarySkeleton />
        ) : (
          <div className="stagger flex flex-col gap-[20px]">
            {/* Kartu Rincian Utama */}
            <div className="flex w-full flex-col gap-[14px] rounded-[12px] border border-[#ececec] bg-white p-[12px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[4px]">
                  <Icon src={HOME_IMAGES.chefHat} size={18} />
                  <p className="font-['Outfit'] text-[14px] leading-[normal] font-medium tracking-[-0.2px] whitespace-nowrap text-[#2233f5]">
                    {bill.category}
                  </p>
                </div>
                <p className="font-['Outfit'] text-[12px] leading-[normal] font-normal tracking-[-0.2px] whitespace-nowrap text-[#8e8e8e]">
                  {bill.time}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 font-['Outfit'] leading-[normal] font-medium tracking-[-0.2px]">
                <p className="truncate text-[18px] text-[#054131]">{bill.title}</p>
                <p className="shrink-0 text-[22px] tabular-nums text-[#054131]">{formatRupiah(bill.total)}</p>
              </div>

              <div className="relative h-0 w-full">
                <div className="absolute inset-[-2px_0_0_0]">
                  <img alt="" className="block size-full max-w-none" src={HOME_IMAGES.dashedLine} />
                </div>
              </div>

              {/* Daftar Menu / Item Pesanan */}
              {bill.items && bill.items.length > 0 && (
                <div className="flex flex-col gap-[8px]">
                  <p className="font-['Outfit'] text-[12px] text-[#8e8e8e]">Daftar Item Pesanan</p>
                  {bill.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-[8px] text-[14px]">
                      <div className="flex min-w-0 items-center gap-[6px]">
                        <span className="shrink-0 rounded-[4px] bg-[#f2f3e6] px-[6px] py-px font-['Outfit'] text-[12px] font-medium text-[#054131]">
                          {item.qty}x
                        </span>
                        <span className="truncate font-['Outfit'] text-[#054131]">{item.name}</span>
                      </div>
                      <span className="shrink-0 font-['Outfit'] tabular-nums text-[#054131]">
                        {formatRupiah(item.price)}
                      </span>
                    </div>
                  ))}
                  {(bill.taxAmount > 0 || bill.serviceAmount > 0) && (
                    <div className="mt-[2px] flex flex-col gap-[4px] border-t border-[#ececec] pt-[6px] text-[12px] text-[#8e8e8e]">
                      {bill.taxAmount > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Pajak (PPN)</span>
                          <span className="tabular-nums">{formatRupiah(bill.taxAmount)}</span>
                        </div>
                      )}
                      {bill.serviceAmount > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Service Charge</span>
                          <span className="tabular-nums">{formatRupiah(bill.serviceAmount)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Kode Join Patungan */}
            <JoinCodeCard
              joinCode={bill.joinCode}
              phase={effectivePhase}
              title={bill.title}
              onCopyCode={copyJoinCode}
              onShareLink={shareJoinLink}
            />

            {/* Status Pembayaran Peserta (Konfirmasi langsung oleh yang menalangi tanpa menampilkan data rekening) */}
            <div className="flex flex-col gap-[12px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <h2 className="font-['Outfit'] text-[16px] font-medium text-[#054131]">
                    Status Peserta
                  </h2>
                  <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[#f2f3e6] px-[5px] text-center font-['Outfit'] text-[11px] font-medium tabular-nums text-[#a6bb18]">
                    {paidCount}/{totalCount}
                  </span>
                </div>
                <span className="font-['Outfit'] text-[12px] text-[#a6bb18]">
                  {paidCount === totalCount ? 'Semua sudah lunas' : `${totalCount - paidCount} belum lunas`}
                </span>
              </div>

              {bill.participants.map((p) => {
                const key = `${bill.id}-${p.name}`
                const share = p.totalOwed || Math.round(bill.total / Math.max(1, bill.participants.length))
                return (
                  <div
                    key={p.name}
                    className="flex w-full items-center justify-between gap-[10px] rounded-[10px] border border-[#ececec] bg-white p-[12px]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-[10px]">
                      <button
                        type="button"
                        onClick={() => onTogglePaid(bill.id, p.name)}
                        title={p.paid ? 'Tandai belum lunas' : 'Konfirmasi sudah lunas'}
                        className="relative shrink-0 rounded-full transition hover:opacity-80"
                      >
                        <Icon src={p.avatarUrl} size={32} round />
                      </button>
                      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                        <div className="flex items-center gap-[6px]">
                          <p
                            className={`truncate font-['Outfit'] text-[14px] font-medium ${
                              p.paid ? 'text-[#2acb70]' : 'text-[#054131]'
                            }`}
                          >
                            {p.name}
                          </p>
                          {p.paid && (
                            <span className="relative size-[18px] shrink-0 overflow-clip">
                              <span className="absolute inset-[8.33%]">
                                <Img src={HOME_IMAGES.verified} alt="Lunas" skeleton="rounded-full" />
                              </span>
                            </span>
                          )}
                          {p.isGuest && !savedGuests[p.name] && onSaveGuestToCircle && (
                            <button
                              type="button"
                              onClick={() => {
                                setSavedGuests((prev) => ({ ...prev, [p.name]: true }))
                                onSaveGuestToCircle(p.name)
                              }}
                              className="shrink-0 rounded-[4px] bg-[#f2f3e6] px-[5px] py-[1px] font-['Outfit'] text-[10px] font-medium text-[#a6bb18] transition hover:bg-[#e8ead2] active:scale-[0.95]"
                            >
                              + Circle
                            </button>
                          )}
                        </div>
                        <p className="font-['Outfit'] text-[13px] tabular-nums text-[#8e8e8e]">
                          {formatRupiah(share)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-[6px]">
                      {p.paid ? (
                        <button
                          type="button"
                          onClick={() => onTogglePaid(bill.id, p.name)}
                          className="rounded-[8px] bg-[#2acb70]/12 px-[10px] py-[6px] font-['Outfit'] text-[12px] font-medium text-[#2acb70] transition hover:bg-[#2acb70]/20"
                        >
                          Sudah Lunas
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            aria-label={`Ingatkan ${p.name}`}
                            onClick={() => onRemind(bill.id, p.name)}
                            className={`flex items-center gap-[4px] rounded-[8px] px-[8px] py-[6px] transition ${
                              reminded[key] ? 'bg-[#a6bb18]/25' : 'bg-[#f2f3e6] hover:bg-[#e8ead2]'
                            }`}
                          >
                            <Icon src={HOME_IMAGES.bellSmall} size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onTogglePaid(bill.id, p.name)}
                            className="rounded-[8px] bg-[#a6bb18] px-[10px] py-[6px] font-['Outfit'] text-[12px] font-medium whitespace-nowrap text-white transition hover:bg-[#97ab12] active:scale-[0.98]"
                          >
                            Konfirmasi
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
