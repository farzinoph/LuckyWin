import { useEffect } from 'react'
import { motion } from 'framer-motion'
import RaffleWheel from '../components/RaffleWheel'
import StatChip from '../components/StatChip'
import FloatingPrizes from '../components/FloatingPrizes'
import RulesSection from '../components/RulesSection'
import { usePageTransition } from '../components/PageTransition'
import { useActiveSection } from '../context/ActiveSectionContext'

const stats = [
  { label: 'بلیط‌ها', value: '۲۵۳,۴۸۲' },
  { label: 'قرعه‌کشی بعدی', value: '۲ روز دیگر' },
  { label: 'ارزش جایزه', value: '۱۵۰ میلیون' },
]

const aboutValues = [
  { number: '۰۱', title: 'قوانین روشن', text: 'شرایط هر دوره پیش از شرکت در دسترس است.' },
  { number: '۰۲', title: 'فرایند شفاف', text: 'جزئیات هر قرعه‌کشی و وضعیت بلیت‌ها مشخص است.' },
  { number: '۰۳', title: 'پیگیری برنده', text: 'پس از اعلام نتیجه، برای هماهنگی با برنده تماس می‌گیریم.' },
]

const faqs = [
  {
    q: 'قرعه‌کشی چطور برگزار می‌شه؟',
    a: 'برای هر بلیط یک برگه‌ی کاغذی با شماره‌ی مشخص چاپ می‌شه. همه‌ی برگه‌ها داخل یک ظرف ریخته می‌شن و توی لایو یک نفر به‌صورت تصادفی انتخاب می‌شه.',
  },
  {
    q: 'از کجا مطمئن باشم قرعه‌کشی واقعیه؟',
    a: 'کل فرآیند به‌صورت زنده پخش می‌شه و لیست شماره‌بلیط‌ها هم از قبل توی سایت عمومیه، پس هر کسی می‌تونه راستی‌آزمایی کنه.',
  },
  {
    q: 'اگه برنده شدم چیکار کنم؟',
    a: 'بعد از اعلام نتیجه با شماره‌ای که موقع ثبت‌نام دادی باهات تماس گرفته می‌شه تا جایزه ارسال بشه.',
  },
]

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
})

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5, delay },
})

const sectionIds = ['home', 'rules', 'about', 'faq', 'contact']

function useSectionObserver() {
  const [, setActive] = useActiveSection()

  useEffect(() => {
    const els = sectionIds.map((id) => document.getElementById(id)).filter(Boolean)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { threshold: [0.55] },
    )

    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [setActive])
}

export default function Home() {
  const go = usePageTransition()
  useSectionObserver()

  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    const targetId = sectionIds.includes(hash) ? hash : 'home'
    const el = document.getElementById(targetId)
    el?.scrollIntoView({ behavior: 'auto', block: 'start' })
  }, [])

  return (
    <div className="h-svh overflow-y-auto snap-y snap-mandatory">
      <section
        id="home"
        className="relative snap-start min-h-svh max-w-3xl mx-auto px-4 pt-24 pb-5 flex flex-col items-center justify-between text-center"
      >
        <FloatingPrizes />

        <div className="relative z-10">
          <motion.p {...fadeUp(0)} className="text-ice font-bold text-sm">
            قرعه‌کشی زنده
          </motion.p>

          <motion.h1
            {...fadeUp(0.1)}
            className="font-extrabold leading-snug mt-2 text-[clamp(1.6rem,5.2svh,3rem)]"
          >
            یک جایزه، یک برنده.
            <br />
            شاید این بار تو!
          </motion.h1>

          <motion.p
            {...fadeUp(0.2)}
            className="text-ice leading-7 mt-2 max-w-md mx-auto text-sm md:text-base"
          >
            ثبت‌نام کن، بلیط بگیر و لحظه‌ی قرعه‌کشی رو زنده ببین.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="relative z-10 py-3"
        >
          <RaffleWheel />
        </motion.div>

        <div className="relative z-10 flex flex-col items-center gap-4">
          <motion.div {...fadeUp(0.5)}>
            <button
              onClick={(e) => go('/raffles', e)}
              className="px-8 py-3 rounded-xl bg-white text-brand-700 font-extrabold shadow-xl shadow-black/20 transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              همین الان شرکت کن
            </button>
          </motion.div>

          <motion.div
            {...fadeUp(0.6)}
            className="flex flex-wrap justify-center gap-2"
          >
            {stats.map((s) => (
              <StatChip key={s.label} {...s} />
            ))}
          </motion.div>
        </div>

      </section>

      <RulesSection />

      <section
        id="about"
        className="snap-start min-h-svh flex flex-col justify-center max-w-6xl mx-auto px-4 py-20 md:py-24"
      >
        <motion.div {...fadeIn(0)} className="mb-8 text-center md:mb-12">
          <p className="text-sm font-bold text-ice">داستان شانس‌بازی</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">درباره‌ی ما</h2>
          <span className="mx-auto mt-4 block h-1 w-16 rounded-full bg-white" />
        </motion.div>

        <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
          <motion.article
            {...fadeIn(0.08)}
            className="relative overflow-hidden rounded-3xl border border-white/20 bg-linear-to-br from-white/15 via-white/10 to-white/5 p-6 shadow-xl shadow-black/10 sm:p-8 md:p-10"
          >
            <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-brand-400/10" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-ice">
                ساده، شفاف، هیجان‌انگیز
              </span>
              <h3 className="mt-5 max-w-xl text-2xl font-extrabold leading-relaxed sm:text-3xl">
                هر بلیت، یک فرصت برای برنده‌شدن.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-ice sm:text-base">
                شانس‌بازی جایی برای شرکت در قرعه‌کشی جایزه‌های واقعی است. تلاش می‌کنیم
                مسیر شرکت‌کردن روشن و ساده باشد؛ از ثبت بلیت تا اعلام نتیجه، همه‌چیز
                را واضح توضیح می‌دهیم تا با خیال راحت تصمیم بگیری.
              </p>
              <button
                onClick={(e) => go('/raffles', e)}
                className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-brand-700 shadow-lg shadow-black/10 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                دیدن قرعه‌کشی‌ها <span aria-hidden="true">←</span>
              </button>
            </div>
          </motion.article>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {aboutValues.map((item, index) => (
              <motion.div
                key={item.number}
                {...fadeIn(0.12 + index * 0.07)}
                className="flex gap-4 rounded-2xl border border-white/15 bg-white/8 p-4 transition-colors duration-200 hover:border-white/30 hover:bg-white/12 sm:flex-col sm:p-5 lg:flex-row lg:items-center"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-sm font-extrabold text-brand-700 shadow-md shadow-black/10">
                  {item.number}
                </span>
                <div>
                  <h3 className="font-extrabold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-ice/90">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="faq"
        className="snap-start min-h-svh flex flex-col justify-center max-w-3xl mx-auto px-4 py-16"
      >
        <motion.h2 {...fadeIn(0)} className="text-3xl font-extrabold mb-8 text-center">
          سوالات متداول
        </motion.h2>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <motion.div
              key={i}
              {...fadeIn(0.05 * i)}
              className="bg-white/10 border border-white/20 rounded-2xl p-5"
            >
              <p className="font-bold mb-2">{f.q}</p>
              <p className="text-ice text-sm leading-7">{f.a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section
        id="contact"
        className="snap-start min-h-svh flex flex-col justify-center max-w-5xl mx-auto px-4 py-20 md:py-24"
      >
        <motion.div {...fadeIn(0)} className="mb-8 text-center md:mb-10">
          <p className="text-sm font-bold text-ice">پشت این صفحه، یک آدم واقعی هست</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">حرفت را مستقیم بگو</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-ice md:text-base">
            برای سؤال، پیشنهاد یا پیگیری، از راهی که برات راحت‌تره پیام بده.
          </p>
        </motion.div>

        <motion.div
          {...fadeIn(0.1)}
          className="relative overflow-hidden rounded-[2rem] border border-white/20 bg-linear-to-br from-brand-600/35 via-navy-950/90 to-navy-950 p-5 shadow-2xl shadow-black/20 sm:p-8 md:p-10"
        >
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border-[32px] border-white/5" />
          <div className="relative grid gap-3 md:grid-cols-2 md:gap-5">
            <a
              href="mailto:farzinghasemi003@gmail.com"
              className="group flex min-h-28 items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 text-right transition-all duration-200 hover:-translate-y-1 hover:border-white/40 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:p-5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-brand-700 shadow-lg shadow-black/10 transition-transform duration-200 group-hover:scale-105">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-ice">ایمیل بزن</span>
                <span dir="ltr" className="mt-1 block break-all text-sm font-extrabold text-white sm:text-base">
                  farzinghasemi003@gmail.com
                </span>
              </span>
              <span aria-hidden="true" className="mr-auto text-xl text-white/50 transition-transform group-hover:-translate-x-1">←</span>
            </a>

            <a
              href="https://t.me/Fru_Pv"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-28 items-center gap-4 rounded-2xl border border-sky-200/30 bg-sky-300/10 p-4 text-right transition-all duration-200 hover:-translate-y-1 hover:border-sky-100/60 hover:bg-sky-300/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:p-5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sky-300 text-sky-950 shadow-lg shadow-black/10 transition-transform duration-200 group-hover:scale-105">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                  <path d="M21.7 4.3a1.5 1.5 0 0 0-1.6-.3L3.2 10.5c-1.1.4-1.1 2 .1 2.4l4.3 1.4 1.6 5.1c.3 1 1.6 1.2 2.1.3l2.4-3.3 4.2 3.1c.8.6 2 .1 2.2-.9l2.3-12.8a1.5 1.5 0 0 0-.7-1.5ZM9 13.8l8.4-5.2-6.6 6.8-.4 2.1L9 13.8Z" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-sky-100">پیام در تلگرام</span>
                <span dir="ltr" className="mt-1 block text-base font-extrabold text-white sm:text-lg">
                  @Fru_Pv
                </span>
              </span>
              <span aria-hidden="true" className="mr-auto text-xl text-white/50 transition-transform group-hover:-translate-x-1">←</span>
            </a>
          </div>
          <p className="relative mt-5 text-center text-xs leading-6 text-ice/80">
            هر پیام را با دقت می‌خوانیم و برای پاسخ‌گویی پیگیری می‌کنیم.
          </p>
        </motion.div>
      </section>
    </div>
  )
}
