
-- Add a foreign key from products to profiles via seller_id → user_id
-- We need a view or just query differently. Let's add a direct FK reference.
ALTER TABLE public.products
ADD CONSTRAINT products_seller_profile_fkey
FOREIGN KEY (seller_id) REFERENCES public.profiles(user_id);
