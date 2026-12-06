import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order) {
      api
        .get(`/orders/${id}`)
        .then(({ data }) => setOrder(data.order))
        .catch(() => setOrder(null))
        .finally(() => setLoading(false));
    }
  }, [id, order]);

  if (loading) return <LoadingSpinner label="Loading order confirmation..." />;
  if (!order) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-bold">Order not found</h2>
        <Link to="/orders" className="btn-primary mt-4">View My Orders</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-6">
      <div className="card p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Order Confirmed!</h1>
        <p className="mt-1 text-sm text-slate-500">
          Thank you for your order. Mock payment completed successfully.
        </p>

        <div className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 text-left text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Order Number</p>
            <p className="font-bold text-slate-900">{order.orderNumber}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Payment Status</p>
            <p className="font-semibold text-emerald-700">{order.paymentStatus} ({order.paymentMethod})</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Mock Transaction ID</p>
            <p className="font-mono text-xs text-slate-700">{order.mockTransactionId}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Paid</p>
            <p className="font-bold text-slate-900">{formatCurrency(order.totals?.grandTotal)}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={`/orders/${order._id}`} className="btn-primary">
            <Package className="h-4 w-4" /> Track Order
          </Link>
          <Link to="/products" className="btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
