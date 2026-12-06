import { useEffect, useState } from 'react';
import api, { formatCurrency } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadOrders = async (status = filterStatus) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders?status=${status}`);
      setOrders(data.orders || []);
    } catch {
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(filterStatus);
  }, [filterStatus]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { orderStatus: nextStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Order Management</h1>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field w-auto">
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : orders.length === 0 ? (
        <div className="card p-8 text-center text-sm text-slate-500">No orders found for this filter.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Fulfilment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map((ord) => {
                const isFinalCancelled = ord.orderStatus === 'Cancelled';
                return (
                  <tr key={ord._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{ord.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{ord.userId?.name || 'Customer'}</p>
                      <p className="text-xs text-slate-500">{ord.userId?.email}</p>
                    </td>
                    <td className="px-4 py-3">{ord.itemsSnapshot.length}</td>
                    <td className="px-4 py-3 font-bold">{formatCurrency(ord.totals?.grandTotal)}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{ord.paymentStatus}</td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.orderStatus}
                        disabled={isFinalCancelled}
                        title={isFinalCancelled ? 'Cancelled orders cannot be reopened' : 'Update status'}
                        onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                        className="input-field py-1.5 text-xs disabled:bg-slate-100 disabled:text-slate-500"
                      >
                        {STATUSES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            disabled={ord.orderStatus === 'Delivered' && s === 'Cancelled'}
                          >
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
