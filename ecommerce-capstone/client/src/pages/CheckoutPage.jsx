import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Plus, CheckCircle2 } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function CheckoutPage() {
  const { cartItems, cartSubtotal, fetchCartAndWishlist } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('MOCK_UPI');
  const [simulateOutcome, setSimulateOutcome] = useState('SUCCESS');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        const { data } = await api.get('/addresses');
        const list = data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def._id);
        } else {
          setShowAddForm(true);
        }
      } catch {
        setAddresses([]);
      } finally {
        setLoadingAddresses(false);
      }
    };
    loadAddresses();
  }, []);

  if (loadingAddresses) return <LoadingSpinner label="Preparing checkout..." />;

  if (cartItems.length === 0) {
    return (
      <EmptyState
        title="Nothing to check out"
        description="Add items to your cart before proceeding to checkout."
        actionLabel="Shop Now"
        actionTo="/products"
      />
    );
  }

  const shippingFee = cartSubtotal >= 999 ? 0 : 79;
  const tax = Number((cartSubtotal * 0.05).toFixed(2));
  const grandTotal = cartSubtotal + shippingFee + tax;

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', { ...newAddress, isDefault: addresses.length === 0 });
      setAddresses((prev) => [data.address, ...prev]);
      setSelectedAddressId(data.address._id);
      setShowAddForm(false);
      setNewAddress({
        label: 'Home',
        fullName: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
      });
      showToast('Delivery address saved');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save address', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      showToast('Please select or add a delivery address', 'error');
      return;
    }
    setPaymentError('');
    setPlacingOrder(true);
    try {
      const { data } = await api.post('/orders', {
        addressId: selectedAddressId,
        paymentMethod,
        simulatePaymentResult: simulateOutcome,
      });
      await fetchCartAndWishlist();
      showToast('Order placed successfully!');
      navigate(`/order-confirmation/${data.order._id}`, { state: { order: data.order } });
    } catch (err) {
      const msg = err.response?.data?.message || 'Checkout failed';
      setPaymentError(msg);
      showToast(msg, 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Step 1: Address */}
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">1. Delivery Address</h2>
              <button
                type="button"
                onClick={() => setShowAddForm(!showAddForm)}
                className="btn-secondary py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> {showAddForm ? 'Close Form' : 'Add New Address'}
              </button>
            </div>

            {addresses.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      selectedAddressId === addr._id
                        ? 'border-brand-600 bg-brand-50/50 ring-1 ring-brand-600'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-brand-700">{addr.label}</span>
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)}
                      />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{addr.fullName}</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Phone: {addr.phone}</p>
                  </label>
                ))}
              </div>
            )}

            {showAddForm && (
              <form onSubmit={handleSaveAddress} className="mt-5 grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-2">
                <input required placeholder="Label (Home / Office)" value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} className="input-field" />
                <input required placeholder="Full Name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} className="input-field" />
                <input required placeholder="Phone Number" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} className="input-field" />
                <input required placeholder="Postal Code" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} className="input-field" />
                <input required placeholder="Street Address" value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} className="input-field sm:col-span-2" />
                <input required placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="input-field" />
                <input required placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} className="input-field" />
                <div className="sm:col-span-2">
                  <button type="submit" className="btn-primary">Save Delivery Address</button>
                </div>
              </form>
            )}
          </div>

          {/* Step 2: Clearly Labelled Mock Payment */}
          <div className="card p-6">
            <h2 className="text-lg font-bold text-slate-900">2. Payment Simulation (Sandbox Demo)</h2>
            <div className="mt-3 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                <strong>Demo / Mock Payment Only:</strong> This capstone project simulates payment processing safely. Do not enter real credit/debit card numbers or UPI PINs.
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { id: 'MOCK_UPI', label: 'Mock UPI Sandbox' },
                { id: 'MOCK_CARD_SANDBOX', label: 'Mock Card Sandbox' },
                { id: 'MOCK_COD', label: 'Cash on Delivery (Demo)' },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`rounded-lg border p-3 text-left text-sm font-semibold transition ${
                    paymentMethod === method.id
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {method.label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Simulate Payment Outcome (for Demo/Viva Testing)</label>
              <div className="flex gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input type="radio" checked={simulateOutcome === 'SUCCESS'} onChange={() => setSimulateOutcome('SUCCESS')} />
                  Simulate Success
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input type="radio" checked={simulateOutcome === 'FAIL'} onChange={() => setSimulateOutcome('FAIL')} />
                  Simulate Failure
                </label>
              </div>
            </div>

            {paymentError && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{paymentError}</div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="card h-fit p-6">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 max-h-60 space-y-3 overflow-y-auto border-b border-slate-200 pb-4">
            {cartItems.map((item) => (
              <div key={item._id} className="flex items-center justify-between text-sm">
                <span className="line-clamp-1 pr-2 text-slate-700">
                  {item.productId?.name} × {item.quantity}
                </span>
                <span className="shrink-0 font-semibold text-slate-900">
                  {formatCurrency((item.productId?.price || 0) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax (5%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={placingOrder}
            onClick={handlePlaceOrder}
            className="btn-primary mt-6 w-full py-3"
          >
            <CheckCircle2 className="h-4 w-4" />
            {placingOrder ? 'Processing Mock Payment...' : `Place Order (${formatCurrency(grandTotal)})`}
          </button>
        </div>
      </div>
    </div>
  );
}
