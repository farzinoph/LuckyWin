import { useCallback, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { fetchRaffle, buyTickets } from '../lib/raffles'
import { usePageTransition } from '../components/PageTransition'
import { useAuth } from '../context/AuthContext'

const toFa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
})

const btnClass =
  'mt-6 block w-full py-3 rounded-xl bg-white text-brand-700 font-extrabold shadow-xl shadow-black/20 transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100'

function Slots({ total, filled, justBoughtNumbers = [] }) {
  const shown = Math.min(total, 30)
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {Array.from({ length: shown }).map((_, i) => {
        const num = i + 1
        const isMine = justBoughtNumbers.includes(num)
        const isFilled = num <= filled
        return (
          <motion.div
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 20,
              delay: 0.3 + i * 0.02,
            }}
            className={`w-9 h-9 rounded-full grid place-items-center text-sm font-bold transition-colors duration-300 ${
              isMine
                ? 'bg-emerald-400 text-emerald-950 ring-2 ring-emerald-200'
                : isFilled
                  ? 'bg-white text-brand-700'
                  : 'border-2 border-dashed border-white/40 text-white/40'
            }`}
          >
            {isFilled ? '✓' : toFa(num)}
          </motion.div>
        )
      })}
    </div>
  )
}

function PurchaseForm({ raffle, onSuccess }) {
  const { user, authLoading } = useAuth()
  const remaining = raffle.capacity - raffle.joined
  const [quantity, setQuantity] = useState(1)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const total = quantity * raffle.ticket_price

  if (authLoading) {
    return <p className="mt-5 text-center text-sm text-ice">در حال بررسی وضعیت حساب...</p>
  }

  if (!user) {
    return (
      <div className="mt-5 rounded-2xl border border-white/15 bg-white/5 p-5 text-center">
        <p className="font-bold">برای خرید شانس مانس، اول وارد حسابت شو</p>
        <p className="mt-2 text-sm text-ice/80">حساب نداری؟ از صفحهٔ ورود می‌تونی ثبت‌نام کنی.</p>
        <Link to="/login" state={{ from: { pathname: `/raffle/${raffle.id}` } }} className={btnClass}>
          ورود یا ثبت‌نام
        </Link>
      </div>
    )
  }

  const dec = () => setQuantity((q) => Math.max(1, q - 1))
  const inc = () => setQuantity((q) => Math.min(remaining, q + 1))

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) {
      setError('نام و شماره تماس رو کامل وارد کن.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const rows = await buyTickets({
        raffleId: raffle.id,
        quantity,
        buyerName: name.trim(),
        buyerPhone: phone.trim(),
      })
      onSuccess(rows.map((r) => r.ticket_number))
    } catch (err) {
      setError('ثبت بلیط با خطا مواجه شد، دوباره امتحان کن.')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="text-right mt-2 space-y-3">
      <div>
        <label className="block text-xs text-ice mb-1">نام و نام‌خانوادگی</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-white placeholder:text-white/40 outline-none focus:border-white/50"
          placeholder="مثلاً علی رضایی"
        />
      </div>

      <div>
        <label className="block text-xs text-ice mb-1">شماره تماس</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          dir="ltr"
          className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-white placeholder:text-white/40 outline-none focus:border-white/50 text-left"
          placeholder="09xxxxxxxxx"
        />
      </div>

      <div>
        <label className="block text-xs text-ice mb-1">تعداد بلیط</label>
        <div className="flex items-center justify-center gap-4 bg-white/10 border border-white/20 rounded-xl py-2">
          <button
            type="button"
            onClick={dec}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-xl font-bold"
          >
            −
          </button>
          <span className="text-xl font-extrabold w-10 text-center">
            {toFa(quantity)}
          </span>
          <button
            type="button"
            onClick={inc}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-xl font-bold"
          >
            +
          </button>
        </div>
        <p className="text-center text-xs text-ice/70 mt-1">
          حداکثر {toFa(remaining)} بلیط باقی مونده
        </p>
      </div>

      {error && <p className="text-red-300 text-sm text-center">{error}</p>}

      <button type="submit" disabled={submitting} className={btnClass}>
        {submitting
          ? 'در حال ثبت...'
          : `ثبت‌نام و خرید (${total.toLocaleString('fa-IR')} تومان)`}
      </button>
    </form>
  )
}

function StatusPanel({ raffle, boughtNumbers, onBuySuccess }) {
  if (raffle.computedStatus === 'open') {
    return (
      <>
        <Slots
          total={raffle.capacity}
          filled={raffle.joined}
          justBoughtNumbers={boughtNumbers}
        />
        <p className="text-ice text-sm mt-4">
          {toFa(raffle.joined)} از {toFa(raffle.capacity)} بلیط فروخته شده
        </p>

        {boughtNumbers.length > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-400/15 border border-emerald-400/30">
            <p className="text-emerald-300 font-bold text-sm">بلیطت ثبت شد 🎉</p>
            <p className="text-ice text-xs mt-1">
              شماره{boughtNumbers.length > 1 ? '‌های' : '‌ی'} بلیط تو:{' '}
              <span className="font-bold text-white">
                {boughtNumbers.map(toFa).join('، ')}
              </span>
            </p>
            <p className="text-ice/60 text-[11px] mt-1">
              این شماره‌ها رو نگه‌دار، موقع قرعه‌کشی لایو همین‌ها قرعه‌کشی می‌شن.
            </p>
          </div>
        )}

        <div className={boughtNumbers.length > 0 ? 'mt-5 pt-5 border-t border-white/10' : ''}>
          {boughtNumbers.length > 0 && (
            <p className="text-ice text-xs mb-2">می‌خوای بلیط بیشتری بخری؟</p>
          )}
          <PurchaseForm raffle={raffle} onSuccess={onBuySuccess} />
        </div>
      </>
    )
  }

  if (raffle.computedStatus === 'full') {
    return (
      <>
        <Slots total={raffle.capacity} filled={raffle.capacity} />
        <p className="font-extrabold text-xl mt-5">ظرفیت تکمیل شد 🎉</p>
        <p className="text-ice text-sm mt-2">قرعه‌کشی زنده: {raffle.live_at}</p>
        <p className="text-ice/70 text-xs mt-3">
          لینک لایو همون موقع همین‌جا فعال می‌شه.
        </p>
      </>
    )
  }

  if (raffle.computedStatus === 'live') {
    return (
      <>
        <div className="flex items-center justify-center gap-2 font-extrabold text-xl">
          <span className="relative flex w-3 h-3">
            <span className="absolute inline-flex w-full h-full rounded-full bg-red-400 opacity-75 animate-ping" />
            <span className="relative inline-flex w-3 h-3 rounded-full bg-red-500" />
          </span>
          قرعه‌کشی همین الان لایوه
        </div>
        <a
          href={raffle.live_url}
          target="_blank"
          rel="noreferrer"
          className={btnClass}
        >
          تماشای لایو
        </a>
      </>
    )
  }

  return (
    <>
      <p className="text-ice text-sm">برنده‌ی این دوره</p>
      <p className="text-3xl font-extrabold mt-2">
        🏆 {raffle.winner_ticket_id ? 'اعلام شد' : 'به‌زودی'}
      </p>
      <p className="text-ice/70 text-xs mt-4">دوره‌ی بعدی به‌زودی اعلام می‌شه.</p>
    </>
  )
}

export default function Raffle() {
  const { id } = useParams()
  const [raffleResult, setRaffleResult] = useState({ id: null, raffle: null, error: null })
  const [purchaseResult, setPurchaseResult] = useState({ id: null, numbers: [] })
  const raffle = raffleResult.id === id ? raffleResult.raffle : null
  const error = raffleResult.id === id ? raffleResult.error : null
  const boughtNumbers = purchaseResult.id === id ? purchaseResult.numbers : []
  const go = usePageTransition()

  const load = useCallback(async () => {
    try {
      const data = await fetchRaffle(id)
      setRaffleResult({ id, raffle: data, error: null })
    } catch (err) {
      setRaffleResult({ id, raffle: null, error: err.message })
    }
  }, [id])

  useEffect(() => {
    let active = true
    fetchRaffle(id)
      .then((data) => {
        if (active) setRaffleResult({ id, raffle: data, error: null })
      })
      .catch((err) => {
        if (active) setRaffleResult({ id, raffle: null, error: err.message })
      })
    return () => { active = false }
  }, [id])

  const handleBuySuccess = (numbers) => {
    setPurchaseResult((previous) => ({
      id,
      numbers: [...(previous.id === id ? previous.numbers : []), ...numbers],
    }))
    load()
  }

  if (error) {
    return (
      <section className="relative z-10 max-w-lg mx-auto px-4 pt-40 text-center">
        <p className="text-2xl font-extrabold">این قرعه‌کشی پیدا نشد 🤔</p>
        <button
          onClick={(e) => go('/raffles', e)}
          className="mt-6 px-6 py-3 rounded-xl bg-white text-brand-700 font-extrabold"
        >
          مشاهده‌ی همه‌ی قرعه‌کشی‌ها
        </button>
      </section>
    )
  }

  if (!raffle) {
    return (
      <section className="relative z-10 max-w-lg mx-auto px-4 pt-40 text-center text-ice">
        در حال بارگذاری...
      </section>
    )
  }

  return (
    <section className="raffle-detail-page relative z-10 max-w-5xl mx-auto px-4 pt-28 pb-24">
      <Link
        to="/raffles"
        onClick={(e) => {
          e.preventDefault()
          go('/raffles', e)
        }}
        className="inline-block text-ice text-sm mb-6 hover:text-white transition-colors"
      >
        ← همه‌ی قرعه‌کشی‌ها
      </Link>

      <div className="grid md:grid-cols-2 gap-10 items-start">
        <motion.div
          {...fade(0)}
          className="raffle-artwork aspect-square rounded-3xl bg-white/10 border border-white/20 grid place-items-center relative"
        >
          <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white text-brand-700 text-xs font-bold">
            جایزه‌ی اصلی
          </span>
          <motion.span
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="text-[9rem] md:text-[11rem] leading-none"
          >
            {raffle.emoji}
          </motion.span>
        </motion.div>

        <div className="text-center md:text-right">
          <motion.p {...fade(0.1)} className="text-ice font-bold text-sm">
            قرعه‌کشی فعال
          </motion.p>
          <motion.h1 {...fade(0.15)} className="text-4xl font-extrabold mt-2">
            {raffle.title}
          </motion.h1>
          <motion.p {...fade(0.2)} className="text-ice leading-8 mt-3">
            {raffle.description}
          </motion.p>

          <motion.div
            {...fade(0.25)}
            className="purchase-panel mt-8 p-6 rounded-3xl bg-white/10 border border-white/20 text-center"
          >
            <StatusPanel
              raffle={raffle}
              boughtNumbers={boughtNumbers}
              onBuySuccess={handleBuySuccess}
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
