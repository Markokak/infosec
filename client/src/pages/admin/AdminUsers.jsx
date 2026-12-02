import { useEffect, useState } from 'react';
import { api, fmtDate } from '../../api.js';
import { useAuth } from '../../AuthContext.jsx';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = () => api('/users').then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const changeRole = async (u, role) => {
    setError('');
    try {
      const updated = await api(`/users/${u._id}/role`, { method: 'PUT', body: { role } });
      setUsers((list) => list.map((x) => (x._id === u._id ? updated : x)));
    } catch (err) {
      setError(err.message);
    }
  };

  const del = async (u) => {
    if (!window.confirm(`Delete user "${u.name}"?`)) return;
    try {
      await api('/users/' + u._id, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h1 className="c h1s">Users</h1>
      {error && <p className="err">{error}</p>}

      <div className="tableWrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Joined</th><th>Role</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isMe = u._id === me.id;
              return (
                <tr key={u._id}>
                  <td>{u.name}{isMe && <span className="muted"> (you)</span>}</td>
                  <td>{u.email}</td>
                  <td>{fmtDate(u.createdAt)}</td>
                  <td>
                    <select className="input small" value={u.role} disabled={isMe} onChange={(e) => changeRole(u, e.target.value)}>
                      <option value="customer">customer</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>
                    <button className="pill mini danger" disabled={isMe} onClick={() => del(u)}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
