import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (mode === 'signup' && password.length < 8) {
      setError('رمز عبور باید حداقل ۸ کاراکتر باشد.')
      return
    }

    setPending(true)
    try {
      if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (authError) throw authError

        navigate(location.state?.from?.pathname || '/raffles', { replace: true })
        return
      }

      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })
      if (authError) throw authError

      if (data.session) {
        navigate(location.state?.from?.pathname || '/raffles', { replace: true })
      } else {
        setMessage(
          'حساب ساخته شد، اما تأیید ایمیل هنوز در تنظیمات Supabase روشن است. بعد از دسترسی به پنل، آن را خاموش می‌کنیم تا ورود بدون ایمیل تأیید فعال شود.',
        )
      }
    } catch (authError) {
      const text = `${authError.message || ''} ${authError.name || ''}`.toLowerCase()
      if (text.includes('fetch') || text.includes('network')) {
        setError('اتصال به Supabase برقرار نشد. وضعیت شبکه یا فعال‌بودن پروژه را بررسی کن.')
      } else if (mode === 'login') {
        setError('ایمیل یا رمز عبور درست نیست، یا هنوز این حساب را نساخته‌ای.')
      } else if (text.includes('password')) {
        setError('رمز انتخابی پذیرفته نشد؛ یک رمز قوی‌تر وارد کن.')
      } else {
        setError('ثبت‌نام انجام نشد. چند لحظه دیگر دوباره تلاش کن.')
      }
    } finally {
      setPending(false)
    }
  }

  const changeMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setMessage('')
  }

  if (user) {
    return (
      <section className="relative flex min-h-svh items-center justify-center px-4 pb-12 pt-28">
        <div className="auth-glass-card w-full max-w-xl rounded-[2.5rem] border border-white/35 p-6 text-center shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-9">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-white/70 bg-linear-to-br from-white to-sky-100 text-2xl text-brand-700 shadow-xl shadow-sky-300/20">✓</div>
          <h1 className="mt-5 text-2xl font-extrabold">وارد حساب شدی</h1>
          <p dir="ltr" className="mt-2 break-all text-sm text-ice">{user.email}</p>
          <Link to="/raffles" className="mt-6 block rounded-full bg-white px-5 py-3 font-extrabold text-brand-700 shadow-lg shadow-sky-300/15">
            دیدن قرعه‌کشی‌ها
          </Link>
          <button
            onClick={() => signOut().catch(() => setError('خروج انجام نشد؛ دوباره تلاش کن.'))}
            className="mt-4 text-sm font-bold text-ice underline underline-offset-4"
          >
            خروج از حساب
          </button>
          {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
        </div>
      </section>
    )
  }

  return (
    <section className="relative flex min-h-svh items-center justify-center px-4 pb-12 pt-28">
      <div className="auth-glass-card grid w-full max-w-xl overflow-hidden rounded-[2.5rem] border border-white/35 shadow-2xl shadow-black/30 backdrop-blur-xl lg:max-w-5xl lg:grid-cols-2">
        <div className="relative p-5 sm:p-8 lg:p-10">
          <div className="mb-6 text-center lg:text-right">
            <Link to="/" aria-label="بازگشت به خانه" className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-white/70 bg-linear-to-br from-white via-sky-100 to-brand-400/70 text-2xl shadow-xl shadow-sky-300/20 transition-transform duration-300 hover:scale-105 lg:mx-0">🎁</Link>
            <p className="mt-4 text-sm font-bold text-ice">خوش اومدی به شانس‌بازی</p>
            <h1 className="mt-1 text-2xl font-extrabold">{mode === 'login' ? 'ورود به حساب' : 'ساخت حساب'}</h1>
          </div>

          <div className="grid grid-cols-2 rounded-full border border-white/20 bg-white/10 p-1.5 shadow-inner shadow-black/10" role="tablist" aria-label="انتخاب ورود یا ثبت‌نام">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => changeMode('login')}
              className={`rounded-full px-3 py-2.5 text-sm font-bold transition-all ${mode === 'login' ? 'bg-white text-brand-700 shadow-md shadow-black/10' : 'text-ice hover:bg-white/10'}`}
            >
              ورود
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => changeMode('signup')}
              className={`rounded-full px-3 py-2.5 text-sm font-bold transition-all ${mode === 'signup' ? 'bg-white text-brand-700 shadow-md shadow-black/10' : 'text-ice hover:bg-white/10'}`}
            >
              ثبت‌نام
            </button>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-sm font-bold text-ice">ایمیل</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                dir="ltr"
                className="w-full rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-left text-white outline-none transition-all placeholder:text-white/40 focus:border-sky-100/70 focus:bg-white/15 focus:shadow-[0_0_0_4px_rgba(147,197,253,0.12)]"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-sm font-bold text-ice">رمز عبور</label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={mode === 'signup' ? 8 : undefined}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === 'signup' ? 'حداقل ۸ کاراکتر' : 'رمز عبورت'}
                  dir="ltr"
                  className="w-full rounded-full border border-white/20 bg-white/10 px-5 py-3.5 pl-20 text-left text-white outline-none transition-all placeholder:text-white/40 focus:border-sky-100/70 focus:bg-white/15 focus:shadow-[0_0_0_4px_rgba(147,197,253,0.12)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 left-3 text-xs font-bold text-ice hover:text-white"
                  aria-label={showPassword ? 'پنهان‌کردن رمز' : 'نمایش رمز'}
                >
                  {showPassword ? 'پنهان' : 'نمایش'}
                </button>
              </div>
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-300/20 bg-red-400/10 px-3 py-2.5 text-sm leading-6 text-red-200">{error}</p>}
            {message && <p role="status" className="rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-3 py-2.5 text-sm leading-6 text-emerald-100">{message}</p>}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-full border border-white/60 bg-linear-to-r from-white via-sky-50 to-sky-100 px-5 py-3.5 font-extrabold text-brand-700 shadow-xl shadow-sky-300/15 transition-all hover:-translate-y-0.5 hover:shadow-sky-300/25 active:translate-y-0 disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? 'در حال انجام…' : mode === 'login' ? 'ورود' : 'ساخت حساب'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs leading-6 text-ice/75">
            بازیابی رمز با ایمیل فعلاً فعال نیست.
          </p>
          <Link to="/" className="mt-5 block text-center text-sm font-bold text-ice transition-colors hover:text-white">
            بازگشت به صفحهٔ اصلی
          </Link>
        </div>

        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/15 bg-white/5 p-8 lg:flex xl:p-10">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-ice">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.7)]" />
              شانس تازه‌ات از اینجا شروع می‌شه
            </span>
            <h2 className="mt-8 text-4xl font-extrabold leading-[1.5] xl:text-5xl">
              آماده‌ای شانس خودت رو امتحان کنی؟
            </h2>
            <p className="mt-5 max-w-sm text-base leading-8 text-ice">
              وارد حسابت شو تا بلیت‌ها و قرعه‌کشی‌های موردعلاقه‌ات همیشه دم دستت باشن.
            </p>
          </div>
          <div className="relative z-10 mt-10 rounded-3xl border border-white/15 bg-white/8 p-5">
            <p className="text-sm font-bold">شروع ساده‌ست</p>
            <p className="mt-1 text-sm leading-7 text-ice/80">
              با ایمیل و رمز وارد شو یا در چند لحظه حساب بساز.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
