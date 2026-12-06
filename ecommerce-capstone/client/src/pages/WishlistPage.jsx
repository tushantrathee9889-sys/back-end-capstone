import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../services/api';
import EmptyState from '../components/EmptyState';

export default function WishlistPage() {
  const { wishlist, addToCart, toggleWishlist } = useCart();

  if (wishlist.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        description="Save your favorite products here to quickly revisit or move them to your cart."
        actionLabel="Explore Products"
        actionTo="/products"
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Wishlist ({wishlist.length})</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {wishlist.map((product) => (
          <div key={product._id} className="card flex flex-col overflow-hidden">
            <Link to={`/products/${product._id}`} className="aspect-[4/3] bg-slate-100">
              <img src={product.images?.[0]} alt={product.name} className="h-full w-full object-cover" />
            </Link>
            <div className="flex flex-1 flex-col p-4">
              <Link to={`/products/${product._id}`} className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-brand-600">
                {product.name}
              </Link>
              <p className="mt-2 text-base font-bold text-slate-900">{formatCurrency(product.price)}</p>
              <div className="mt-auto flex gap-2 pt-4">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product._id, 1)}
                  className="btn-primary flex-1 py-2 text-xs"
                >
                  <ShoppingCart className="h-3.5 w-3.5" /> Move to Cart
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product._id)}
                  className="btn-secondary p-2 text-red-600"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
