import { useState, type FormEvent } from 'react'
import { acceptInvite, AuthError, login, requestPasswordRecovery, signup, updateUser, type User } from '@netlify/identity'
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react'

export type AccountChallenge = { type: 'recovery' } | { type: 'invite'; token: string }
type Mode = 'login' | 'signup' | 'forgot'

export function AccountAccess({ challenge, onSignedIn, notice }: {
  challenge: AccountChallenge | null
  onSignedIn: (user?: User) => void
  notice?: string
}) {
  const [mode, setMode] = useState<Mode>('login')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const action = challenge?.type ?? mode
  const title = { login: 'Sign in to Nelile', signup: 'Create a Nelile account', forgot: 'Reset your password', recovery: 'Set a new password', invite: 'Accept your Nelile invitation' }[action]
  const submitLabel = { login: 'Sign in', signup: 'Create account', forgot: 'Send reset link', recovery: 'Update password', invite: 'Accept invitation' }[action]

  function switchMode(next: Mode) {
    setMode(next)
    setMessage('')
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (challenge?.type === 'invite') {
        onSignedIn(await acceptInvite(challenge.token, password))
      } else if (challenge?.type === 'recovery') {
        onSignedIn(await updateUser({ password }))
      } else if (mode === 'forgot') {
        try { await requestPasswordRecovery(email) } catch (failure) {
          if (!(failure instanceof AuthError) || failure.status !== 404) throw failure
        }
        setMessage('If that email has a Nelile account, a password reset link is on its way.')
      } else if (mode === 'signup') {
        const user = await signup(email, password)
        if (user.confirmedAt) onSignedIn(user)
        else setMessage('Check your email for a link to confirm your Nelile account.')
      } else {
        onSignedIn(await login(email, password))
      }
      form.reset()
    } catch (failure) {
      if (failure instanceof AuthError && failure.status === 429) {
        setError('Too many attempts. Wait a few minutes and try again.')
      } else if (action === 'login') {
        setError('Could not sign in. Check your email, password, and confirmation email, then try again.')
      } else if (action === 'signup' && failure instanceof AuthError && failure.status === 403) {
        setError('New accounts are available by invitation only.')
      } else {
        setError('Could not complete this request. Check your details and try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="account-grid">
      <section className="account-story">
        <div className="hero-art" aria-hidden="true" />
        <div className="account-story-content"><span className="panel-icon"><LockKeyhole size={20} /></span><p className="eyebrow">PRIVATE WORKSPACE</p><h2>Keep a record<br />of your own.</h2><p>Manually log amounts and dates without changing the fictional portfolio. Your records are visible only to your Nelile account.</p></div>
      </section>
      <section className="panel account-card">
        <h2>{title}</h2>
        <p className="muted">Use an email and a password for this site only. Never enter online banking credentials.</p>
        {notice && <p className="form-message" role="status">{notice}</p>}
        <form onSubmit={submit} method="post" key={action}>
          <fieldset disabled={busy}>
            {!challenge && <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required /></label>}
            {action !== 'forgot' && <label>{action === 'recovery' ? 'New password' : 'Password'}<input type="password" name="password" autoComplete={action === 'login' ? 'current-password' : 'new-password'} minLength={action === 'login' ? undefined : 8} maxLength={256} required /></label>}
            {error && <p className="form-error" role="alert">{error}</p>}
            {message && <p className="form-message" role="status">{message}</p>}
            <button className="button primary" type="submit">{busy ? 'Please wait…' : submitLabel}<ArrowRight size={17} /></button>
          </fieldset>
        </form>
        {!challenge && <div className="account-actions">
          {mode !== 'login' && <button className="text-button" onClick={() => switchMode('login')} disabled={busy}>Back to sign in</button>}
          {mode === 'login' && <><button className="text-button" onClick={() => switchMode('signup')} disabled={busy}>Create an account</button><button className="text-button" onClick={() => switchMode('forgot')} disabled={busy}>Forgot password?</button></>}
        </div>}
        <p className="account-note"><ShieldCheck size={16} /> Site-specific sign-in powered by Netlify Identity.</p>
      </section>
    </div>
  )
}
