import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatCurrency } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;
  if (!data) return <p className="text-sm text-red-600">Failed to load admin metrics.</p>;

  const { stats, lowStockProducts, recentOrders } = data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Store Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue) },
          { label: 'Total Orders', value: stats.totalOrders },
          { label: 'Customers', value: stats.totalCustomers },
          { label: 'Products', value: stats.totalProducts },
        ].map((kpi) => (
          <div key={kpi.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-brand-600 hover:underline">Manage all →</Link>
          </div>
          <div className="mt-4 divide-y divide-slate-200 text-sm">
            {recentOrders.length === 0 ? (
              <p className="text-slate-500">No orders yet.</p>
            ) : (
              recentOrders.map((ord) => (
                <div key={ord._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-slate-900">{ord.orderNumber}</p>
                    <p className="text-xs text-slate-500">{ord.userId?.name || 'Customer'} • {ord.orderStatus}</p>
                  </div>
                  <span className="font-bold text-slate-900">{formatCurrency(ord.totals?.grandTotal)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Low Stock Alerts (≤ 5)</h2>
            <Link to="/admin/products" className="text-xs font-semibold text-brand-600 hover:underline">Update stock →</Link>
          </div>
          <div className="mt-4 divide-y divide-slate-200 text-sm">
            {lowStockProducts.length === 0 ? (
              <p className="text-slate-500">All products have healthy stock levels.</p>
            ) : (
              lowStockProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.categoryId?.name}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
