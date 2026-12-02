import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function SignIn() {
  const { user, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('in');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const u = mode === 'in'
        ? await login(form.email, form.password)
        : await register(form.name, form.email, form.password);
      navigate(u.role === 'admin' ? '/admin' : location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="signWrap">
      <div className="signCard">
        <div className="signLeft">
          <svg width="90" height="90" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M6 6 L34 34 M34 6 L6 34" stroke="#3ddc5a" strokeWidth="9" strokeLinecap="round" />
          </svg>
          <h2 className="c signTitle">
            Welcome back to <span style={{ color: '#3ddc5a' }}>Budolz</span>
          </h2>
        </div>

        {user ? (
          <div className="signRight">
            <h3 className="c h2s">You're signed in</h3>
            <p className="tag">{user.name} ({user.email})</p>
            <Link className="btn green full" to={user.role === 'admin' ? '/admin' : '/shop'}>
              {user.role === 'admin' ? 'Go to admin panel' : 'Continue shopping'}
            </Link>
            <button className="btn outline full" onClick={logout}>Logout</button>
          </div>
        ) : (
          <form className="signRight" onSubmit={submit}>
            <div className="filters">
              <button type="button" className={'pill' + (mode === 'in' ? ' dark' : '')} onClick={() => setMode('in')}>Sign in</button>
              <button type="button" className={'pill' + (mode === 'up' ? ' dark' : '')} onClick={() => setMode('up')}>Create account</button>
            </div>

            {mode === 'up' && (
              <label className="c lab">Full name
                <input className="input" type="text" placeholder="Your name" value={form.name} onChange={set('name')} required />
              </label>
            )}
            <label className="c lab">Email
              <input className="input" type="email" placeholder="you@email.com" value={form.email} onChange={set('email')} required />
            </label>
            <label className="c lab">Password
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required minLength={6} />
            </label>

            {error && <p className="err">{error}</p>}
            <button type="submit" className="btn green full" disabled={busy}>
              {busy ? 'Please wait...' : mode === 'in' ? 'Sign in' : 'Create account'}
            </button>
            <div className="c links">
              <span />
              <Link to="/shop">Continue as guest</Link>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
