import { useState } from 'react';
import { api, session } from '../api/client.js';
import { Button } from '../components/Button.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { SupplierApplicationStatus } from '../components/SupplierApplicationStatus.jsx';
import { SupplierDetailsFields } from '../forms/SupplierDetailsFields.jsx';
import { useAction } from '../hooks/useAction.js';

export function Account({ user, onSignIn, onSignOut }) {
  const [registration, setRegistration] = useState(false);
  const [role, setRole] = useState('customer');
  const action = useAction();
  function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    action.run(async () => {
      if (registration) await api('/auth/register', { method: 'POST', body });
      const data = await api('/auth/login', { method: 'POST', body: { email: body.email, password: body.password } });
      onSignIn(data, registration && role === 'supplier');
    });
  }

  if (user) return <div className="stack">
    <p><strong>{user.name}</strong></p><p className="muted">{user.email} · {user.role}</p>
    {user.role !== 'admin' && <SupplierApplicationStatus role={user.role} />}
    <Feedback error={action.error} />
    <Button disabled={action.busy} onClick={() => action.run(async () => {
      await api('/auth/logout', { method: 'POST', body: { refreshToken: session.refreshToken } });
      onSignOut();
    })}>Sign out</Button>
  </div>;
  return <>
    {!registration && <p className="muted">Customers, suppliers, and administrators sign in here.</p>}
    <Feedback error={action.error} />
    <form className="stack" key={String(registration)} onSubmit={submit}>
      {registration && <label>Account type<select name="role" value={role} onChange={(event) => setRole(event.target.value)}>
        <option value="customer">Customer</option>
        <option value="supplier">Supplier</option>
        <option value="admin">Admin</option>
      </select></label>}
      {registration && <label>Name<input name="name" autoComplete="name" required /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={registration ? 'new-password' : 'current-password'} minLength={registration ? 6 : undefined} required /></label>
      {registration && role === 'supplier' && <SupplierDetailsFields />}
      {registration && role === 'admin' && <label>Admin setup code<input name="setupCode" type="password" autoComplete="off" required /></label>}
      <Button kind="primary" type="submit" disabled={action.busy}>{registration ? (role === 'supplier' ? 'Submit supplier application' : 'Create account') : 'Sign in'}</Button>
    </form>
    <Button kind="plain" disabled={action.busy} onClick={() => setRegistration(!registration)}>{registration ? 'Already have an account? Sign in' : 'Create an account'}</Button>
  </>;
}
