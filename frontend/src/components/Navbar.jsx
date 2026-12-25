import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, ShoppingCart, LogOut, User, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <ShieldCheck size={24} />
          <span>ShieldCart</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Products
          </NavLink>
          <NavLink to="/embed" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Merchant Embed
          </NavLink>

          {!isAdmin && (
            <NavLink to="/cart" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShoppingCart size={16} />
              <span>Cart</span>
              <span className="cart-pill" aria-label={`Cart items: ${itemCount}`}>
                {itemCount}
              </span>
            </NavLink>
          )}

          {isAuthenticated && !isAdmin && (
            <>
              <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                My Orders
              </NavLink>
              <NavLink to="/claims" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                My Claims
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Lock size={15} />
              <span>Admin Dashboard</span>
            </NavLink>
          )}

          {isAuthenticated ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.35rem' }}>
              <span className="nav-link" style={{ cursor: 'default' }}>
                <User size={15} />
                <span>
                  {user.name} ({user.role})
                </span>
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm">
                Register
              </NavLink>
              <NavLink to="/admin/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Admin
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
