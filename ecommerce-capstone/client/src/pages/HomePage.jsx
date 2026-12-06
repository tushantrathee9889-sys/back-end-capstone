import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, CreditCard } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?limit=8&sort=rating'),
        ]);
        setCategories(catRes.data.categories || []);
        setFeatured(prodRes.data.products || []);
      } catch {
        // handled cleanly
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  return (
    <div className="space-y-14">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-brand-700 to-indigo-600 px-6 py-14 text-white sm:px-12">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            Full-Stack E-Commerce Store
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Everyday Tech, Apparel & Desk Essentials.
          </h1>
          <p className="mt-4 text-base text-indigo-100 sm:text-lg">
            Browse curated products, manage your persistent cart and wishlist, test our sandbox checkout, and track every order live.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/products" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow hover:bg-slate-100">
              Shop Catalogue <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Truck, title: 'Free Shipping Over ₹999', desc: 'Fast doorstep delivery with live order status tracking.' },
          { icon: CreditCard, title: 'Safe Sandbox Checkout', desc: 'Clearly labelled mock payment flow — zero real card data.' },
          { icon: ShieldCheck, title: 'Role-Secured Platform', desc: 'JWT authentication with dedicated Customer and Admin workflows.' },
        ].map((item) => (
          <div key={item.title} className="card flex items-start gap-4 p-5">
            <div className="rounded-lg bg-brand-50 p-2.5 text-brand-600">
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {loading ? (
        <LoadingSpinner label="Loading store catalogue..." />
      ) : (
        <>
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
              <Link to="/products" className="text-sm font-semibold text-brand-600 hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat.slug}`}
                  className="card group relative overflow-hidden p-5 transition hover:border-brand-500"
                >
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600">{cat.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{cat.description || 'Explore products'}</p>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Featured Products</h2>
              <Link to="/products" className="text-sm font-semibold text-brand-600 hover:underline">
                Browse all products →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
