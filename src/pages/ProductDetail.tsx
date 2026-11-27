import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type ProductWithSeller = Tables<"products"> & { profiles: { full_name: string; college_name: string | null } | null };

const conditionLabels: Record<string, string> = {
  new: "New", like_new: "Like New", good: "Good", fair: "Fair", poor: "Poor",
};

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductWithSeller | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase
      .from("products")
      .select("*, profiles(full_name, college_name)")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          toast.error("Product not found");
          navigate("/");
        } else {
          setProduct(data as unknown as ProductWithSeller);
        }
        setLoading(false);
      });
  }, [id, navigate]);

  if (loading || !product) {
    return <div className="flex min-h-[50vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  const images = product.images?.length ? product.images : ["/placeholder.svg"];
  const isOwner = user?.id === product.seller_id;

  return (
    <div className="container py-8 max-w-5xl">
      <Button variant="ghost" className="mb-6" onClick={() => navigate(-1)}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="aspect-square rounded-xl overflow-hidden bg-muted">
            <img src={images[selectedImage]} alt={product.title} className="h-full w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`h-16 w-16 rounded-lg overflow-hidden border-2 transition-colors ${i === selectedImage ? "border-primary" : "border-transparent"}`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex gap-2 mb-3">
            <Badge variant="secondary">{conditionLabels[product.condition]}</Badge>
            <Badge variant="outline">{product.category}</Badge>
          </div>
          <h1 className="text-3xl font-bold">{product.title}</h1>
          <p className="mt-3 text-3xl font-bold text-primary">${Number(product.price).toFixed(2)}</p>

          {product.description && (
            <p className="mt-4 text-muted-foreground leading-relaxed">{product.description}</p>
          )}

          <Card className="mt-6">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">{product.profiles?.full_name || "Unknown Seller"}</p>
                {product.profiles?.college_name && (
                  <p className="text-sm text-muted-foreground">{product.profiles.college_name}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <p className="mt-4 text-sm text-muted-foreground">
            Posted {formatDistanceToNow(new Date(product.created_at), { addSuffix: true })}
          </p>

          {!isOwner && user && product.status === "active" && (
            <Button size="lg" className="w-full mt-6">
              Buy This Product
            </Button>
          )}

          {!user && (
            <Button size="lg" className="w-full mt-6" asChild>
              <Link to="/login">Sign in to buy</Link>
            </Button>
          )}

          {isOwner && (
            <Button variant="outline" size="lg" className="w-full mt-6" asChild>
              <Link to={`/sell?edit=${product.id}`}>Edit Listing</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
