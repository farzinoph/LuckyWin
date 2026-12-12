import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import './Auth.css'

function TicketMark({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className={className}>
      <path d="M8 13.5A3.5 3.5 0 0 1 11.5 10h25A3.5 3.5 0 0 1 40 13.5v5a5.5 5.5 0 0 0 0 11v5a3.5 3.5 0 0 1-3.5 3.5h-25A3.5 3.5 0 0 1 8 34.5v-5a5.5 5.5 0 0 0 0-11v-5Z" fill="currentColor" />
      <path d="M27.5 14v4m0 4v4m0 4v4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 1" />
      <path d="m17 24 3.5 3.5L27 20" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A10.7 10.7 0 0 1 12 5c5.4 0 9 5.1 9 7a8.8 8.8 0 0 1-2.2 3.8M6.2 6.3C4.2 7.7 3 9.9 3 12c0 1.9 3.6 7 9 7 1.2 0 2.3-.3 3.3-.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M3 12s3.2-7 9-7 9 7 9 7-3.2 7-9 7-9-7-9-7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const { user, authLoading, signOut } = useAuth()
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
        options: { emailRedirectTo: `${window.location.origin}/login` },
      })
      if (authError) throw authError

      if (data.session) {
        navigate(location.state?.from?.pathname || '/raffles', { replace: true })
      } else {
        setMessage('حساب ساخته شد. ایمیلت را برای تأیید حساب بررسی کن.')
      }
    } catch (authError) {
      const text = `${authError.message || ''} ${authError.name || ''}`.toLowerCase()
      if (text.includes('fetch') || text.includes('network')) {
        setError('ارتباط با سرویس حساب برقرار نشد. اتصال اینترنت را بررسی کن و دوباره تلاش کن.')
      } else if (mode === 'login') {
        setError('ایمیل یا رمز عبور درست نیست، یا هنوز حسابی با این ایمیل نساخته‌ای.')
      } else if (text.includes('password')) {
        setError('این رمز عبور پذیرفته نشد. رمز قوی‌تری انتخاب کن.')
      } else {
        setError('ساخت حساب انجام نشد. کمی بعد دوباره تلاش کن.')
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

  if (authLoading) {
    return (
      <section className="auth-page" aria-live="polite">
        <div className="auth-loading" role="status">در حال بررسی وضعیت حساب…</div>
      </section>
    )
  }

  if (user) {
    return (
      <section className="auth-page">
        <div className="auth-signed-in">
          <TicketMark className="auth-mark" />
          <p className="auth-eyebrow">حساب کاربری</p>
          <h1>وارد حساب شدی</h1>
          <p className="auth-email" dir="ltr">{user.email}</p>
          <Link to="/raffles" className="auth-submit">دیدن قرعه‌کشی‌ها</Link>
          <button onClick={() => signOut().catch(() => setError('خروج انجام نشد؛ دوباره تلاش کن.'))} className="auth-signout">
            خروج از حساب
          </button>
          {error && <p role="alert" className="auth-message auth-message-error">{error}</p>}
        </div>
      </section>
    )
  }

  return (
    <section className="auth-page">
      <div className="auth-layout">
        <main className="auth-form-panel">
          <header className="auth-heading">
            <Link to="/" aria-label="بازگشت به خانه" className="auth-brand-mark">
              <TicketMark className="auth-mark" />
            </Link>
            <div>
              <p className="auth-eyebrow">شانس مانس</p>
              <h1>{mode === 'login' ? 'ورود به حساب' : 'ساخت حساب'}</h1>
              <p className="auth-subtitle">
                {mode === 'login' ? 'برای ادامه، اطلاعات حسابت را وارد کن.' : 'برای شرکت در قرعه‌کشی، حساب بساز.'}
              </p>
            </div>
          </header>

          <div className="auth-mode-switch" aria-label="انتخاب ورود یا ثبت‌نام">
            <button type="button" aria-pressed={mode === 'login'} onClick={() => changeMode('login')}>
              ورود
            </button>
            <button type="button" aria-pressed={mode === 'signup'} onClick={() => changeMode('signup')}>
              ثبت‌نام
            </button>
          </div>

          <form onSubmit={submit} className="auth-form">
            <div className="auth-field">
              <label htmlFor="auth-email">ایمیل</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                dir="ltr"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">رمز عبور</label>
              <div className="auth-password-wrap">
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
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'پنهان کردن رمز' : 'نمایش رمز'}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
            </div>

            {error && <p role="alert" className="auth-message auth-message-error">{error}</p>}
            {message && <p role="status" className="auth-message auth-message-success">{message}</p>}

            <button type="submit" disabled={pending} className="auth-submit">
              {pending ? 'در حال انجام…' : mode === 'login' ? 'ورود به حساب' : 'ساخت حساب'}
            </button>
          </form>

          <p className="auth-recovery">بازیابی رمز عبور با ایمیل فعلاً فعال نیست.</p>
          <Link to="/" className="auth-home-link">بازگشت به صفحهٔ اصلی</Link>
        </main>

        <aside className="auth-story" aria-label="اطلاعات ورود به شانس مانس">
          <div className="auth-story-top">
            <span className="auth-story-brand">شانس<br />مانس</span>
            <span className="auth-story-ring" aria-hidden="true" />
          </div>
          <div className="auth-story-copy">
            <p className="auth-story-label">ورود و ثبت‌نام</p>
            <h2>برای شانس بعدی‌ات آماده‌ای؟</h2>
            <p>برای خرید بلیت و شرکت در قرعه‌کشی، وارد حسابت شو یا حساب تازه بساز.</p>
          </div>
          <div className="auth-story-footer">
            <TicketMark className="auth-story-ticket" />
            <span>ورود با ایمیل و رمز عبور</span>
          </div>
        </aside>
      </div>
    </section>
  )
}
