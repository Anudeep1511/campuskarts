import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, ShoppingCart, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";

type ProductWithSeller = Tables<"products"> & { profiles: { full_name: string } | null };

const categories = ["All", "Electronics", "Books", "Clothing", "Furniture", "Stationery", "Sports", "Other"];
const conditions = ["All", "new", "like_new", "good", "fair", "poor"];

export default function Index() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductWithSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState("All");
  const [condition, setCondition] = useState("All");
  const { user } = useAuth();

  useEffect(() => {
    fetchProducts();
  }, [category, condition, searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    let query = supabase
      .from("products")
      .select("*, profiles(full_name)")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    const searchTerm = searchParams.get("search");
    if (searchTerm) query = query.ilike("title", `%${searchTerm}%`);
    if (category !== "All") query = query.eq("category", category);
    if (condition !== "All") query = query.eq("condition", condition as any);

    const { data } = await query;
    setProducts((data as unknown as ProductWithSeller[]) || []);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setSearchParams({ search: search.trim() });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero section */}
      {!searchParams.get("search") && category === "All" && (
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/5 py-16 md:py-24">
          <div className="container text-center">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-3xl mx-auto leading-[1.1]">
              Buy & Sell Within Your{" "}
              <span className="text-primary">Campus</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
              The trusted marketplace for college students. Find great deals on textbooks, electronics, and more from fellow students.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              {user ? (
                <Button size="lg" asChild>
                  <Link to="/sell"><Plus className="mr-2 h-4 w-4" /> Sell a Product</Link>
                </Button>
              ) : (
                <Button size="lg" asChild>
                  <Link to="/signup">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Filters & Products */}
      <section className="container py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex-1 w-full md:max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </form>
          <div className="flex gap-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={condition} onValueChange={setCondition}>
              <SelectTrigger className="w-[130px]"><SelectValue placeholder="Condition" /></SelectTrigger>
              <SelectContent>
                {conditions.map((c) => (
                  <SelectItem key={c} value={c}>{c === "All" ? "All" : c.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <h2 className="mt-4 text-xl font-semibold">No products yet</h2>
            <p className="mt-2 text-muted-foreground">Be the first to list something!</p>
            {user && (
              <Button className="mt-4" asChild>
                <Link to="/sell"><Plus className="mr-2 h-4 w-4" /> Sell a Product</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
