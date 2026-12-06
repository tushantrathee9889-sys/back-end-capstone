import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function CartPage() {
  const { cartItems, cartSubtotal, loadingCart, updateCartQty, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (loadingCart) return <LoadingSpinner label="Loading your cart..." />;

  if (cartItems.length === 0) {
    return (
      <EmptyState
        title="Your shopping cart is empty"
        description="Explore our catalogue and add products you love to get started."
        actionLabel="Browse Products"
        actionTo="/products"
      />
    );
  }

  const shippingFee = cartSubtotal >= 999 ? 0 : 79;
  const tax = Number((cartSubtotal * 0.05).toFixed(2));
  const grandTotal = cartSubtotal + shippingFee + tax;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {cartItems.map((item) => {
            const product = item.productId;
            if (!product) return null;
            const variantEntries = Object.entries(item.selectedVariant || {});
            return (
              <div key={item._id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link to={`/products/${product._id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <img src={product.images?.[0]} alt={product.name} className="h-full w-full object-cover" />
                </Link>

                <div className="flex-1">
                  <Link to={`/products/${product._id}`} className="text-sm font-semibold text-slate-900 hover:text-brand-600">
                    {product.name}
                  </Link>
                  {variantEntries.length > 0 && (
                    <p className="mt-1 text-xs text-slate-500">
                      {variantEntries.map(([k, v]) => `${k}: ${v}`).join(' • ')}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm font-bold text-slate-900">{formatCurrency(product.price)}</p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() => item.quantity > 1 && updateCartQty(item._id, item.quantity - 1)}
                      className="px-2.5 py-1 text-sm font-bold text-slate-700"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item._id, item.quantity + 1)}
                      className="px-2.5 py-1 text-sm font-bold text-slate-700"
                    >
                      +
                    </button>
                  </div>

                  <span className="w-24 text-right text-sm font-bold text-slate-900">
                    {formatCurrency(product.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item._id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card h-fit p-6">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 space-y-2.5 border-b border-slate-200 pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Estimated Tax (5%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="btn-primary mt-6 w-full py-3"
          >
            Proceed to Checkout <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
