export function calculateCartTotal(items = []) {
  return items.reduce((total, item) => total + Number(item.price || 0) * Number(item.quantity || 1), 0);
}

export function addCartItem(items = [], product) {
  if (!product || !product.id || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0) return items;
  const existing = items.find((item) => String(item.id) === String(product.id));
  if (existing) return items.map((item) => String(item.id) === String(product.id) ? { ...item, quantity: Number(item.quantity || 1) + 1 } : item);
  return [...items, { ...product, quantity: 1 }];
}

export function updateCartQuantity(items = [], productId, quantity) {
  const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
  return items.map((item) => String(item.id) === String(productId) ? { ...item, quantity: safeQuantity } : item);
}
