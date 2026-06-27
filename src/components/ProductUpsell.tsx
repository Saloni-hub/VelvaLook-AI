import SafeImage from "@/components/SafeImage";
import type { RetailProduct } from "@/lib/types";

interface ProductUpsellProps {
  products: RetailProduct[];
  parlorName?: string;
}

export default function ProductUpsell({ products, parlorName }: ProductUpsellProps) {
  if (products.length === 0) return null;

  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
      <h3 className="mb-1 text-lg font-semibold text-rose-950">Recommended for You</h3>
      <p className="mb-4 text-sm text-rose-900/50">
        Products {parlorName ? `at ${parlorName}` : "matched to your skin & hair profile"}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {products.map((p) => (
          <div key={p.id} className="flex gap-3 rounded-xl border border-rose-100 p-3">
            <SafeImage
              src={p.imageUrl}
              alt={p.name}
              width={64}
              height={64}
              fallbackKind="product"
              className="rounded-lg object-cover"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-rose-950">{p.name}</p>
              <p className="text-xs capitalize text-rose-500">{p.category}</p>
              <p className="mt-1 text-xs text-rose-900/50 line-clamp-2">{p.description}</p>
              <p className="mt-1 text-sm font-semibold text-rose-600">₹{p.price.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
