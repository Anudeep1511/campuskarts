import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products"> & { profiles?: { full_name: string } | null };

const conditionLabels: Record<string, string> = {
  new: "New",
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
};

export function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.images?.[0] || "/placeholder.svg";

  return (
    <Link to={`/product/${product.id}`}>
      <Card className="group overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-300 bg-card">
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm line-clamp-2 leading-tight">{product.title}</h3>
          </div>
          <p className="mt-2 text-lg font-bold text-primary">
            ${Number(product.price).toFixed(2)}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant="secondary" className="text-xs font-normal">
              {conditionLabels[product.condition] || product.condition}
            </Badge>
            <Badge variant="outline" className="text-xs font-normal">
              {product.category}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {product.profiles?.full_name && `by ${product.profiles.full_name} · `}
            {formatDistanceToNow(new Date(product.created_at), { addSuffix: true })}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
