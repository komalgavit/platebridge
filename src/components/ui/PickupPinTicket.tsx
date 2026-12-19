interface PickupPinTicketProps {
  pin: string
  subtitle?: string
}

export function PickupPinTicket({
  pin,
  subtitle = 'Share with shelter driver at handoff',
}: PickupPinTicketProps) {
  const digits = pin.split('')

  return (
    <div className="rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase">
            Pickup Verification PIN
          </p>
          <p className="mt-0.5 text-xs text-emerald-700">{subtitle}</p>
        </div>

        <div
          className="flex items-center gap-1.5"
          aria-label={`4-digit pickup PIN ${pin}`}
        >
          {digits.map((digit, index) => (
            <span
              key={`${index}-${digit}`}
              className="flex h-9 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-white font-mono text-lg font-bold text-emerald-800 shadow-2xs"
            >
              {digit}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
