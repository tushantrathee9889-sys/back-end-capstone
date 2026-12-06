import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { formatCurrency } from '../services/api';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const wished = isWishlisted(product._id);
  const outOfStock = product.stock <= 0;

  const defaultVariant = {};
  (product.variants || []).forEach((v) => {
    if (v.options?.length > 0) defaultVariant[v.name] = v.options[0];
  });

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link to={`/products/${product._id}`}>
          <img
            src={product.images?.[0]}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-sm transition hover:bg-white"
          aria-label="Toggle wishlist"
        >
          <Heart className={`h-4 w-4 ${wished ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
        </button>
        {outOfStock ? (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-white">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{product.categoryId?.name || 'General'}</span>
          <span className="inline-flex items-center gap-1 font-medium text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.ratingAvg > 0 ? product.ratingAvg : 'New'}
          </span>
        </div>

        <Link
          to={`/products/${product._id}`}
          className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-brand-600"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-base font-bold text-slate-900">{formatCurrency(product.price)}</span>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product._id, 1, defaultVariant)}
            className="btn-primary px-3 py-1.5 text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
