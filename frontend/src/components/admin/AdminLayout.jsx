import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  ShieldCheck,
  FileWarning,
  Sliders,
  Plug,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/claims', label: 'Claims Queue', icon: FileWarning },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/protections', label: 'Protection Records', icon: ShieldCheck },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/configuration', label: 'Protection Config', icon: Sliders },
  { to: '/admin/integration', label: 'Store Integration', icon: Plug },
];

export default function AdminLayout({ children }) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin workspace navigation">
        <div className="admin-sidebar-title">Admin Workspace</div>
        <nav className="admin-nav-list">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <section>{children}</section>
    </div>
  );
}
