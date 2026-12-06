import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} ShopSphere — Full-Stack Web Development Capstone Project.</p>
        <div className="flex items-center gap-6">
          <Link to="/products" className="hover:text-slate-900">Catalogue</Link>
          <Link to="/orders" className="hover:text-slate-900">Track Orders</Link>
          <Link to="/profile" className="hover:text-slate-900">Account</Link>
        </div>
      </div>
    </footer>
  );
}
