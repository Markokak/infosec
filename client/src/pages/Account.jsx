import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Account() {
  const { user, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    currentPassword: '',
    newPassword: '',
  });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const editProfile = () => {
    setError('');
    setNotice('');
    setForm({
      name: user.name,
      email: user.email,
      currentPassword: '',
      newPassword: '',
    });
    setEditing(true);
  };

  const cancelEdit = () => {
    setError('');
    setForm({
      name: user.name,
      email: user.email,
      currentPassword: '',
      newPassword: '',
    });
    setEditing(false);
  };

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      const profile = { name: form.name, email: form.email };
      if (form.currentPassword || form.newPassword) {
        profile.currentPassword = form.currentPassword;
        profile.newPassword = form.newPassword;
      }
      await updateProfile(profile);
      setForm((current) => ({ ...current, currentPassword: '', newPassword: '' }));
      setEditing(false);
      setNotice('Your account has been updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeAccount = async () => {
    const confirmed = window.confirm(
      'Delete your account and all of your order history? This cannot be undone.'
    );
    if (!confirmed) return;

    setError('');
    setDeleting(true);
    try {
      await deleteAccount();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="section">
      <div className="titleRow">
        <h1 className="c h1">My account</h1>
        <div className="line" />
      </div>

      <section className="accountCard">
        {error && <p className="err" role="alert">{error}</p>}
        {notice && <p className="accountNotice" role="status">{notice}</p>}
        {editing ? (
          <form className="accountForm" onSubmit={save}>
            <h2 className="c h2s">Edit profile</h2>
            <label className="c lab">Full name
              <input className="input" type="text" value={form.name} onChange={set('name')} required />
            </label>
            <label className="c lab">Email
              <input className="input" type="email" value={form.email} onChange={set('email')} required />
            </label>
            <label className="c lab">Current password <span className="hint">Required only to change your password</span>
              <input
                className="input"
                type="password"
                autoComplete="current-password"
                value={form.currentPassword}
                onChange={set('currentPassword')}
              />
            </label>
            <label className="c lab">New password
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={form.newPassword}
                onChange={set('newPassword')}
              />
            </label>
            <div className="btns">
              <button className="btn green" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
              <button className="btn outline" type="button" onClick={cancelEdit} disabled={saving}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="accountSummary">
            <div className="accountDetail">
              <span className="c muted">Full name</span>
              <p className="accountValue">{user.name}</p>
            </div>
            <div className="accountDetail">
              <span className="c muted">Email</span>
              <p className="accountValue">{user.email}</p>
            </div>
            <button className="btn green mini" type="button" onClick={editProfile}>
              Edit profile
            </button>
          </div>
        )}

        <div className="accountDanger">
          <h2 className="c h2s">Delete account</h2>
          <p className="tag">This permanently deletes your account and all of your order history.</p>
          <button className="pill mini danger" type="button" onClick={removeAccount} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete my account'}
          </button>
        </div>
      </section>
    </main>
  );
}
