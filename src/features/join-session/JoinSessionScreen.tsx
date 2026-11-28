import { useMemo, useState } from 'react'
import { Icon, Img, PrimaryButton } from '@/components/ui'
import { ScanRoundButton } from '@/features/split-bill'
import {
  CIRCLE_AVATARS,
  HOME_IMAGES,
  SCAN_ICONS,
  formatRupiah,
  recalculateBillShares,
  type CircleName,
} from '@/services/bill.service'
import type { Bill } from '@/types'
import { JoinCodeCard } from './JoinCodeCard'

export function JoinSessionScreen({
  bill,
  currentUserName,
  circle,
  onBack,
  onUpdateBill,
  onLockToPayment,
  onAddHostToCircle,
  notify,
}: {
  bill: Bill
  currentUserName: string
  circle: CircleName[]
  onBack: () => void
  onUpdateBill: (updated: Bill) => void
  onLockToPayment: (locked: Bill) => void
  onAddHostToCircle?: (hostName: string) => void
  notify: (msg: string) => void
}) {
  const [guestName, setGuestName] = useState(currentUserName.trim() || 'Kamu')
  const [savedHost, setSavedHost] = useState(false)

  const displayName = guestName.trim() || 'Kamu'
  const items = bill.items ?? []
  const hostName = bill.hostName || 'Host'
  const hostAlreadyInCircle = circle.some((c) => c.toLowerCase() === hostName.toLowerCase()) || savedHost

  const myClaimedItems = useMemo(
    () => items.filter((it) => it.assignedParticipantIds.includes(displayName)),
    [items, displayName],
  )

  const myEstimate = useMemo(() => {
    let base = 0
    let allClaimedSubtotal = 0
    items.forEach((it) => {
      if (it.assignedParticipantIds.length === 0) return
      allClaimedSubtotal += it.price
      if (it.assignedParticipantIds.includes(displayName)) {
        base += it.price / it.assignedParticipantIds.length
      }
    })
    const extra = bill.taxAmount + bill.serviceAmount - bill.discountAmount
    const proportionalExtra = allClaimedSubtotal > 0 ? extra * (base / allClaimedSubtotal) : 0
    return Math.max(0, Math.round(base + proportionalExtra))
  }, [items, displayName, bill.taxAmount, bill.serviceAmount, bill.discountAmount])

  const toggleClaimItem = (itemId: string) => {
    const nextItems = items.map((it) => {
      if (it.id !== itemId) return it
      const hasMe = it.assignedParticipantIds.includes(displayName)
      return {
        ...it,
        assignedParticipantIds: hasMe
          ? it.assignedParticipantIds.filter((id) => id !== displayName)
          : [...it.assignedParticipantIds, displayName],
      }
    })

    const hasMeInParticipants = bill.participants.some((p) => p.name === displayName)
    const nextParticipants = hasMeInParticipants
      ? bill.participants
      : [
          ...bill.participants,
          {
            id: `${bill.id}-p-${Date.now()}`,
            billId: bill.id,
            userId: `u-${displayName.toLowerCase()}`,
            name: displayName,
            avatarUrl: HOME_IMAGES.profile,
            totalOwed: 0,
            paymentStatus: 'unpaid' as const,
            paid: false,
            isGuest: true,
          },
        ]

    const updated = recalculateBillShares({
      ...bill,
      items: nextItems,
      participants: nextParticipants,
    })
    onUpdateBill(updated)
  }

  const copyCode = () => {
    navigator.clipboard?.writeText(bill.joinCode).catch(() => undefined)
    notify(`Kode ${bill.joinCode} berhasil disalin`)
  }

  const shareLink = () => {
    const shareUrl = `${window.location.origin}/?join=${bill.joinCode}`
    if (navigator.share) {
      navigator
        .share({
          title: `Patungan ${bill.title} di Kloop`,
          text: `Gabung patungan "${bill.title}" pakai kode ${bill.joinCode}`,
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

  const handleLockSession = () => {
    const lockedBill: Bill = recalculateBillShares({
      ...bill,
      sessionPhase: 'locked',
      allowSelfClaim: false,
      time: bill.time.replace(' • Sesi Terbuka', ''),
    })
    onLockToPayment(lockedBill)
  }

  const getAvatarForName = (name: string) => {
    if (name in CIRCLE_AVATARS) return CIRCLE_AVATARS[name as CircleName]
    const matched = bill.participants.find((p) => p.name === name)
    return matched?.avatarUrl ?? HOME_IMAGES.profile
  }

  return (
    <div className="min-h-dvh w-full bg-white text-[#054131]">
      <div className="mx-auto flex w-full max-w-[430px] flex-col gap-[18px] px-[16px] pt-[24px] pb-[48px]">
        {/* Header */}
        <header className="flex items-center justify-between gap-[10px]">
          <ScanRoundButton label="Kembali ke beranda" icon={SCAN_ICONS.back} onClick={onBack} />
          <div className="flex min-w-0 flex-1 items-center justify-center gap-[6px]">
            <h1 className="truncate font-['Outfit'] text-[18px] leading-[normal] font-medium tracking-[-0.2px] text-[#054131]">
              Sesi Patungan
            </h1>
            <span className="flex size-[18px] shrink-0 items-center justify-center rounded-[4px] bg-[#f2f3e6] text-center font-['Outfit'] text-[12px] font-medium tabular-nums text-[#a6bb18]">
              {items.length}
            </span>
          </div>
          <span className="size-[40px] shrink-0" aria-hidden />
        </header>

        {/* Join Code Card */}
        <JoinCodeCard
          joinCode={bill.joinCode}
          phase={bill.sessionPhase}
          title={bill.title}
          compact
          onCopyCode={copyCode}
          onShareLink={shareLink}
        />

        {/* Room Info & Host */}
        <div className="flex flex-col gap-[12px] rounded-[12px] border border-[#ececec] bg-white p-[12px]">
          <div className="flex items-center justify-between gap-[8px]">
            <div className="flex min-w-0 items-center gap-[5px]">
              <Icon src={HOME_IMAGES.chefHat} size={18} />
              <span className="truncate font-['Outfit'] text-[13px] font-medium text-[#2233f5]">
                {bill.category}
              </span>
            </div>
            <span className="shrink-0 font-['Outfit'] text-[12px] text-[#8e8e8e]">Host: {hostName}</span>
          </div>

          <div className="flex items-center justify-between gap-[8px]">
            <p className="truncate font-['Outfit'] text-[18px] font-medium tracking-[-0.2px] text-[#054131]">
              {bill.title}
            </p>
            <p className="shrink-0 font-['Outfit'] text-[18px] font-semibold tabular-nums text-[#054131]">
              {formatRupiah(bill.totalAmount)}
            </p>
          </div>

          {/* Nama Peserta (Guest / User) */}
          <div className="flex items-center justify-between gap-[10px] border-t border-[#ececec] pt-[10px]">
            <div className="flex min-w-0 flex-1 items-center gap-[8px]">
              <Icon src={HOME_IMAGES.profile} size={24} round />
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                aria-label="Namamu di sesi ini"
                placeholder="Namamu"
                className="min-w-0 flex-1 rounded-[8px] border border-[#ececec] bg-[#fefef8] px-[10px] py-[6px] font-['Outfit'] text-[13px] font-medium text-[#054131] outline-none focus:border-[#a6bb18]"
              />
            </div>
            {!hostAlreadyInCircle && (
              <button
                type="button"
                onClick={() => {
                  setSavedHost(true)
                  onAddHostToCircle?.(hostName)
                  notify(`${hostName} disimpan ke Circle Kamu`)
                }}
                className="shrink-0 rounded-[8px] bg-[#f2f3e6] px-[10px] py-[7px] font-['Outfit'] text-[12px] font-medium text-[#a6bb18] transition hover:bg-[#e8ead2] active:scale-[0.97]"
              >
                + Circle
              </button>
            )}
          </div>
        </div>

        {/* Self-Claim Menu List */}
        <section className="flex flex-col gap-[10px]">
          <div className="flex items-center justify-between gap-[8px]">
            <div className="flex items-center gap-[6px]">
              <h2 className="font-['Outfit'] text-[15px] font-medium text-[#054131]">
                Tap Menu Pesananmu
              </h2>
              <span className="flex size-[18px] items-center justify-center rounded-[4px] bg-[#f2f3e6] text-center font-['Outfit'] text-[12px] font-medium tabular-nums text-[#a6bb18]">
                {myClaimedItems.length}
              </span>
            </div>
            <span className="font-['Outfit'] text-[12px] text-[#8e8e8e]">Bisa patungan 1 menu</span>
          </div>

          <div className="flex flex-col gap-[8px]">
            {items.map((item) => {
              const claimedByMe = item.assignedParticipantIds.includes(displayName)
              const claimantCount = item.assignedParticipantIds.length
              const perPersonPrice = claimantCount > 0 ? Math.round(item.price / claimantCount) : item.price

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={claimedByMe}
                  onClick={() => toggleClaimItem(item.id)}
                  className={`flex w-full items-center justify-between gap-[10px] rounded-[12px] border p-[12px] text-left transition active:scale-[0.98] ${
                    claimedByMe
                      ? 'border-[#a6bb18] bg-[#f2f3e6]'
                      : 'border-[#ececec] bg-white hover:border-[#a6bb18]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                    <p className="truncate font-['Outfit'] text-[14px] font-medium text-[#054131]">
                      <span className="font-semibold text-[#a6bb18] tabular-nums">{item.qty}x</span> {item.name}
                    </p>

                    <div className="flex items-center gap-[8px]">
                      {claimantCount > 0 ? (
                        <div className="flex items-center">
                          {item.assignedParticipantIds.slice(0, 5).map((name, i, arr) => (
                            <span
                              key={`${item.id}-${name}`}
                              className={`relative block size-[18px] shrink-0 ${i < arr.length - 1 ? 'mr-[-7px]' : ''}`}
                            >
                              <Img
                                src={getAvatarForName(name)}
                                alt={name}
                                skeleton="rounded-full ring-1 ring-white"
                                className="size-full rounded-full object-cover ring-1 ring-white"
                              />
                            </span>
                          ))}
                          {claimantCount > 5 && (
                            <span className="ml-[5px] flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-white px-[4px] font-['Outfit'] text-[10px] font-medium tabular-nums text-[#a6bb18]">
                              +{claimantCount - 5}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-['Outfit'] text-[11px] text-[#8e8e8e]">Belum dipilih siapa pun</span>
                      )}
                      {claimantCount > 1 && (
                        <span className="font-['Outfit'] text-[11px] text-[#8e8e8e] tabular-nums">
                          • {formatRupiah(perPersonPrice)}/org
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-[4px]">
                    <span className="font-['Outfit'] text-[13px] font-semibold tabular-nums text-[#054131]">
                      {formatRupiah(item.price)}
                    </span>
                    <span
                      className={`rounded-[6px] px-[8px] py-[2px] font-['Outfit'] text-[11px] font-medium ${
                        claimedByMe ? 'bg-[#a6bb18] text-white' : 'bg-[#f2f3e6] text-[#8e8e8e]'
                      }`}
                    >
                      {claimedByMe ? 'Dipilih' : 'Pilih'}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Live Estimate & Phase Transition */}
        <div className="flex flex-col gap-[12px] rounded-[12px] border border-[#ececec] bg-[#fefef8] p-[12px]">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-[2px]">
              <span className="font-['Outfit'] text-[12px] text-[#8e8e8e]">Estimasi Porsimu (termasuk pajak/service)</span>
              <span className="font-['Outfit'] text-[22px] font-semibold tabular-nums text-[#054131]">
                {formatRupiah(myEstimate)}
              </span>
            </div>
            <span className="flex h-[24px] min-w-[24px] items-center justify-center rounded-[6px] bg-[#f2f3e6] px-[8px] font-['Outfit'] text-[12px] font-medium tabular-nums text-[#a6bb18]">
              {myClaimedItems.length} menu
            </span>
          </div>

          <div className="flex flex-col gap-[8px]">
            <PrimaryButton
              type="button"
              onClick={() => {
                notify(`Pilihan menu ${displayName} (${formatRupiah(myEstimate)}) tersimpan`)
                onBack()
              }}
            >
              Simpan Pilihan Menu
            </PrimaryButton>
            <button
              type="button"
              onClick={handleLockSession}
              className="flex w-full items-center justify-center rounded-[12px] bg-[#f2f3e6] py-[11px] font-['Outfit'] text-[14px] font-medium text-[#a6bb18] transition hover:bg-[#e8ead2] active:scale-[0.98]"
            >
              Kunci Sesi & Masuk ke Mode Bayar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
