import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";

type OrderWithProduct = Tables<"orders"> & { products: { title: string; images: string[] | null } | null };

const statusLabels: Record<string, string> = {
  paid: "Paid", seller_confirmed: "Confirmed", completed: "Completed", refunded: "Refunded", cancelled: "Cancelled",
};

const statusColors: Record<string, string> = {
  paid: "bg-accent/10 text-accent-foreground",
  seller_confirmed: "bg-primary/10 text-primary",
  completed: "bg-primary/10 text-primary",
  refunded: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
};

export default function Orders() {
  const { user } = useAuth();
  const [buyerOrders, setBuyerOrders] = useState<OrderWithProduct[]>([]);
  const [sellerOrders, setSellerOrders] = useState<OrderWithProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("orders").select("*, products(title, images)").eq("buyer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("orders").select("*, products(title, images)").eq("seller_id", user.id).order("created_at", { ascending: false }),
    ]).then(([buyerRes, sellerRes]) => {
      setBuyerOrders((buyerRes.data as OrderWithProduct[]) || []);
      setSellerOrders((sellerRes.data as OrderWithProduct[]) || []);
      setLoading(false);
    });
  }, [user]);

  const confirmOrder = async (orderId: string) => {
    const { error } = await supabase.from("orders").update({ status: "completed" }).eq("id", orderId);
    if (error) toast.error("Failed to update");
    else {
      toast.success("Order marked as completed");
      setSellerOrders((o) => o.map((x) => (x.id === orderId ? { ...x, status: "completed" as const } : x)));
    }
  };

  const OrderCard = ({ order, showConfirm }: { order: OrderWithProduct; showConfirm?: boolean }) => (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="h-14 w-14 rounded-lg overflow-hidden bg-muted flex-shrink-0">
          <img src={order.products?.images?.[0] || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium truncate">{order.products?.title || "Product"}</h3>
          <p className="text-sm text-muted-foreground">{formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}</p>
        </div>
        <p className="font-bold text-primary">${Number(order.amount).toFixed(2)}</p>
        <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
        {showConfirm && order.status === "paid" && (
          <Button size="sm" onClick={() => confirmOrder(order.id)}>Confirm</Button>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Orders</h1>
      <Tabs defaultValue="purchases">
        <TabsList>
          <TabsTrigger value="purchases">My Purchases</TabsTrigger>
          <TabsTrigger value="sales">My Sales</TabsTrigger>
        </TabsList>
        <TabsContent value="purchases" className="space-y-3 mt-4">
          {buyerOrders.length === 0 ? (
            <p className="text-center py-12 text-muted-foreground">No purchases yet</p>
          ) : buyerOrders.map((o) => <OrderCard key={o.id} order={o} />)}
        </TabsContent>
        <TabsContent value="sales" className="space-y-3 mt-4">
          {sellerOrders.length === 0 ? (
            <p className="text-center py-12 text-muted-foreground">No sales yet</p>
          ) : sellerOrders.map((o) => <OrderCard key={o.id} order={o} showConfirm />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
