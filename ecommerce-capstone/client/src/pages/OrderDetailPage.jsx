import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const loadOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancel = async () => {
    try {
      const { data } = await api.patch(`/orders/${order._id}/cancel`);
      setOrder(data.order);
      showToast('Order cancelled');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel order', 'error');
    } finally {
      setConfirmCancel(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading order details..." />;
  if (!order) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-bold">Order not found</h2>
        <Link to="/orders" className="btn-primary mt-4">Back to My Orders</Link>
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(order.orderStatus);
  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);

  return (
    <div className="space-y-6">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to My Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Order {order.orderNumber}</h1>
          <p className="text-sm text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString('en-IN')} • {order.paymentStatus}
          </p>
        </div>
        {canCancel && (
          <button type="button" onClick={() => setConfirmCancel(true)} className="btn-danger">
            Cancel Order
          </button>
        )}
      </div>

      {/* Visual Status Tracker */}
      <div className="card p-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Order Tracking</h2>
        {order.orderStatus === 'Cancelled' ? (
          <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm font-semibold text-red-700">
            This order was cancelled. Any mock payment has been marked as {order.paymentStatus}.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const reached = idx <= currentIdx;
              return (
                <div key={step} className="text-center">
                  <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    reached ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {idx + 1}
                  </div>
                  <p className={`mt-2 text-xs font-semibold ${reached ? 'text-slate-900' : 'text-slate-400'}`}>
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">Items Ordered</h2>
          <div className="mt-4 divide-y divide-slate-200">
            {order.itemsSnapshot.map((item, i) => (
              <div key={i} className="flex items-center gap-4 py-3">
                <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg bg-slate-100 object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">Qty: {item.quantity} × {formatCurrency(item.price)}</p>
                </div>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900">Delivery Address</h2>
            <p className="mt-2 text-sm font-semibold text-slate-800">{order.addressSnapshot?.fullName}</p>
            <p className="mt-1 text-xs text-slate-600">
              {order.addressSnapshot?.street}, {order.addressSnapshot?.city}, {order.addressSnapshot?.state} - {order.addressSnapshot?.postalCode}
            </p>
            <p className="mt-1 text-xs text-slate-500">Phone: {order.addressSnapshot?.phone}</p>
          </div>

          <div className="card p-6 text-sm">
            <h2 className="text-base font-bold text-slate-900">Payment Summary</h2>
            <div className="mt-3 space-y-2 text-slate-600">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.totals?.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(order.totals?.shippingFee)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(order.totals?.tax)}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total</span><span>{formatCurrency(order.totals?.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmCancel}
        title="Cancel this order?"
        message="Are you sure you want to cancel this order? Product stock will be restored automatically."
        confirmLabel="Yes, Cancel Order"
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
}
