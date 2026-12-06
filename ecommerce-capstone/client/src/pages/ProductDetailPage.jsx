import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ShoppingCart, Star, ArrowLeft, Check } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
        setReviews(data.reviews || []);
        const defaults = {};
        (data.product.variants || []).forEach((v) => {
          if (v.options?.length > 0) defaults[v.name] = v.options[0];
        });
        setSelectedVariant(defaults);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Please write a short review comment', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, { rating, comment });
      setReviews(data.reviews);
      setProduct((prev) => ({ ...prev, ratingAvg: data.ratingAvg, ratingCount: data.ratingCount }));
      setComment('');
      showToast('Review submitted!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading product details..." />;
  if (!product) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-bold">Product not found</h2>
        <Link to="/products" className="btn-primary mt-4">Back to Shop</Link>
      </div>
    );
  }

  const wished = isWishlisted(product._id);

  return (
    <div className="space-y-10">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to Catalogue
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={product.images?.[activeImage] || product.images?.[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${
                    activeImage === idx ? 'border-brand-600' : 'border-slate-200'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              {product.categoryId?.name}
            </span>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{product.name}</h1>
            <div className="mt-2 flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.ratingAvg || 'No ratings yet'}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500">{product.ratingCount} review(s)</span>
            </div>
          </div>

          <p className="text-3xl font-extrabold text-slate-900">{formatCurrency(product.price)}</p>
          <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>

          <div className="text-sm font-medium">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <Check className="h-4 w-4" /> In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="text-red-600">Currently Out of Stock</span>
            )}
          </div>

          {(product.variants || []).map((variant) => (
            <div key={variant.name}>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {variant.name}: <span className="text-slate-900">{selectedVariant[variant.name]}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedVariant((prev) => ({ ...prev, [variant.name]: opt }))}
                    className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedVariant[variant.name] === opt
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center rounded-lg border border-slate-300 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2 text-sm font-bold text-slate-700"
              >
                -
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                className="px-3 py-2 text-sm font-bold text-slate-700"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product._id, quantity, selectedVariant)}
              className="btn-primary flex-1 py-3"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              className="btn-secondary py-3"
            >
              <Heart className={`h-4 w-4 ${wished ? 'fill-rose-500 text-rose-500' : ''}`} />
              {wished ? 'Saved' : 'Wishlist'}
            </button>
          </div>
        </div>
      </div>

      <section className="grid gap-8 border-t border-slate-200 pt-8 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Customer Reviews ({reviews.length})</h2>
          <div className="mt-4 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to review this product!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{rev.userId?.name || 'Customer'}</span>
                    <span className="text-xs font-semibold text-amber-600">{'★'.repeat(rev.rating)} ({rev.rating}/5)</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card h-fit p-6">
          <h3 className="text-base font-bold text-slate-900">Write a Review</h3>
          {!user ? (
            <p className="mt-2 text-sm text-slate-500">
              Please <Link to="/login" className="font-semibold text-brand-600 underline">log in</Link> to post a review.
            </p>
          ) : (
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Rating</label>
                <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="input-field">
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Comment</label>
                <textarea
                  rows="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  className="input-field"
                  required
                />
              </div>
              <button type="submit" disabled={submittingReview} className="btn-primary">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
