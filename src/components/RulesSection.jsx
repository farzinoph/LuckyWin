import { motion } from 'framer-motion'

const toFa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])

const svgProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const icons = {
  ticket: (
    <svg {...svgProps}>
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2M13 17v2M13 11v2" />
    </svg>
  ),
  check: (
    <svg {...svgProps}>
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  ),
  live: (
    <svg {...svgProps}>
      <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
      <rect x="2" y="6" width="14" height="12" rx="2" />
    </svg>
  ),
  eye: (
    <svg {...svgProps}>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  phone: (
    <svg {...svgProps}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  help: (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  ),
}

const rules = [
  {
    icon: 'ticket',
    title: 'هر بلیط، یک شانس',
    text: 'هر نفر می‌تونه یک یا چند بلیط بخره؛ هر بلیط یک شانس جداست.',
  },
  {
    icon: 'check',
    title: 'شروع با تکمیل ظرفیت',
    text: 'قرعه‌کشی وقتی شروع می‌شه که ظرفیت بلیط‌ها تکمیل بشه.',
  },
  {
    icon: 'live',
    title: 'قرعه‌کشی دستی و زنده',
    text: 'قرعه‌کشی به‌صورت دستی و با کاغذ، توی لایو انجام می‌شه.',
  },
  {
    icon: 'eye',
    title: 'لیست عمومی بلیط‌ها',
    text: 'لیست بلیط‌های ثبت‌شده قبل از قرعه‌کشی به‌صورت عمومی نمایش داده می‌شه.',
  },
  {
    icon: 'phone',
    title: 'تماس با برنده',
    text: 'برنده حداکثر تا ۴۸ ساعت بعد از قرعه‌کشی برای هماهنگی ارسال جایزه تماس گرفته می‌شه.',
  },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
}

const cardAnim = {
  hidden: { opacity: 0, y: 36 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 110, damping: 16 },
  },
}

function RuleCard({ rule, index }) {
  return (
    <motion.div variants={cardAnim}>
      <div className="rule-card group relative h-full min-h-52 overflow-hidden rounded-3xl border border-white/15 bg-linear-to-br from-white/14 via-white/8 to-white/4 p-5 text-right shadow-lg shadow-black/5 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:shadow-xl hover:shadow-black/15 sm:min-h-56 sm:p-6">
        {/* خط نور بالای کارت */}
        <span className="absolute inset-x-0 top-0 h-0.5 origin-right scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100" />

        {/* شماره‌ی محو پشت کارت */}
        <span className="pointer-events-none absolute left-4 top-2 select-none text-6xl font-extrabold text-white/5">
          {`۰${toFa(index + 1)}`}
        </span>

        <div className="relative">
          <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white transition-all duration-300 group-hover:scale-105 group-hover:border-white group-hover:bg-white group-hover:text-brand-700">
            {icons[rule.icon]}
          </div>
          <h3 className="mt-5 text-base font-extrabold sm:text-lg">{rule.title}</h3>
          <p className="mt-2 text-sm leading-7 text-ice/90">{rule.text}</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function RulesSection() {
  const goFaq = () =>
    document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section
      id="rules"
      className="rules-section snap-start min-h-svh flex flex-col justify-center max-w-6xl mx-auto px-4 py-20 md:py-24"
    >
      {/* عنوان بخش */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="mb-8 text-center md:mb-12"
      >
        <p className="text-sm font-bold text-ice">شفافیت کامل</p>
        <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">قوانین بازی</h2>
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
          className="mx-auto mt-4 block h-1 w-16 origin-center rounded-full bg-white"
        />
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-ice">
          قبل از خرید بلیط، این چند تا قانون ساده رو بخون تا همه‌چیز برات روشن باشه.
        </p>
      </motion.div>

      {/* کارت‌ها */}
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
      >
        {rules.map((rule, i) => (
          <RuleCard key={rule.title} rule={rule} index={i} />
        ))}

        {/* کارت ششم: هدایت به سوالات متداول */}
        <motion.div variants={cardAnim}>
          <button
            onClick={goFaq}
            className="group relative flex h-full min-h-52 w-full flex-col justify-between overflow-hidden rounded-3xl bg-white p-5 text-right text-brand-700 shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:min-h-56 sm:p-6"
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-700 text-white">
              {icons.help}
            </div>
            <div className="mt-5">
              <h3 className="text-lg font-extrabold">سوالی داری؟</h3>
              <p className="mt-2 text-sm leading-7 text-brand-700/80">
                جواب بیشتر سوال‌ها توی بخش سوالات متداوله.
              </p>
              <span className="mt-4 inline-block text-sm font-bold transition-transform duration-300 group-hover:-translate-x-1.5">
                ببین ←
              </span>
            </div>
          </button>
        </motion.div>
      </motion.div>
    </section>
  )
}
