import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, ShoppingBag } from 'lucide-react';

export default function AdminLayout() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <aside className="card h-fit p-4 lg:col-span-1">
        <p className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">Admin Panel</p>
        <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
          <NavLink to="/admin" end className={linkClass}>
            <LayoutDashboard className="h-4 w-4 shrink-0" /> Dashboard
          </NavLink>
          <NavLink to="/admin/products" className={linkClass}>
            <Package className="h-4 w-4 shrink-0" /> Products
          </NavLink>
          <NavLink to="/admin/categories" className={linkClass}>
            <Tags className="h-4 w-4 shrink-0" /> Categories
          </NavLink>
          <NavLink to="/admin/orders" className={linkClass}>
            <ShoppingBag className="h-4 w-4 shrink-0" /> Orders
          </NavLink>
        </nav>
      </aside>

      <div className="lg:col-span-4">
        <Outlet />
      </div>
    </div>
  );
}
