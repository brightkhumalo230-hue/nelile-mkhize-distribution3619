import { useCallback, useEffect, useRef, useState } from 'react'
import { getUser, handleAuthCallback, logout, type User } from '@netlify/identity'
import { ArrowUpRight, BookOpen, ChevronRight, Compass, LayoutDashboard, LockKeyhole, LogIn, LogOut, ShieldCheck } from 'lucide-react'
import { AccountAccess, type AccountChallenge } from './AccountAccess'
import { ExampleActivity, PortfolioOverview } from './PortfolioOverview'
import { PrivateRecords } from './PrivateRecords'

const tabs = [
  { id: 'overview', name: 'Overview', icon: LayoutDashboard },
  { id: 'activity', name: 'Example activity', icon: BookOpen },
  { id: 'records', name: 'My records', icon: LockKeyhole },
] as const

type View = (typeof tabs)[number]['id']

const viewCopy = {
  overview: { number: '01', title: 'Portfolio overview', description: 'A fictional model portfolio, from performance to allocation.' },
  activity: { number: '02', title: 'Example activity', description: 'Explore the illustrative entries behind the model portfolio.' },
  records: { number: '03', title: 'My records', description: 'Your own entries, stored separately from the fictional model portfolio.' },
}

export function Portfolio() {
  const [view, setView] = useState<View>('overview')
  const [session, setSession] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)
  const [signingOut, setSigningOut] = useState(false)
  const [notice, setNotice] = useState('')
  const [challenge, setChallenge] = useState<AccountChallenge | null>(null)
  const callback = useRef<ReturnType<typeof handleAuthCallback> | null>(null)

  useEffect(() => {
    let active = true
    async function readSession() {
      try {
        callback.current ??= handleAuthCallback()
        const result = await callback.current
        if (!active) return
        if (result?.type === 'recovery') {
          setChallenge({ type: 'recovery' })
          setView('records')
          return
        }
        if (result?.type === 'invite' && result.token) {
          setChallenge({ type: 'invite', token: result.token })
          setView('records')
          return
        }
        const user = result?.user ?? await getUser()
        if (!active) return
        if (user?.confirmedAt) setSession(user)
        if (result) setView('records')
      } catch {
        if (!active) return
        setNotice('This account link is invalid or has expired. Request a new link or sign in below.')
        setView('records')
      } finally {
        if (active) setChecking(false)
      }
    }
    void readSession()
    return () => { active = false }
  }, [])

  function open(next: View) {
    setView(next)
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => document.getElementById('workspace-heading')?.focus({ preventScroll: true }))
  }

  const expireSession = useCallback(() => {
    setSession(null)
    setNotice('Your session ended. Sign in again to view your private records.')
  }, [])

  useEffect(() => {
    if (!session) return
    let active = true
    async function recheckSession() {
      const user = await getUser()
      if (active && (!user?.confirmedAt || user.id !== session?.id)) expireSession()
    }
    window.addEventListener('focus', recheckSession)
    return () => {
      active = false
      window.removeEventListener('focus', recheckSession)
    }
  }, [session, expireSession])

  async function signOut() {
    setSigningOut(true)
    setNotice('')
    try {
      await logout()
      setSession(null)
      setNotice('You are signed out.')
    } catch {
      setNotice('Could not sign out. Try again.')
    } finally { setSigningOut(false) }
  }

  const copy = viewCopy[view]

  return (
    <div className="workspace">
      <a href="#workspace-heading" className="skip-link">Skip to content</a>
      <aside className="sidebar">
        <button className="brand" onClick={() => open('overview')} aria-label="Nelile home">
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="M9 25V11l18 14V11M9 25l18-14" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" /><path d="M18 6.5v3M18 26.5v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg></span>
          <span className="brand-text"><strong>Nelile</strong><small>INVESTMENT TRACKER</small></span>
        </button>
        <div className="sidebar-main">
          <div className="sidebar-label">WORKSPACE</div>
          <nav aria-label="Portfolio workspace" className="workspace-nav">
            {tabs.map(({ id, name, icon: Icon }) => <button key={id} onClick={() => open(id)} aria-current={view === id ? 'page' : undefined}><Icon size={18} /><span>{name}</span>{view === id && <ChevronRight className="nav-arrow" size={15} />}</button>)}
          </nav>
        </div>
        <div className="sidebar-bottom">
          <div className="privacy-note"><ShieldCheck size={19} /><div><strong>Tracking only</strong><p>Not a financial institution. No bank connections or payments.</p></div></div>
          <div className="sidebar-credit"><Compass size={15} /> NELILE WORKSPACE</div>
        </div>
      </aside>
      <div className="page">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={13} /><strong>{tabs.find(({ id }) => id === view)?.name}</strong></div>
          {session ? <div className="account-controls"><span className="session-email" title={session.email}>{session.email}</span><button className="button secondary" onClick={() => void signOut()} disabled={signingOut}><LogOut size={15} /> {signingOut ? 'Signing out…' : 'Sign out'}</button></div>
            : <button className="button secondary" onClick={() => open('records')}><LogIn size={15} /> Sign in</button>}
        </header>
        <main className="page-content">
          <div className="page-heading">
            <div><p className="eyebrow">NELILE INVESTMENT PORTFOLIO TRACKER <span>/ {copy.number}</span></p><h1 id="workspace-heading" tabIndex={-1}>{copy.title}</h1><p className="page-description">{copy.description}</p></div>
            {view !== 'records' ? <div className="page-heading-actions"><span className="status-chip"><i /> FICTIONAL DEMO</span><button className="button primary" onClick={() => open('records')}>My records <ArrowUpRight size={16} /></button></div>
              : <span className="status-chip private-chip"><LockKeyhole size={13} /> PRIVATE WORKSPACE</span>}
          </div>
          {session && notice && <p className="form-message" role="status">{notice}</p>}
          {view === 'overview' && <PortfolioOverview onViewAll={() => open('activity')} />}
          {view === 'activity' && <ExampleActivity full />}
          {view === 'records' && (checking ? <div className="panel record-placeholder" role="status">Checking your account…</div>
            : session && !challenge ? <PrivateRecords key={session.id} onSessionExpired={expireSession} />
            : <AccountAccess challenge={challenge} notice={notice} onSignedIn={(user) => { setSession(user?.confirmedAt ? user : null); setChallenge(null); setNotice(user && !user.confirmedAt ? 'Confirm your email before opening your records.' : '') }} />)}
          <footer className="page-footer"><span>Nelile Investment Portfolio Tracker</span><span>Demo figures are fictional. Manual records are not verified.</span></footer>
        </main>
      </div>
    </div>
  )
}
