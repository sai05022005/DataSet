import { useState } from 'react';
import { saveSession, session } from './api/client.js';
import { Header } from './components/Header.jsx';
import { Modal } from './components/Modal.jsx';
import { useResource } from './hooks/useResource.js';
import { Account } from './pages/Account.jsx';
import { Cart } from './pages/Cart.jsx';
import { Catalog } from './pages/Catalog.jsx';
import { Manage } from './pages/Manage.jsx';
import { Orders } from './pages/Orders.jsx';
import { ProductDetail } from './pages/ProductDetail.jsx';

export function App() {
  const [user, setUser] = useState(session?.user);
  const [view, setView] = useState('catalog');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);
  const products = useResource('/products', { revision });
  const customer = user?.role === 'customer';
  const manager = user?.role === 'admin' || user?.role === 'supplier';
  const refresh = () => setRevision((value) => value + 1);
  function navigate(next) {
    setNotice('');
    setView(next);
  }
  const dismiss = () => setModal(null);

  return <>
    <Header user={user} view={view} navigate={navigate} openCart={() => setModal({ type: 'cart' })} openAccount={() => setModal({ type: 'account' })} />
    <main className="shell">
      <p className="status" role="status">{notice}</p>
      {view === 'catalog' && <Catalog products={products} refresh={refresh} openProduct={(id) => setModal({ type: 'product', id })} />}
      {view === 'orders' && user && <Orders user={user} onInventoryChanged={refresh} />}
      {view === 'manage' && manager && <Manage user={user} products={products} refresh={refresh} />}
    </main>
    {modal?.type === 'product' && <Modal key="product" title="Product details" onClose={dismiss}>
      <ProductDetail id={modal.id} user={user} onAccount={() => setModal({ type: 'account', productId: modal.id })} onAdded={(name) => {
        dismiss();
        setNotice(name + ' added to your cart.');
      }} />
    </Modal>}
    {modal?.type === 'account' && <Modal key="account" title={user ? 'Your account' : 'Sign in or register'} onClose={dismiss}>
      <Account user={user} onSignIn={(data, appliedForSupplier) => {
        saveSession(data);
        setUser(data.user);
        if (data.user.role === 'admin' || data.user.role === 'supplier') setView('manage');
        setModal(modal.productId ? { type: 'product', id: modal.productId } : null);
        setNotice(appliedForSupplier ? 'Supplier application submitted for admin review.' : 'Signed in as ' + data.user.name + '.');
      }} onSignOut={() => {
        saveSession(null);
        setUser(undefined);
        dismiss();
        navigate('catalog');
      }} />
    </Modal>}
    {modal?.type === 'cart' && customer && <Modal key="cart" title="Your cart" onClose={dismiss}>
      <Cart onCheckout={(order) => {
        dismiss();
        navigate('orders');
        setNotice('Order ' + order.orderNumber + ' placed.');
        refresh();
      }} />
    </Modal>}
  </>;
}
