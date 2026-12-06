import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const badgeClass = (status) => {
  const map = {
    Placed: 'bg-blue-50 text-blue-700',
    Confirmed: 'bg-indigo-50 text-indigo-700',
    Shipped: 'bg-amber-50 text-amber-700',
    Delivered: 'bg-emerald-50 text-emerald-700',
    Cancelled: 'bg-red-50 text-red-700',
  };
  return map[status] || 'bg-slate-100 text-slate-700';
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your orders..." />;

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        description="Once you place an order, you can track its fulfilment status right here."
        actionLabel="Start Shopping"
        actionTo="/products"
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-bold text-slate-900">{order.orderNumber}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                {order.itemsSnapshot.length} item(s) • Payment: {order.paymentStatus}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-base font-bold text-slate-900">{formatCurrency(order.totals?.grandTotal)}</span>
              <Link to={`/orders/${order._id}`} className="btn-secondary py-2 text-xs">
                View & Track
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
