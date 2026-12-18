# NEXORA GLOBAL — LOT 16: Product Reviews

This package adds five new files for product reviews. It does not modify `App.jsx`,
`main.jsx`, or any existing project file.

## Files
- `review-service.js` — Supabase data operations.
- `ReviewForm.jsx` — submit a 1–5 star review.
- `ReviewList.jsx` — list approved reviews with pagination.
- `ReviewSummary.jsx` — average rating and review count.
- `reviews.css` — component styling.

## Integration

Import the components where your product details are rendered:

```jsx
import ReviewForm from "./ReviewForm.jsx";
import ReviewList from "./ReviewList.jsx";
import ReviewSummary from "./ReviewSummary.jsx";

// supabase = your initialized Supabase client
// productId = current product ID
// userId = authenticated user's ID
<ReviewSummary supabase={supabase} productId={product.id} />
<ReviewForm
  supabase={supabase}
  productId={product.id}
  userId={user.id}
  onSubmitted={() => setReviewRefreshKey((key) => key + 1)}
/>
<ReviewList
  supabase={supabase}
  productId={product.id}
  refreshKey={reviewRefreshKey}
/>
```

The parent component should initialize `reviewRefreshKey` with React state:
`const [reviewRefreshKey, setReviewRefreshKey] = useState(0);`

## Supabase table

Create a `product_reviews` table with:
- `id` uuid primary key, default `gen_random_uuid()`
- `product_id` uuid (or the same type as your product primary key), not null
- `user_id` uuid, not null
- `rating` integer, not null, check constraint `rating between 1 and 5`
- `comment` text, default empty string
- `status` text, not null, default `'pending'`
- `created_at` timestamptz, not null, default `now()`

Recommended unique constraint: `unique(product_id, user_id)`.

## Security — important

Enable Row Level Security (RLS). A safe baseline is:
- Authenticated users may insert only when `user_id = auth.uid()`.
- Public/anonymous users may select only rows where `status = 'approved'`.
- Only trusted administrators may update `status` or delete reviews.

Enforce moderation permissions in Supabase RLS policies. Client-side code is not
a security boundary. Adapt the `product_id` type and policies to your existing schema.

## Notes

`getReviewSummary` currently calculates from the first 1,000 approved reviews.
For products with very high review volume, replace it with a database view or
server-side aggregate query. Test imports, table names, and RLS against your
existing project before deployment.
