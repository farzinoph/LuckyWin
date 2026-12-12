import { useEffect } from 'react'
import { motion } from 'framer-motion'
import RaffleWheel from '../components/RaffleWheel'
import FloatingPrizes from '../components/FloatingPrizes'
import ScrollSequence from '../components/ScrollSequence'
import RulesSection from '../components/RulesSection'
import { usePageTransition } from '../components/PageTransition'
import { useActiveSection } from '../context/ActiveSectionContext'

const aboutValues = [
  { number: '۰۱', title: 'قوانین روشن', text: 'شرایط هر دوره پیش از شرکت در دسترس است.' },
  { number: '۰۲', title: 'فرایند شفاف', text: 'جزئیات هر قرعه‌کشی و وضعیت بلیت‌ها مشخص است.' },
  { number: '۰۳', title: 'پیگیری برنده', text: 'پس از اعلام نتیجه، برای هماهنگی با برنده تماس می‌گیریم.' },
]

const faqs = [
  {
    q: 'قرعه‌کشی چطور برگزار می‌شه؟',
    a: 'برای هر شانس مانس یک شماره‌ی مشخص ثبت می‌شه. همه‌ی شماره‌ها در قرعه‌کشی شرکت می‌کنن و برنده به‌صورت تصادفی انتخاب می‌شه.',
  },
  {
    q: 'از کجا مطمئن باشم قرعه‌کشی واقعیه؟',
    a: 'کل فرآیند به‌صورت زنده پخش می‌شه و فهرست شماره‌های شانس مانس‌ها از قبل در سایت نمایش داده می‌شه تا همه بتونن نتیجه رو بررسی کنن.',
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
    <>
    <div className="lucky-home h-svh overflow-y-auto scroll-smooth snap-y snap-mandatory">
      <section
        id="home"
        className="hero-section relative isolate snap-start min-h-svh overflow-hidden px-4 pb-8 pt-24 sm:px-8 lg:pt-28"
      >
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="hero-glow hero-glow-two" aria-hidden="true" />
        <FloatingPrizes />

        <div className="relative z-10 mx-auto grid min-h-[calc(100svh-8rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="order-2 text-center lg:order-1 lg:text-right">
            <motion.p {...fadeUp(0)} className="hero-kicker mx-auto lg:mx-0">
              <span className="hero-live-dot" />
              هیجانِ برنده شدن، همین‌جا شروع می‌شه
            </motion.p>

            <motion.h1
              {...fadeUp(0.1)}
              className="mx-auto mt-6 max-w-2xl text-4xl font-black leading-[1.3] tracking-tight sm:text-5xl lg:mx-0 lg:text-6xl"
            >
              این بار، شاید
              <span className="hero-title-highlight"> نوبت تو باشه.</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.2)}
              className="mx-auto mt-5 max-w-xl text-base leading-8 text-blue-100/80 sm:text-lg lg:mx-0"
            >
              توی قرعه‌کشی‌های شفاف شانس‌مانس شرکت کن، بلیت بگیر و لحظه‌ی انتخاب برنده رو زنده ببین.
            </motion.p>

            <motion.div {...fadeUp(0.3)} className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                onClick={(e) => go('/raffles', e)}
                className="hero-primary-button group inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl px-7 text-base font-extrabold text-[#142b62] transition duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                دیدن قرعه‌کشی‌ها
                <span aria-hidden="true" className="text-xl transition-transform group-hover:-translate-x-1">←</span>
              </button>
              <a href="#rules" onClick={(e) => { e.preventDefault(); document.getElementById('rules')?.scrollIntoView({ behavior: 'smooth' }) }} className="hero-secondary-button inline-flex min-h-14 items-center justify-center rounded-2xl px-6 text-sm font-bold text-white transition-colors hover:bg-white/10">
                چطور کار می‌کنه؟
              </a>
            </motion.div>

            <motion.div {...fadeUp(0.4)} className="mt-10 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm text-blue-100/70 lg:justify-start">
              <span className="inline-flex items-center gap-2"><span className="hero-check">✓</span> قوانین روشن</span>
              <span className="inline-flex items-center gap-2"><span className="hero-check">✓</span> اعلام نتیجه در لایو</span>
              <span className="inline-flex items-center gap-2"><span className="hero-check">✓</span> پیگیری برنده</span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="relative order-1 mx-auto w-full max-w-[32rem] lg:order-2"
          >
            <div className="hero-wheel-orbit" aria-hidden="true" />
            <div className="hero-wheel-card relative z-10 rounded-[2rem] p-5 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold tracking-wide text-blue-100/70">شانس‌مانس</span>
                <span className="hero-live-pill"><span className="hero-live-dot" /> قرعه‌کشی زنده</span>
              </div>
              <div className="relative mx-auto my-2 w-fit py-3">
                <RaffleWheel size="min(62vw, 36svh, 330px)" />
              </div>
              <div className="hero-draw-info flex items-center justify-between gap-4 rounded-2xl px-4 py-3.5">
                <div>
                  <p className="text-xs text-blue-100/60">قرعه‌کشی بعدی</p>
                  <p className="mt-1 text-sm font-extrabold text-white">به‌زودی برگزار می‌شه</p>
                </div>
                <span className="hero-draw-icon" aria-hidden="true">✦</span>
              </div>
            </div>
            <div className="hero-float-tag hero-float-tag-top" aria-hidden="true"><span>🎁</span> جایزه‌ی هیجان‌انگیز</div>
            <div className="hero-float-tag hero-float-tag-bottom" aria-hidden="true"><span className="hero-live-dot" /> شفاف و قابل پیگیری</div>
          </motion.div>
        </div>

        <a href="#rules" onClick={(e) => { e.preventDefault(); document.getElementById('rules')?.scrollIntoView({ behavior: 'smooth' }) }} className="hero-scroll-hint absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-xs text-blue-100/50 sm:flex">
          برای آشنایی بیشتر اسکرول کن <span aria-hidden="true">↓</span>
        </a>

      </section>

      <RulesSection />

      <section
        id="about"
        className="about-section snap-start min-h-svh flex flex-col justify-center max-w-6xl mx-auto px-4 py-20 md:py-24"
      >
        <motion.div {...fadeIn(0)} className="mb-8 text-center md:mb-12">
          <p className="text-sm font-bold text-ice">داستان شانس مانس</p>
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
                شانس مانس؛ ساده، شفاف، هیجان‌انگیز
              </span>
              <h3 className="mt-5 max-w-xl text-2xl font-extrabold leading-relaxed sm:text-3xl">
                در شانس مانس، هر بلیت یک فرصت برای برنده‌شدن است.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-ice sm:text-base">
                شانس مانس جایی برای شرکت در قرعه‌کشی جایزه‌های واقعی است. تلاش می‌کنیم
                مسیر شرکت‌کردن روشن و ساده باشد؛ از ثبت شانس مانس تا اعلام نتیجه، همه‌چیز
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
        className="faq-section snap-start min-h-svh flex flex-col justify-center max-w-3xl mx-auto px-4 py-16"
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
        className="contact-section snap-start min-h-svh flex flex-col justify-center max-w-5xl mx-auto px-4 py-20 md:py-24"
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
    <ScrollSequence />
    </>
  )
}
