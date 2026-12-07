import { Button } from './Button.jsx';
import { PackageIcon } from './PackageIcon.jsx';

export function Header({ user, view, navigate, openCart, openAccount }) {
  const customer = user?.role === 'customer';
  const manager = user?.role === 'admin' || user?.role === 'supplier';

  return (
    <header className="topbar">
      <div className="shell header-inner">
        <a className="brand" href="/" onClick={(event) => { event.preventDefault(); navigate('catalog'); }}><span className="mark"><PackageIcon /></span>Stockroom</a>
        <nav aria-label="Main navigation">
          <Button kind="plain" aria-current={view === 'catalog' ? 'page' : undefined} onClick={() => navigate('catalog')}>Catalog</Button>
          {manager && <Button kind="plain" aria-current={view === 'manage' ? 'page' : undefined} onClick={() => navigate('manage')}>{user.role === 'admin' ? 'Admin dashboard' : 'My products'}</Button>}
          {user && <Button kind="plain" aria-current={view === 'orders' ? 'page' : undefined} onClick={() => navigate('orders')}>{user.role === 'admin' ? 'All orders' : 'My orders'}</Button>}
          {customer && <Button onClick={openCart}>Cart</Button>}
          <Button kind="primary" onClick={openAccount}>{user ? 'Account' : 'Sign in'}</Button>
        </nav>
      </div>
    </header>
  );
}
