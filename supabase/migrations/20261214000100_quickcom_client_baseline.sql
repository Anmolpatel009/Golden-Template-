-- QUICKCOM Golden Template: complete fresh-client database baseline.
-- Generated from the user-provided GT-SOURCE database audit exports.
-- Schema only: no products, categories, customers, orders, banners, storefront content,
-- auth users, product-image metadata, or Storage objects are seeded by this migration.
-- Four empty Storage bucket definitions are created as application infrastructure.
-- This baseline is intentionally fresh-database only; it must not run on an existing store.

BEGIN;

DO $quickcom_fresh_database_guard$
DECLARE
  v_existing_tables text;
  v_existing_buckets text;
  v_policy_collisions text;
BEGIN
  SELECT string_agg(format('%I', t.table_name), ', ' ORDER BY t.table_name)
    INTO v_existing_tables
  FROM information_schema.tables AS t
  WHERE t.table_schema = 'public'
    AND t.table_type = 'BASE TABLE'
    AND t.table_name = ANY (ARRAY['admin_users', 'bulk_order_enquiries', 'categories', 'category_banners', 'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published', 'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments', 'order_items', 'order_status_history', 'orders', 'product_images', 'products', 'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards', 'subcategories', 'wedding_return_gift_enquiries']);
  IF v_existing_tables IS NOT NULL THEN
    RAISE EXCEPTION 'QUICKCOM baseline refused: application tables already exist: %. Use a fresh Supabase project.', v_existing_tables;
  END IF;

  SELECT string_agg(b.id, ', ' ORDER BY b.id)
    INTO v_existing_buckets
  FROM storage.buckets AS b
  WHERE b.id = ANY (ARRAY['bulk-order-references','custom-bag-references','product-images','storefront-media']);
  IF v_existing_buckets IS NOT NULL THEN
    RAISE EXCEPTION 'QUICKCOM baseline refused: one or more application Storage buckets already exist: %. Review the target project before proceeding.', v_existing_buckets;
  END IF;

  SELECT string_agg(p.policyname, ', ' ORDER BY p.policyname)
    INTO v_policy_collisions
  FROM pg_policies AS p
  WHERE p.schemaname = 'storage'
    AND p.tablename = 'objects'
    AND p.policyname = ANY (ARRAY['Admins can delete product image files', 'Admins can delete storefront media files', 'Admins can update product image files', 'Admins can update storefront media files', 'Admins can upload product image files', 'Admins can upload storefront media files', 'Admins can view bulk order reference images', 'Public can upload bulk order references', 'Public can upload custom bag reference images', 'Public can view product image files', 'Public can view storefront media files']);
  IF v_policy_collisions IS NOT NULL THEN
    RAISE EXCEPTION 'QUICKCOM baseline refused: Storage policy names already exist: %. Review the target project before proceeding.', v_policy_collisions;
  END IF;
END;
$quickcom_fresh_database_guard$;

-- Harden defaults for objects created by the migration owner. Explicit grants follow below.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 1. Application tables. The order is alphabetic; all foreign keys are added after every table exists.
CREATE TABLE public."admin_users" (
  "user_id" uuid NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."bulk_order_enquiries" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "mobile" text NOT NULL,
  "email" text,
  "business_name" text,
  "category_id" uuid,
  "product_id" uuid,
  "quantity" integer NOT NULL,
  "purpose" text NOT NULL,
  "message" text,
  "status" text DEFAULT 'new'::text NOT NULL,
  "admin_notes" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "reference_image_path" text,
  "bag_size" text,
  "delivery_pincode" varchar(6),
  "delivery_timeline" text
);

CREATE TABLE public."categories" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "image_url" text
);

CREATE TABLE public."category_banners" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "category_id" uuid NOT NULL,
  "image_url" text NOT NULL,
  "alt_text" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "mobile_image_url" text
);

CREATE TABLE public."collection_banners" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "slot" integer NOT NULL,
  "image_url" text NOT NULL,
  "alt_text" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."gt_storefront_config_drafts" (
  "id" boolean DEFAULT true NOT NULL,
  "config" jsonb NOT NULL,
  "updated_by" uuid,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."gt_storefront_config_published" (
  "id" boolean DEFAULT true NOT NULL,
  "config" jsonb NOT NULL,
  "published_by" uuid,
  "published_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."homepage_banners" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "slot" integer NOT NULL,
  "image_url" text NOT NULL,
  "alt_text" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "destination_url" text
);

CREATE TABLE public."homepage_sections" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "section_key" text NOT NULL,
  "section_type" text NOT NULL,
  "eyebrow" text,
  "title" text,
  "description" text,
  "cta_text" text,
  "cta_url" text,
  "media_id" uuid,
  "display_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."inventory" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "product_id" uuid NOT NULL,
  "quantity" integer DEFAULT 0 NOT NULL,
  "reserved_quantity" integer DEFAULT 0 NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "low_stock_threshold" integer DEFAULT 10 NOT NULL
);

CREATE TABLE public."inventory_adjustments" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "product_id" uuid NOT NULL,
  "quantity_change" integer NOT NULL,
  "quantity_before" integer NOT NULL,
  "quantity_after" integer NOT NULL,
  "reason" text NOT NULL,
  "created_by" uuid NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."order_items" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "order_id" uuid NOT NULL,
  "product_id" uuid,
  "product_name" text NOT NULL,
  "product_sku" text,
  "quantity" integer NOT NULL,
  "unit_price" numeric(12,2) NOT NULL,
  "line_total" numeric(12,2) NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."order_status_history" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "order_id" uuid NOT NULL,
  "from_status" text,
  "to_status" text NOT NULL,
  "note" text,
  "actor_id" uuid NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."orders" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid,
  "status" text DEFAULT 'pending'::text NOT NULL,
  "subtotal" numeric(12,2) NOT NULL,
  "shipping_fee" numeric(12,2) DEFAULT 0 NOT NULL,
  "total" numeric(12,2) NOT NULL,
  "shipping_first_name" text NOT NULL,
  "shipping_last_name" text NOT NULL,
  "shipping_phone" text NOT NULL,
  "shipping_address" text NOT NULL,
  "shipping_city" text NOT NULL,
  "shipping_state" text NOT NULL,
  "shipping_country" text NOT NULL,
  "shipping_postal_code" text NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "payment_method" text,
  "payment_status" text DEFAULT 'pending'::text,
  "payment_id" text,
  "razorpay_order_id" text,
  "payment_failure_reason" text,
  "extra_charges_total" numeric(12,2) DEFAULT 0 NOT NULL,
  "promo_discount" numeric(12,2) DEFAULT 0 NOT NULL,
  "promo_code" text,
  "pricing_breakdown" jsonb DEFAULT '{}'::jsonb NOT NULL
);

CREATE TABLE public."product_images" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "product_id" uuid NOT NULL,
  "image_url" text NOT NULL,
  "alt_text" text,
  "display_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."products" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "category_id" uuid,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text,
  "price" numeric(12,2) NOT NULL,
  "compare_at_price" numeric(12,2),
  "sku" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "subcategory_id" uuid,
  "short_description" text,
  "display_order" integer DEFAULT 0 NOT NULL,
  "minimum_order_quantity" integer DEFAULT 1 NOT NULL,
  "category_display_order" integer
);

CREATE TABLE public."profiles" (
  "id" uuid NOT NULL,
  "first_name" text,
  "last_name" text,
  "phone" text,
  "country" text DEFAULT 'India'::text,
  "onboarding_complete" boolean DEFAULT false NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."razorpay_webhook_events" (
  "event_id" text NOT NULL,
  "event_type" text NOT NULL,
  "processed_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."storefront_media" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "media_type" text NOT NULL,
  "title" text NOT NULL,
  "file_url" text NOT NULL,
  "thumbnail_url" text,
  "alt_text" text,
  "mime_type" text,
  "file_size" bigint,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."storefront_nav_cards" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "card_type" text NOT NULL,
  "category_id" uuid,
  "subcategory_id" uuid,
  "product_id" uuid,
  "title" text NOT NULL,
  "image_url" text,
  "href" text,
  "is_active" boolean DEFAULT true NOT NULL,
  "display_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."subcategories" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "category_id" uuid NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text,
  "display_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE public."wedding_return_gift_enquiries" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "bride_name" text NOT NULL,
  "groom_name" text NOT NULL,
  "wedding_date" date,
  "guest_range" text NOT NULL,
  "gift_choice" text NOT NULL,
  "status" text DEFAULT 'new'::text NOT NULL,
  "admin_notes" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  "contact_number" text
);

-- 2. Constraints (primary keys, unique constraints, foreign keys and checks).
ALTER TABLE public."admin_users" ADD CONSTRAINT "admin_users_pkey" PRIMARY KEY (user_id);
ALTER TABLE public."bulk_order_enquiries" ADD CONSTRAINT "bulk_order_enquiries_delivery_timeline_check" CHECK (delivery_timeline IS NULL OR (delivery_timeline = ANY (ARRAY['urgent'::text, 'within_7_days'::text, 'within_15_days'::text, 'flexible'::text])));
ALTER TABLE public."bulk_order_enquiries" ADD CONSTRAINT "bulk_order_enquiries_pkey" PRIMARY KEY (id);
ALTER TABLE public."bulk_order_enquiries" ADD CONSTRAINT "bulk_order_enquiries_quantity_check" CHECK (quantity > 0);
ALTER TABLE public."bulk_order_enquiries" ADD CONSTRAINT "bulk_order_enquiries_status_check" CHECK (status = ANY (ARRAY['new'::text, 'contacted'::text, 'in_discussion'::text, 'converted'::text, 'closed'::text]));
ALTER TABLE public."categories" ADD CONSTRAINT "categories_pkey" PRIMARY KEY (id);
ALTER TABLE public."categories" ADD CONSTRAINT "categories_slug_key" UNIQUE (slug);
ALTER TABLE public."category_banners" ADD CONSTRAINT "category_banners_category_unique" UNIQUE (category_id);
ALTER TABLE public."category_banners" ADD CONSTRAINT "category_banners_pkey" PRIMARY KEY (id);
ALTER TABLE public."collection_banners" ADD CONSTRAINT "collection_banners_pkey" PRIMARY KEY (id);
ALTER TABLE public."collection_banners" ADD CONSTRAINT "collection_banners_slot_check" CHECK (slot >= 1 AND slot <= 4);
ALTER TABLE public."collection_banners" ADD CONSTRAINT "collection_banners_slot_unique" UNIQUE (slot);
ALTER TABLE public."gt_storefront_config_drafts" ADD CONSTRAINT "gt_storefront_config_drafts_id_check" CHECK (id = true);
ALTER TABLE public."gt_storefront_config_drafts" ADD CONSTRAINT "gt_storefront_config_drafts_pkey" PRIMARY KEY (id);
ALTER TABLE public."gt_storefront_config_published" ADD CONSTRAINT "gt_storefront_config_published_id_check" CHECK (id = true);
ALTER TABLE public."gt_storefront_config_published" ADD CONSTRAINT "gt_storefront_config_published_pkey" PRIMARY KEY (id);
ALTER TABLE public."homepage_banners" ADD CONSTRAINT "homepage_banners_pkey" PRIMARY KEY (id);
ALTER TABLE public."homepage_banners" ADD CONSTRAINT "homepage_banners_slot_check" CHECK (slot >= 1 AND slot <= 4);
ALTER TABLE public."homepage_banners" ADD CONSTRAINT "homepage_banners_slot_key" UNIQUE (slot);
ALTER TABLE public."homepage_sections" ADD CONSTRAINT "homepage_sections_pkey" PRIMARY KEY (id);
ALTER TABLE public."homepage_sections" ADD CONSTRAINT "homepage_sections_section_key_key" UNIQUE (section_key);
ALTER TABLE public."inventory" ADD CONSTRAINT "inventory_low_stock_threshold_check" CHECK (low_stock_threshold >= 0);
ALTER TABLE public."inventory" ADD CONSTRAINT "inventory_pkey" PRIMARY KEY (id);
ALTER TABLE public."inventory" ADD CONSTRAINT "inventory_product_id_key" UNIQUE (product_id);
ALTER TABLE public."inventory" ADD CONSTRAINT "inventory_quantity_check" CHECK (quantity >= 0);
ALTER TABLE public."inventory" ADD CONSTRAINT "inventory_reserved_quantity_check" CHECK (reserved_quantity >= 0);
ALTER TABLE public."inventory" ADD CONSTRAINT "inventory_reserved_valid" CHECK (reserved_quantity <= quantity);
ALTER TABLE public."inventory_adjustments" ADD CONSTRAINT "inventory_adjustments_after_nonnegative" CHECK (quantity_after >= 0);
ALTER TABLE public."inventory_adjustments" ADD CONSTRAINT "inventory_adjustments_pkey" PRIMARY KEY (id);
ALTER TABLE public."order_items" ADD CONSTRAINT "order_items_line_total_check" CHECK (line_total >= 0::numeric);
ALTER TABLE public."order_items" ADD CONSTRAINT "order_items_pkey" PRIMARY KEY (id);
ALTER TABLE public."order_items" ADD CONSTRAINT "order_items_quantity_check" CHECK (quantity > 0);
ALTER TABLE public."order_items" ADD CONSTRAINT "order_items_unit_price_check" CHECK (unit_price >= 0::numeric);
ALTER TABLE public."order_status_history" ADD CONSTRAINT "order_status_history_pkey" PRIMARY KEY (id);
ALTER TABLE public."orders" ADD CONSTRAINT "orders_pkey" PRIMARY KEY (id);
ALTER TABLE public."orders" ADD CONSTRAINT "orders_shipping_fee_check" CHECK (shipping_fee >= 0::numeric);
ALTER TABLE public."orders" ADD CONSTRAINT "orders_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'processing'::text, 'shipped'::text, 'delivered'::text, 'cancelled'::text]));
ALTER TABLE public."orders" ADD CONSTRAINT "orders_subtotal_check" CHECK (subtotal >= 0::numeric);
ALTER TABLE public."orders" ADD CONSTRAINT "orders_total_check" CHECK (total >= 0::numeric);
ALTER TABLE public."product_images" ADD CONSTRAINT "product_images_display_order_check" CHECK (display_order >= 0);
ALTER TABLE public."product_images" ADD CONSTRAINT "product_images_pkey" PRIMARY KEY (id);
ALTER TABLE public."products" ADD CONSTRAINT "products_compare_at_price_check" CHECK (compare_at_price >= 0::numeric);
ALTER TABLE public."products" ADD CONSTRAINT "products_display_order_check" CHECK (display_order >= 0);
ALTER TABLE public."products" ADD CONSTRAINT "products_minimum_order_quantity_check" CHECK (minimum_order_quantity >= 1);
ALTER TABLE public."products" ADD CONSTRAINT "products_pkey" PRIMARY KEY (id);
ALTER TABLE public."products" ADD CONSTRAINT "products_price_check" CHECK (price >= 0::numeric);
ALTER TABLE public."products" ADD CONSTRAINT "products_sku_key" UNIQUE (sku);
ALTER TABLE public."products" ADD CONSTRAINT "products_slug_key" UNIQUE (slug);
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_pkey" PRIMARY KEY (id);
ALTER TABLE public."razorpay_webhook_events" ADD CONSTRAINT "razorpay_webhook_events_pkey" PRIMARY KEY (event_id);
ALTER TABLE public."storefront_media" ADD CONSTRAINT "storefront_media_media_type_check" CHECK (media_type = ANY (ARRAY['image'::text, 'video'::text]));
ALTER TABLE public."storefront_media" ADD CONSTRAINT "storefront_media_pkey" PRIMARY KEY (id);
ALTER TABLE public."storefront_nav_cards" ADD CONSTRAINT "storefront_nav_cards_card_type_check" CHECK (card_type = ANY (ARRAY['category'::text, 'subcategory'::text, 'product'::text, 'custom'::text]));
ALTER TABLE public."storefront_nav_cards" ADD CONSTRAINT "storefront_nav_cards_pkey" PRIMARY KEY (id);
ALTER TABLE public."storefront_nav_cards" ADD CONSTRAINT "storefront_nav_cards_source_check" CHECK (card_type = 'category'::text AND category_id IS NOT NULL AND subcategory_id IS NULL AND product_id IS NULL OR card_type = 'subcategory'::text AND subcategory_id IS NOT NULL AND category_id IS NULL AND product_id IS NULL OR card_type = 'product'::text AND product_id IS NOT NULL AND category_id IS NULL AND subcategory_id IS NULL OR card_type = 'custom'::text AND category_id IS NULL AND subcategory_id IS NULL AND product_id IS NULL);
ALTER TABLE public."subcategories" ADD CONSTRAINT "subcategories_category_slug_unique" UNIQUE (category_id, slug);
ALTER TABLE public."subcategories" ADD CONSTRAINT "subcategories_pkey" PRIMARY KEY (id);
ALTER TABLE public."wedding_return_gift_enquiries" ADD CONSTRAINT "wedding_return_gift_enquiries_bride_name_check" CHECK (char_length(btrim(bride_name)) >= 1 AND char_length(btrim(bride_name)) <= 24);
ALTER TABLE public."wedding_return_gift_enquiries" ADD CONSTRAINT "wedding_return_gift_enquiries_gift_choice_check" CHECK (gift_choice = ANY (ARRAY['Jute hamper bag'::text, 'Potli bag'::text, 'Saree cover'::text, 'Printed jute tote'::text, 'Help me choose'::text]));
ALTER TABLE public."wedding_return_gift_enquiries" ADD CONSTRAINT "wedding_return_gift_enquiries_groom_name_check" CHECK (char_length(btrim(groom_name)) >= 1 AND char_length(btrim(groom_name)) <= 24);
ALTER TABLE public."wedding_return_gift_enquiries" ADD CONSTRAINT "wedding_return_gift_enquiries_guest_range_check" CHECK (guest_range = ANY (ARRAY['50–100'::text, '100–300'::text, '300–700'::text, '700+'::text]));
ALTER TABLE public."wedding_return_gift_enquiries" ADD CONSTRAINT "wedding_return_gift_enquiries_pkey" PRIMARY KEY (id);
ALTER TABLE public."wedding_return_gift_enquiries" ADD CONSTRAINT "wedding_return_gift_enquiries_status_check" CHECK (status = ANY (ARRAY['new'::text, 'contacted'::text, 'in_discussion'::text, 'converted'::text, 'closed'::text]));


-- Foreign keys are added after every referenced primary/unique key exists.
ALTER TABLE public."admin_users" ADD CONSTRAINT "admin_users_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."bulk_order_enquiries" ADD CONSTRAINT "bulk_order_enquiries_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;
ALTER TABLE public."bulk_order_enquiries" ADD CONSTRAINT "bulk_order_enquiries_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;
ALTER TABLE public."category_banners" ADD CONSTRAINT "category_banners_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;
ALTER TABLE public."gt_storefront_config_drafts" ADD CONSTRAINT "gt_storefront_config_drafts_updated_by_fkey" FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public."gt_storefront_config_published" ADD CONSTRAINT "gt_storefront_config_published_published_by_fkey" FOREIGN KEY (published_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public."homepage_sections" ADD CONSTRAINT "homepage_sections_media_id_fkey" FOREIGN KEY (media_id) REFERENCES public.storefront_media(id) ON DELETE SET NULL;
ALTER TABLE public."inventory" ADD CONSTRAINT "inventory_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
ALTER TABLE public."inventory_adjustments" ADD CONSTRAINT "inventory_adjustments_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id);
ALTER TABLE public."inventory_adjustments" ADD CONSTRAINT "inventory_adjustments_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
ALTER TABLE public."order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;
ALTER TABLE public."order_items" ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;
ALTER TABLE public."order_status_history" ADD CONSTRAINT "order_status_history_actor_id_fkey" FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE RESTRICT;
ALTER TABLE public."order_status_history" ADD CONSTRAINT "order_status_history_order_id_fkey" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;
ALTER TABLE public."orders" ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE RESTRICT;
ALTER TABLE public."product_images" ADD CONSTRAINT "product_images_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
ALTER TABLE public."products" ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;
ALTER TABLE public."products" ADD CONSTRAINT "products_subcategory_id_fkey" FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."storefront_nav_cards" ADD CONSTRAINT "storefront_nav_cards_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;
ALTER TABLE public."storefront_nav_cards" ADD CONSTRAINT "storefront_nav_cards_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
ALTER TABLE public."storefront_nav_cards" ADD CONSTRAINT "storefront_nav_cards_subcategory_id_fkey" FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE CASCADE;
ALTER TABLE public."subcategories" ADD CONSTRAINT "subcategories_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE RESTRICT;

-- 3. Additional non-constraint indexes.
CREATE INDEX bulk_order_enquiries_created_at_idx ON public.bulk_order_enquiries USING btree (created_at DESC);
CREATE INDEX bulk_order_enquiries_status_idx ON public.bulk_order_enquiries USING btree (status);
CREATE INDEX category_banners_active_category_idx ON public.category_banners USING btree (is_active, category_id);
CREATE INDEX collection_banners_active_slot_idx ON public.collection_banners USING btree (is_active, slot);
CREATE INDEX homepage_banners_active_slot_idx ON public.homepage_banners USING btree (is_active, slot);
CREATE INDEX homepage_sections_order_idx ON public.homepage_sections USING btree (is_active, display_order);
CREATE INDEX inventory_product_id_idx ON public.inventory USING btree (product_id);
CREATE INDEX order_items_order_id_idx ON public.order_items USING btree (order_id);
CREATE INDEX order_items_product_id_idx ON public.order_items USING btree (product_id);
CREATE INDEX order_status_history_order_created_idx ON public.order_status_history USING btree (order_id, created_at DESC);
CREATE INDEX orders_created_at_idx ON public.orders USING btree (created_at DESC);
CREATE UNIQUE INDEX orders_razorpay_order_id_key ON public.orders USING btree (razorpay_order_id) WHERE (razorpay_order_id IS NOT NULL);
CREATE INDEX orders_status_idx ON public.orders USING btree (status);
CREATE INDEX orders_user_id_idx ON public.orders USING btree (user_id);
CREATE INDEX product_images_product_id_idx ON public.product_images USING btree (product_id);
CREATE INDEX idx_products_category_display_order ON public.products USING btree (category_id, category_display_order, created_at DESC, id);
CREATE INDEX idx_products_subcategory_id ON public.products USING btree (subcategory_id);
CREATE INDEX products_active_idx ON public.products USING btree (is_active);
CREATE INDEX products_category_id_idx ON public.products USING btree (category_id);
CREATE INDEX products_created_at_idx ON public.products USING btree (created_at DESC);
CREATE INDEX products_display_order_idx ON public.products USING btree (display_order, created_at DESC);
CREATE INDEX storefront_media_active_idx ON public.storefront_media USING btree (is_active, created_at DESC);
CREATE INDEX storefront_nav_cards_category_idx ON public.storefront_nav_cards USING btree (category_id);
CREATE INDEX storefront_nav_cards_order_idx ON public.storefront_nav_cards USING btree (is_active, display_order);
CREATE INDEX storefront_nav_cards_product_idx ON public.storefront_nav_cards USING btree (product_id);
CREATE INDEX storefront_nav_cards_subcategory_idx ON public.storefront_nav_cards USING btree (subcategory_id);
CREATE INDEX idx_subcategories_active ON public.subcategories USING btree (is_active);
CREATE INDEX idx_subcategories_category_id ON public.subcategories USING btree (category_id);
CREATE INDEX wedding_return_gift_enquiries_created_at_idx ON public.wedding_return_gift_enquiries USING btree (created_at DESC);
CREATE INDEX wedding_return_gift_enquiries_status_idx ON public.wedding_return_gift_enquiries USING btree (status);

-- 4. Application routines. Definitions are sourced from the audited live schema, with the current
-- GT-SOURCE reserved-stock adjustment implementation taking precedence over the older DB snapshot.
CREATE OR REPLACE FUNCTION public.adjust_inventory(
  p_product_id uuid,
  p_quantity_change integer,
  p_reason text
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$;
DECLARE
  current_quantity integer;
  current_reserved_quantity integer;
  new_quantity integer;
  admin_user_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized'
      USING ERRCODE = '42501';
  END IF;

  IF p_product_id IS NULL THEN
    RAISE EXCEPTION 'Product ID is required'
      USING ERRCODE = '22023';
  END IF;

  IF p_quantity_change IS NULL OR p_quantity_change = 0 THEN
    RAISE EXCEPTION 'Quantity change cannot be zero'
      USING ERRCODE = '22023';
  END IF;

  IF p_reason IS NULL OR BTRIM(p_reason) = '' THEN
    RAISE EXCEPTION 'Adjustment reason is required'
      USING ERRCODE = '22023';
  END IF;

  admin_user_id := auth.uid();

  SELECT i.quantity, i.reserved_quantity
  INTO current_quantity, current_reserved_quantity
  FROM public.inventory AS i
  WHERE i.product_id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inventory record not found'
      USING ERRCODE = 'P0002';
  END IF;

  new_quantity := current_quantity + p_quantity_change;

  IF new_quantity < 0 THEN
    RAISE EXCEPTION
      'Insufficient stock. Current quantity: %, requested change: %',
      current_quantity,
      p_quantity_change
      USING ERRCODE = '23514';
  END IF;

  IF new_quantity < current_reserved_quantity THEN
    RAISE EXCEPTION
      'Adjustment would reduce on-hand stock below reserved quantity. Current reserved quantity: %, requested new quantity: %',
      current_reserved_quantity,
      new_quantity
      USING ERRCODE = '23514';
  END IF;

  UPDATE public.inventory
  SET
    quantity = new_quantity,
    updated_at = now()
  WHERE product_id = p_product_id;

  INSERT INTO public.inventory_adjustments (
    product_id,
    quantity_change,
    quantity_before,
    quantity_after,
    reason,
    created_by
  )
  VALUES (
    p_product_id,
    p_quantity_change,
    current_quantity,
    new_quantity,
    BTRIM(p_reason),
    admin_user_id
  );

  RETURN new_quantity;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_catalog_reset_preview()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'products', (SELECT COUNT(*)::integer FROM public.products),
    'categories', (SELECT COUNT(*)::integer FROM public.categories),
    'subcategories', (SELECT COUNT(*)::integer FROM public.subcategories),
    'category_banners', (SELECT COUNT(*)::integer FROM public.category_banners),
    'storefront_nav_cards', (
      SELECT COUNT(*)::integer
      FROM public.storefront_nav_cards
      WHERE category_id IS NOT NULL
         OR subcategory_id IS NOT NULL
         OR product_id IS NOT NULL
    ),
    'product_images', (SELECT COUNT(*)::integer FROM public.product_images),
    'inventory', (SELECT COUNT(*)::integer FROM public.inventory),
    'inventory_adjustments', (SELECT COUNT(*)::integer FROM public.inventory_adjustments),
    'linked_order_items', (SELECT COUNT(*)::integer FROM public.order_items WHERE product_id IS NOT NULL),
    'product_image_storage_objects', (
      SELECT COUNT(*)::integer
      FROM storage.objects
      WHERE bucket_id = 'product-images'
    )
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_create_product_with_inventory(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_short_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer, p_minimum_order_quantity integer, p_low_stock_threshold integer)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$;
DECLARE
  v_product_id uuid;
  v_global_order integer;
  v_category_order integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required'
      USING ERRCODE = '42501';
  END IF;

  IF NULLIF(BTRIM(p_name), '') IS NULL THEN
    RAISE EXCEPTION 'Product name is required'
      USING ERRCODE = '22023';
  END IF;

  IF NULLIF(BTRIM(p_slug), '') IS NULL THEN
    RAISE EXCEPTION 'Product slug is required'
      USING ERRCODE = '22023';
  END IF;

  IF p_price IS NULL OR p_price < 0 THEN
    RAISE EXCEPTION 'Product price must be zero or greater'
      USING ERRCODE = '22023';
  END IF;

  IF p_compare_at_price IS NOT NULL AND p_compare_at_price < 0 THEN
    RAISE EXCEPTION 'Compare-at price must be zero or greater'
      USING ERRCODE = '22023';
  END IF;

  IF p_quantity IS NULL OR p_quantity < 0 THEN
    RAISE EXCEPTION 'Initial stock cannot be negative'
      USING ERRCODE = '22023';
  END IF;

  IF p_minimum_order_quantity IS NULL
     OR p_minimum_order_quantity < 1 THEN
    RAISE EXCEPTION 'Minimum order quantity must be at least 1'
      USING ERRCODE = '22023';
  END IF;

  IF p_low_stock_threshold IS NULL OR p_low_stock_threshold < 0 THEN
    RAISE EXCEPTION 'Low-stock threshold cannot be negative'
      USING ERRCODE = '22023';
  END IF;

  IF p_is_active IS NULL THEN
    RAISE EXCEPTION 'Product active status is required'
      USING ERRCODE = '22023';
  END IF;

  -- Validate and lock the selected category.
  IF p_category_id IS NULL THEN
    IF p_subcategory_id IS NOT NULL THEN
      RAISE EXCEPTION 'A subcategory requires a parent category'
        USING ERRCODE = '22023';
    END IF;

    v_category_order := NULL;
  ELSE
    PERFORM 1
    FROM public.categories AS c
    WHERE c.id = p_category_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Selected category does not exist'
        USING ERRCODE = '22023';
    END IF;

    -- Ensure the subcategory belongs to the selected category.
    IF p_subcategory_id IS NOT NULL THEN
      PERFORM 1
      FROM public.subcategories AS s
      WHERE s.id = p_subcategory_id
        AND s.category_id = p_category_id
      FOR SHARE;

      IF NOT FOUND THEN
        RAISE EXCEPTION
          'Selected subcategory does not belong to the selected category'
          USING ERRCODE = '22023';
      END IF;
    END IF;
  END IF;

  -- Serialize catalogue writes while assigning ordering positions.
  LOCK TABLE public.products IN SHARE ROW EXCLUSIVE MODE;

  SELECT COALESCE(MAX(p.display_order), 0) + 1
  INTO v_global_order
  FROM public.products AS p;

  IF p_category_id IS NOT NULL THEN
    SELECT COALESCE(MAX(p.category_display_order), 0) + 1
    INTO v_category_order
    FROM public.products AS p
    WHERE p.category_id = p_category_id;
  END IF;

  INSERT INTO public.products (
    category_id,
    subcategory_id,
    name,
    slug,
    description,
    short_description,
    price,
    compare_at_price,
    sku,
    is_active,
    display_order,
    minimum_order_quantity,
    category_display_order
  )
  VALUES (
    p_category_id,
    p_subcategory_id,
    BTRIM(p_name),
    LOWER(BTRIM(p_slug)),
    NULLIF(BTRIM(p_description), ''),
    NULLIF(BTRIM(p_short_description), ''),
    p_price,
    p_compare_at_price,
    NULLIF(BTRIM(p_sku), ''),
    p_is_active,
    v_global_order,
    p_minimum_order_quantity,
    v_category_order
  )
  RETURNING id INTO v_product_id;

  INSERT INTO public.inventory (
    product_id,
    quantity,
    reserved_quantity,
    low_stock_threshold,
    updated_at
  )
  VALUES (
    v_product_id,
    p_quantity,
    0,
    p_low_stock_threshold,
    now()
  );

  RETURN v_product_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_import_products_batch(p_rows jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$;
DECLARE
  v_item jsonb;
  v_results jsonb := '[]'::jsonb;
  v_source_row integer;
  v_product_id uuid;
  v_sku text;
  v_category_name text;
  v_category_slug text;
  v_subcategory_name text;
  v_subcategory_slug text;
  v_category_id uuid;
  v_subcategory_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;
  IF p_rows IS NULL OR jsonb_typeof(p_rows) <> 'array' THEN
    RAISE EXCEPTION 'Import rows must be supplied as a JSON array' USING ERRCODE = '22023';
  END IF;
  IF jsonb_array_length(p_rows) < 1 OR jsonb_array_length(p_rows) > 250 THEN
    RAISE EXCEPTION 'An import must contain between 1 and 250 rows' USING ERRCODE = '22023';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_rows)
  LOOP
    v_source_row := NULL;
    v_product_id := NULL;
    v_sku := NULL;
    v_category_name := NULL;
    v_category_slug := NULL;
    v_subcategory_name := NULL;
    v_subcategory_slug := NULL;
    v_category_id := NULL;
    v_subcategory_id := NULL;

    BEGIN
      IF jsonb_typeof(v_item) <> 'object' THEN
        RAISE EXCEPTION 'Import row must be an object' USING ERRCODE = '22023';
      END IF;

      v_source_row := NULLIF(v_item ->> 'source_row', '')::integer;
      IF v_source_row IS NULL OR v_source_row < 1 THEN
        RAISE EXCEPTION 'Source row number is invalid' USING ERRCODE = '22023';
      END IF;

      v_sku := NULLIF(BTRIM(v_item ->> 'sku'), '');
      IF v_sku IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.products AS p
        WHERE LOWER(BTRIM(p.sku)) = LOWER(v_sku)
      ) THEN
        RAISE EXCEPTION 'SKU already exists: %', v_sku USING ERRCODE = '23505';
      END IF;

      v_category_name := NULLIF(BTRIM(v_item ->> 'category_name'), '');
      v_category_slug := NULLIF(LOWER(BTRIM(v_item ->> 'category_slug')), '');
      v_subcategory_name := NULLIF(BTRIM(v_item ->> 'subcategory_name'), '');
      v_subcategory_slug := NULLIF(LOWER(BTRIM(v_item ->> 'subcategory_slug')), '');

      IF v_category_name IS NOT NULL THEN
        IF v_category_slug IS NULL THEN
          RAISE EXCEPTION 'Category name cannot be converted to a valid slug' USING ERRCODE = '22023';
        END IF;

        SELECT c.id
        INTO v_category_id
        FROM public.categories AS c
        WHERE LOWER(BTRIM(c.name)) = LOWER(v_category_name)
           OR LOWER(c.slug) = v_category_slug
        ORDER BY CASE WHEN LOWER(BTRIM(c.name)) = LOWER(v_category_name) THEN 0 ELSE 1 END
        LIMIT 1
        FOR UPDATE;

        IF v_category_id IS NULL THEN
          INSERT INTO public.categories (name, slug, is_active)
          VALUES (v_category_name, v_category_slug, TRUE)
          ON CONFLICT (slug) DO UPDATE
            SET is_active = TRUE, updated_at = now()
          RETURNING id INTO v_category_id;
        ELSE
          UPDATE public.categories
          SET is_active = TRUE, updated_at = now()
          WHERE id = v_category_id AND is_active = FALSE;
        END IF;
      END IF;

      IF v_subcategory_name IS NOT NULL THEN
        IF v_category_id IS NULL THEN
          RAISE EXCEPTION 'A subcategory requires a parent category' USING ERRCODE = '22023';
        END IF;
        IF v_subcategory_slug IS NULL THEN
          RAISE EXCEPTION 'Subcategory name cannot be converted to a valid slug' USING ERRCODE = '22023';
        END IF;

        SELECT s.id
        INTO v_subcategory_id
        FROM public.subcategories AS s
        WHERE s.category_id = v_category_id
          AND (
            LOWER(BTRIM(s.name)) = LOWER(v_subcategory_name)
            OR LOWER(s.slug) = v_subcategory_slug
          )
        ORDER BY CASE WHEN LOWER(BTRIM(s.name)) = LOWER(v_subcategory_name) THEN 0 ELSE 1 END
        LIMIT 1
        FOR UPDATE;

        IF v_subcategory_id IS NULL THEN
          INSERT INTO public.subcategories (category_id, name, slug, is_active)
          VALUES (v_category_id, v_subcategory_name, v_subcategory_slug, TRUE)
          ON CONFLICT (category_id, slug) DO UPDATE
            SET is_active = TRUE, updated_at = now()
          RETURNING id INTO v_subcategory_id;
        ELSE
          UPDATE public.subcategories
          SET is_active = TRUE, updated_at = now()
          WHERE id = v_subcategory_id AND is_active = FALSE;
        END IF;
      END IF;

      v_product_id := public.admin_create_product_with_inventory(
        v_category_id,
        v_subcategory_id,
        v_item ->> 'name',
        v_item ->> 'slug',
        NULLIF(v_item ->> 'description', ''),
        NULLIF(v_item ->> 'short_description', ''),
        (v_item ->> 'price')::numeric,
        NULLIF(v_item ->> 'compare_at_price', '')::numeric,
        v_sku,
        (v_item ->> 'is_active')::boolean,
        (v_item ->> 'quantity')::integer,
        (v_item ->> 'minimum_order_quantity')::integer,
        (v_item ->> 'low_stock_threshold')::integer
      );

      v_results := v_results || jsonb_build_array(jsonb_build_object(
        'source_row', v_source_row,
        'status', 'created',
        'product_id', v_product_id,
        'message', 'Product, inventory and required taxonomy are ready.'
      ));
    EXCEPTION WHEN OTHERS THEN
      v_results := v_results || jsonb_build_array(jsonb_build_object(
        'source_row', COALESCE(v_source_row, 0),
        'status', 'failed',
        'product_id', NULL,
        'message', LEFT(SQLERRM, 400)
      ));
    END;
  END LOOP;

  RETURN v_results;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_reorder_category_products(p_category_id uuid, p_product_ids uuid[])
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$;
DECLARE
    v_locked_category_id uuid;
    v_category_count integer;
    v_requested_count integer;
    v_distinct_count integer;
    v_matched_count integer;
    v_updated_count integer;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin() THEN
        RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
    END IF;

    IF p_category_id IS NULL OR p_product_ids IS NULL THEN
        RAISE EXCEPTION 'Category ID and product ID array are required'
            USING ERRCODE = '22023';
    END IF;

    -- Serialize reorder requests for this category.
    SELECT c.id INTO v_locked_category_id
    FROM public.categories AS c
    WHERE c.id = p_category_id
    FOR UPDATE;

    IF v_locked_category_id IS NULL THEN
        RAISE EXCEPTION 'Category does not exist or is not accessible'
            USING ERRCODE = '22023';
    END IF;

    v_requested_count := cardinality(p_product_ids);

    SELECT COUNT(DISTINCT supplied.product_id)::integer
    INTO v_distinct_count
    FROM unnest(p_product_ids) AS supplied(product_id);

    IF v_distinct_count <> v_requested_count THEN
        RAISE EXCEPTION 'Product IDs must be non-null and unique'
            USING ERRCODE = '22023';
    END IF;

    SELECT COUNT(*)::integer INTO v_category_count
    FROM public.products AS p
    WHERE p.category_id = p_category_id;

    SELECT COUNT(*)::integer INTO v_matched_count
    FROM public.products AS p
    WHERE p.category_id = p_category_id
      AND p.id = ANY (p_product_ids);

    IF v_requested_count <> v_category_count
       OR v_matched_count <> v_category_count THEN
        RAISE EXCEPTION
            'Ordering must include every product in the category exactly once (expected %, received %)',
            v_category_count, v_requested_count
            USING ERRCODE = '22023';
    END IF;

    UPDATE public.products AS p
    SET category_display_order = supplied.ordinality::integer
    FROM unnest(p_product_ids) WITH ORDINALITY
        AS supplied(product_id, ordinality)
    WHERE p.id = supplied.product_id
      AND p.category_id = p_category_id;

    GET DIAGNOSTICS v_updated_count = ROW_COUNT;
    IF v_updated_count <> v_category_count THEN
        RAISE EXCEPTION 'Ordering update incomplete (expected %, updated %)',
            v_category_count, v_updated_count
            USING ERRCODE = '40001';
    END IF;

    RETURN v_updated_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_reorder_global_products(p_product_ids uuid[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$;
DECLARE
  v_expected_count integer;
  v_requested_count integer;
  v_distinct_count integer;
  v_matched_count integer;
  v_updated_count integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required'
      USING ERRCODE = '42501';
  END IF;

  IF p_product_ids IS NULL THEN
    RAISE EXCEPTION 'Product ID array is required'
      USING ERRCODE = '22023';
  END IF;

  -- Prevent concurrent catalogue writes during ordering.
  LOCK TABLE public.products IN SHARE ROW EXCLUSIVE MODE;

  v_requested_count := cardinality(p_product_ids);

  SELECT COUNT(*)::integer
  INTO v_expected_count
  FROM public.products;

  SELECT COUNT(DISTINCT supplied.product_id)::integer
  INTO v_distinct_count
  FROM unnest(p_product_ids) AS supplied(product_id);

  IF v_distinct_count <> v_requested_count THEN
    RAISE EXCEPTION
      'Product IDs must be non-null and unique'
      USING ERRCODE = '22023';
  END IF;

  SELECT COUNT(*)::integer
  INTO v_matched_count
  FROM public.products AS p
  WHERE p.id = ANY (p_product_ids);

  IF v_requested_count <> v_expected_count
     OR v_matched_count <> v_expected_count THEN

    RAISE EXCEPTION
      'Global ordering must include every product exactly once (expected %, received %)',
      v_expected_count,
      v_requested_count
      USING ERRCODE = '22023';
  END IF;

  UPDATE public.products AS p
  SET
    display_order = supplied.ordinality::integer,
    updated_at = now()
  FROM unnest(p_product_ids) WITH ORDINALITY
    AS supplied(product_id, ordinality)
  WHERE p.id = supplied.product_id;

  GET DIAGNOSTICS v_updated_count = ROW_COUNT;

  IF v_updated_count <> v_expected_count THEN
    RAISE EXCEPTION
      'Global ordering update incomplete (expected %, updated %)',
      v_expected_count,
      v_updated_count
      USING ERRCODE = '40001';
  END IF;

  RETURN v_updated_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_reset_catalog(p_expected_products integer, p_expected_categories integer, p_expected_subcategories integer, p_expected_category_banners integer, p_expected_storefront_nav_cards integer, p_expected_product_images integer, p_expected_inventory integer, p_expected_inventory_adjustments integer, p_expected_linked_order_items integer, p_expected_product_image_storage_objects integer, p_confirmation text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$;
DECLARE
  v_products integer;
  v_categories integer;
  v_subcategories integer;
  v_category_banners integer;
  v_storefront_nav_cards integer;
  v_product_images integer;
  v_inventory integer;
  v_inventory_adjustments integer;
  v_linked_order_items integer;
  v_product_image_storage_objects integer;
  v_products_deleted integer := 0;
  v_categories_deleted integer := 0;
  v_subcategories_deleted integer := 0;
  v_category_banners_deleted integer := 0;
  v_storefront_nav_cards_deleted integer := 0;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  IF p_confirmation IS DISTINCT FROM 'CLEAR CATALOG' THEN
    RAISE EXCEPTION 'Explicit catalogue-reset confirmation is required' USING ERRCODE = '22023';
  END IF;

  IF p_expected_products IS NULL OR p_expected_products < 0
     OR p_expected_categories IS NULL OR p_expected_categories < 0
     OR p_expected_subcategories IS NULL OR p_expected_subcategories < 0
     OR p_expected_category_banners IS NULL OR p_expected_category_banners < 0
     OR p_expected_storefront_nav_cards IS NULL OR p_expected_storefront_nav_cards < 0
     OR p_expected_product_images IS NULL OR p_expected_product_images < 0
     OR p_expected_inventory IS NULL OR p_expected_inventory < 0
     OR p_expected_inventory_adjustments IS NULL OR p_expected_inventory_adjustments < 0
     OR p_expected_linked_order_items IS NULL OR p_expected_linked_order_items < 0
     OR p_expected_product_image_storage_objects IS NULL OR p_expected_product_image_storage_objects < 0 THEN
    RAISE EXCEPTION 'Catalogue preview counts are invalid. Refresh and try again.' USING ERRCODE = '22023';
  END IF;

  LOCK TABLE
    public.categories,
    public.subcategories,
    public.products,
    public.inventory,
    public.inventory_adjustments,
    public.product_images,
    public.category_banners,
    public.storefront_nav_cards,
    public.order_items,
    storage.objects
  IN SHARE ROW EXCLUSIVE MODE;

  SELECT COUNT(*)::integer INTO v_products FROM public.products;
  SELECT COUNT(*)::integer INTO v_categories FROM public.categories;
  SELECT COUNT(*)::integer INTO v_subcategories FROM public.subcategories;
  SELECT COUNT(*)::integer INTO v_category_banners FROM public.category_banners;
  SELECT COUNT(*)::integer INTO v_storefront_nav_cards
  FROM public.storefront_nav_cards
  WHERE category_id IS NOT NULL OR subcategory_id IS NOT NULL OR product_id IS NOT NULL;
  SELECT COUNT(*)::integer INTO v_product_images FROM public.product_images;
  SELECT COUNT(*)::integer INTO v_inventory FROM public.inventory;
  SELECT COUNT(*)::integer INTO v_inventory_adjustments FROM public.inventory_adjustments;
  SELECT COUNT(*)::integer INTO v_linked_order_items
  FROM public.order_items
  WHERE product_id IS NOT NULL;
  SELECT COUNT(*)::integer INTO v_product_image_storage_objects
  FROM storage.objects
  WHERE bucket_id = 'product-images';

  IF v_products <> p_expected_products
     OR v_categories <> p_expected_categories
     OR v_subcategories <> p_expected_subcategories
     OR v_category_banners <> p_expected_category_banners
     OR v_storefront_nav_cards <> p_expected_storefront_nav_cards
     OR v_product_images <> p_expected_product_images
     OR v_inventory <> p_expected_inventory
     OR v_inventory_adjustments <> p_expected_inventory_adjustments
     OR v_linked_order_items <> p_expected_linked_order_items
     OR v_product_image_storage_objects <> p_expected_product_image_storage_objects THEN
    RAISE EXCEPTION 'The catalogue changed after review. Nothing was deleted; refresh the preview and try again.'
      USING ERRCODE = '40001';
  END IF;

  -- Remove catalogue-linked navigation cards only. Standalone custom cards survive.
  DELETE FROM public.storefront_nav_cards
  WHERE category_id IS NOT NULL OR subcategory_id IS NOT NULL OR product_id IS NOT NULL;
  GET DIAGNOSTICS v_storefront_nav_cards_deleted = ROW_COUNT;

  -- Explicit primary-key predicates are required by the database safe-delete guard.
  DELETE FROM public.category_banners
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_category_banners_deleted = ROW_COUNT;

  -- Product cascades remove inventory, adjustments and image metadata.
  -- Historical order items and enquiries survive with nullable product references.
  DELETE FROM public.products
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_products_deleted = ROW_COUNT;

  DELETE FROM public.subcategories
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_subcategories_deleted = ROW_COUNT;

  DELETE FROM public.categories
  WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_categories_deleted = ROW_COUNT;

  IF EXISTS (SELECT 1 FROM public.products)
     OR EXISTS (SELECT 1 FROM public.subcategories)
     OR EXISTS (SELECT 1 FROM public.categories)
     OR EXISTS (SELECT 1 FROM public.category_banners)
     OR EXISTS (
       SELECT 1 FROM public.storefront_nav_cards
       WHERE category_id IS NOT NULL OR subcategory_id IS NOT NULL OR product_id IS NOT NULL
     )
     OR EXISTS (SELECT 1 FROM public.product_images)
     OR EXISTS (SELECT 1 FROM public.inventory)
     OR EXISTS (SELECT 1 FROM public.inventory_adjustments)
     OR EXISTS (SELECT 1 FROM public.order_items WHERE product_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Catalogue reset verification failed. Transaction rolled back.'
      USING ERRCODE = '40001';
  END IF;

  RETURN jsonb_build_object(
    'products_deleted', v_products_deleted,
    'categories_deleted', v_categories_deleted,
    'subcategories_deleted', v_subcategories_deleted,
    'category_banners_deleted', v_category_banners_deleted,
    'storefront_nav_cards_deleted', v_storefront_nav_cards_deleted,
    'product_images_deleted', v_product_images,
    'inventory_rows_deleted', v_inventory,
    'inventory_adjustments_deleted', v_inventory_adjustments,
    'order_item_snapshots_preserved', v_linked_order_items,
    'product_image_storage_objects_reviewed', v_product_image_storage_objects
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_transition_order_status(p_order_id uuid, p_new_status text, p_note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$;
DECLARE
  v_order public.orders%ROWTYPE;
  v_item record;
  v_on_hand integer;
  v_reserved integer;
  v_note text := NULLIF(BTRIM(p_note), '');
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin access required'
      USING ERRCODE = '42501';
  END IF;

  IF p_order_id IS NULL THEN
    RAISE EXCEPTION 'Order ID is required'
      USING ERRCODE = '22023';
  END IF;

  IF p_new_status IS NULL OR p_new_status NOT IN (
    'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'
  ) THEN
    RAISE EXCEPTION 'Unsupported target order status'
      USING ERRCODE = '22023';
  END IF;

  IF v_note IS NOT NULL AND length(v_note) > 1000 THEN
    RAISE EXCEPTION 'Admin note cannot exceed 1000 characters'
      USING ERRCODE = '22023';
  END IF;

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_order.status = p_new_status THEN
    RAISE EXCEPTION 'Order is already in status %', p_new_status
      USING ERRCODE = '22023';
  END IF;

  -- Enforce the current storefront order lifecycle.
  IF v_order.status = 'pending' THEN
    IF p_new_status <> 'confirmed' THEN
      RAISE EXCEPTION 'Pending orders can only be confirmed after payment or resolved by the payment flow'
        USING ERRCODE = '22023';
    END IF;

    IF v_order.payment_method = 'online'
       AND COALESCE(v_order.payment_status, 'pending') <> 'paid' THEN
      RAISE EXCEPTION 'An online order cannot be confirmed until payment is marked paid'
        USING ERRCODE = '22023';
    END IF;

  ELSIF v_order.status = 'confirmed' THEN
    IF p_new_status NOT IN ('processing', 'cancelled') THEN
      RAISE EXCEPTION 'Confirmed orders can only move to processing or cancelled'
        USING ERRCODE = '22023';
    END IF;

  ELSIF v_order.status = 'processing' THEN
    IF p_new_status NOT IN ('shipped', 'cancelled') THEN
      RAISE EXCEPTION 'Processing orders can only move to shipped or cancelled'
        USING ERRCODE = '22023';
    END IF;

  ELSIF v_order.status = 'shipped' THEN
    IF p_new_status <> 'delivered' THEN
      RAISE EXCEPTION 'Shipped orders can only move to delivered'
        USING ERRCODE = '22023';
    END IF;

  ELSE
    RAISE EXCEPTION 'Orders in status % cannot be changed', v_order.status
      USING ERRCODE = '22023';
  END IF;

  IF p_new_status = 'cancelled' AND v_note IS NULL THEN
    RAISE EXCEPTION 'A cancellation reason is required'
      USING ERRCODE = '22023';
  END IF;

  -- At shipment, convert reserved stock into fulfilled stock.
  -- At cancellation before shipment, release the reservation.
  IF p_new_status IN ('shipped', 'cancelled') THEN

    FOR v_item IN
      SELECT oi.product_id, SUM(oi.quantity)::integer AS quantity
      FROM public.order_items AS oi
      WHERE oi.order_id = p_order_id
      GROUP BY oi.product_id
      ORDER BY oi.product_id
    LOOP

      SELECT i.quantity, i.reserved_quantity
      INTO v_on_hand, v_reserved
      FROM public.inventory AS i
      WHERE i.product_id = v_item.product_id
      FOR UPDATE;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'Inventory record missing for product %',
          v_item.product_id
          USING ERRCODE = '23503';
      END IF;

      IF v_reserved < v_item.quantity THEN
        RAISE EXCEPTION
          'Reserved stock is insufficient for product % (reserved %, required %)',
          v_item.product_id, v_reserved, v_item.quantity
          USING ERRCODE = '23514';
      END IF;

      IF p_new_status = 'shipped' THEN

        IF v_on_hand < v_item.quantity THEN
          RAISE EXCEPTION
            'On-hand stock is insufficient for product % (available %, required %)',
            v_item.product_id, v_on_hand, v_item.quantity
            USING ERRCODE = '23514';
        END IF;

        UPDATE public.inventory
        SET quantity = quantity - v_item.quantity,
            reserved_quantity = reserved_quantity - v_item.quantity,
            updated_at = now()
        WHERE product_id = v_item.product_id;

      ELSE

        UPDATE public.inventory
        SET reserved_quantity = reserved_quantity - v_item.quantity,
            updated_at = now()
        WHERE product_id = v_item.product_id;

      END IF;

    END LOOP;
  END IF;

  UPDATE public.orders
  SET status = p_new_status,
      updated_at = now()
  WHERE id = p_order_id;

  INSERT INTO public.order_status_history (
    order_id,
    from_status,
    to_status,
    note,
    actor_id
  )
  VALUES (
    p_order_id,
    v_order.status,
    p_new_status,
    v_note,
    auth.uid()
  );

  RETURN jsonb_build_object(
    'order_id', p_order_id,
    'previous_status', v_order.status,
    'new_status', p_new_status,
    'inventory_adjusted', p_new_status IN ('shipped', 'cancelled')
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.attach_razorpay_order_id(p_order_id uuid, p_razorpay_order_id text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_user_id uuid;
  v_status text;
  v_payment_status text;
  v_payment_method text;
  v_existing_razorpay_order_id text;
begin
  if auth.uid() is null then
    raise exception 'Unauthorized.';
  end if;

  if p_razorpay_order_id is null
     or trim(p_razorpay_order_id) = '' then
    raise exception 'Razorpay order ID is required.';
  end if;

  select
    user_id,
    status,
    payment_status,
    payment_method,
    razorpay_order_id
  into
    v_user_id,
    v_status,
    v_payment_status,
    v_payment_method,
    v_existing_razorpay_order_id
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_user_id <> auth.uid() then
    raise exception 'Unauthorized.';
  end if;

  if v_payment_method <> 'online' then
    raise exception 'Only online orders can use Razorpay.';
  end if;

  if v_status <> 'pending' or v_payment_status <> 'pending' then
    raise exception 'Order is not pending payment.';
  end if;

  if v_existing_razorpay_order_id is not null then
    if v_existing_razorpay_order_id = p_razorpay_order_id then
      return p_order_id;
    end if;

    raise exception 'Razorpay order ID is already attached.';
  end if;

  update public.orders
  set
    razorpay_order_id = trim(p_razorpay_order_id),
    updated_at = now()
  where id = p_order_id;

  return p_order_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.calculate_checkout_pricing(p_items jsonb, p_promo_code text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_config jsonb := '{}'::jsonb;
  v_item jsonb;
  v_charge jsonb;
  v_promo jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_price numeric;
  v_category_id text;
  v_subcategory_id text;
  v_subtotal numeric(12,2) := 0;
  v_delivery_fee numeric(12,2) := 0;
  v_delivery_amount numeric(12,2) := 80;
  v_threshold numeric(12,2) := 999;
  v_threshold_is_null boolean := false;
  v_charges_total numeric(12,2) := 0;
  v_charge_amount numeric(12,2);
  v_match_quantity integer;
  v_extra_lines jsonb := '[]'::jsonb;
  v_promo_code text := upper(trim(coalesce(p_promo_code, '')));
  v_promo_discount numeric(12,2) := 0;
  v_promo_valid boolean := true;
  v_total numeric(12,2) := 0;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty.';
  end if;

  begin
    select description::jsonb into v_config
    from public.homepage_sections
    where section_key = 'checkout_pricing_config' and is_active = true
    limit 1;
  exception when others then
    v_config := '{}'::jsonb;
  end;
  v_config := coalesce(v_config, '{}'::jsonb);
  v_delivery_amount := greatest(0, coalesce(nullif(v_config->>'deliveryFeeAmount','')::numeric, 80));
  v_threshold_is_null := (v_config ? 'freeDeliveryThreshold' and v_config->'freeDeliveryThreshold' = 'null'::jsonb);
  if not v_threshold_is_null then
    begin
      v_threshold := coalesce(nullif(v_config->>'freeDeliveryThreshold','')::numeric, 999);
    exception when others then
      v_threshold := 999;
    end;
  end if;

  for v_item in select value from jsonb_array_elements(p_items) as e(value) loop
    v_product_id := nullif(v_item->>'productId','')::uuid;
    v_quantity := nullif(v_item->>'quantity','')::integer;
    if v_product_id is null or v_quantity is null or v_quantity < 1 then
      raise exception 'Invalid cart item.';
    end if;
    select p.price, p.category_id::text, p.subcategory_id::text
      into v_price, v_category_id, v_subcategory_id
    from public.products p where p.id = v_product_id;
    if not found then raise exception 'Product is unavailable.'; end if;
    if v_price is null or v_price < 0 then raise exception 'Invalid product price.'; end if;
    v_subtotal := v_subtotal + (v_price * v_quantity);
  end loop;

  if not v_threshold_is_null and v_subtotal >= v_threshold then
    v_delivery_fee := 0;
  else
    v_delivery_fee := v_delivery_amount;
  end if;

  if jsonb_typeof(v_config->'charges') = 'array' then
    for v_charge in select value from jsonb_array_elements(v_config->'charges') as c(value) loop
      if coalesce(v_charge->>'active','true') <> 'false' then
        v_charge_amount := greatest(0, coalesce(nullif(v_charge->>'amount','')::numeric, 0));
        if v_charge_amount > 0 and coalesce(v_charge->>'categoryId','') <> '' then
          select coalesce(sum((e.value->>'quantity')::integer),0)::integer
            into v_match_quantity
          from jsonb_array_elements(p_items) as e(value)
          join public.products p on p.id = nullif(e.value->>'productId','')::uuid
          where p.category_id::text = v_charge->>'categoryId'
            and (coalesce(v_charge->>'subcategoryId','') = ''
              or p.subcategory_id::text = v_charge->>'subcategoryId');
          if coalesce(v_match_quantity,0) > 0 then
            if v_charge->>'application' = 'once_per_order' then
              v_charges_total := v_charges_total + v_charge_amount;
              v_extra_lines := v_extra_lines || jsonb_build_array(jsonb_build_object(
                'id', v_charge->>'id', 'label', coalesce(nullif(v_charge->>'label',''),'Extra charge'),
                'amount', v_charge_amount, 'application', 'once_per_order'));
            else
              v_charges_total := v_charges_total + (v_charge_amount * v_match_quantity);
              v_extra_lines := v_extra_lines || jsonb_build_array(jsonb_build_object(
                'id', v_charge->>'id', 'label', coalesce(nullif(v_charge->>'label',''),'Extra charge'),
                'amount', v_charge_amount * v_match_quantity, 'application', 'per_item'));
            end if;
          end if;
        end if;
      end if;
    end loop;
  end if;

  if v_promo_code <> '' then
    v_promo_valid := false;
    if jsonb_typeof(v_config->'promoCodes') = 'array' then
      for v_promo in select value from jsonb_array_elements(v_config->'promoCodes') as p(value) loop
        if upper(coalesce(v_promo->>'code','')) = v_promo_code
           and coalesce(v_promo->>'active','true') <> 'false' then
          v_promo_valid := true;
          v_promo_discount := least(v_subtotal, greatest(0, coalesce(nullif(v_promo->>'discountAmount','')::numeric, 0)));
          exit;
        end if;
      end loop;
    end if;
  end if;
  v_total := greatest(0, v_subtotal + v_delivery_fee + v_charges_total - v_promo_discount);
  return jsonb_build_object(
    'subtotal', round(v_subtotal,2),
    'shippingFee', round(v_delivery_fee,2),
    'extraCharges', v_extra_lines,
    'extraChargesTotal', round(v_charges_total,2),
    'promoCode', case when v_promo_valid and v_promo_discount > 0 then v_promo_code else null end,
    'promoDiscount', round(v_promo_discount,2),
    'validPromo', v_promo_valid,
    'total', round(v_total,2)
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.cancel_pending_online_order(p_order_id uuid, p_reason text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_order_user_id uuid;
  v_status text;
  v_payment_method text;
  v_item record;
begin
  select
    user_id,
    status,
    payment_method
  into
    v_order_user_id,
    v_status,
    v_payment_method
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_order_user_id <> auth.uid() then
    raise exception 'Unauthorized.';
  end if;

  if v_payment_method <> 'online' then
    raise exception 'Only online orders can be cancelled.';
  end if;

  if v_status <> 'pending' then
    return;
  end if;

  for v_item in
    select product_id, quantity
    from public.order_items
    where order_id = p_order_id
  loop
    update public.inventory
    set
      reserved_quantity = greatest(
        0,
        reserved_quantity - v_item.quantity
      ),
      updated_at = now()
    where product_id = v_item.product_id;
  end loop;

  update public.orders
  set
    status = 'cancelled',
    payment_status = 'failed',
    payment_failure_reason = nullif(trim(p_reason), ''),
    updated_at = now()
  where id = p_order_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.create_order(p_items jsonb, p_shipping jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_order_id uuid;
  v_user_id uuid;
  v_subtotal numeric := 0;
  v_shipping_fee numeric := 0;
  v_total numeric := 0;

  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;

  v_product_name text;
  v_product_sku text;
  v_price numeric;
  v_stock integer;
  v_line_total numeric;
begin
  -- Require authenticated user
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'You must be logged in.';
  end if;

  -- Basic validation
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty.';
  end if;

  -- Calculate subtotal from DATABASE prices
  for v_item in
    select * from jsonb_array_elements(p_items)
  loop

    v_product_id := (v_item->>'productId')::uuid;
    v_quantity := (v_item->>'quantity')::integer;

    if v_quantity <= 0 then
      raise exception 'Invalid quantity.';
    end if;

    -- Lock inventory row while checking stock
    select
      p.name,
      p.sku,
      p.price,
      i.quantity - i.reserved_quantity
    into
      v_product_name,
      v_product_sku,
      v_price,
      v_stock
    from products p
    join inventory i
      on i.product_id = p.id
    where p.id = v_product_id
      and p.is_active = true
    for update of i;

    if not found then
      raise exception 'Product is unavailable.';
    end if;

    if v_quantity > v_stock then
      raise exception
        'Not enough stock for %.',
        v_product_name;
    end if;

    v_line_total := v_price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;

  end loop;

  -- MVP shipping = zero
  v_shipping_fee := 0;
  v_total := v_subtotal + v_shipping_fee;

  -- Create order
  insert into orders (
    user_id,
    status,
    subtotal,
    shipping_fee,
    total,
    shipping_first_name,
    shipping_last_name,
    shipping_phone,
    shipping_address,
    shipping_city,
    shipping_state,
    shipping_country,
    shipping_postal_code
  )
  values (
    v_user_id,
    'pending',
    v_subtotal,
    v_shipping_fee,
    v_total,
    p_shipping->>'firstName',
    p_shipping->>'lastName',
    p_shipping->>'phone',
    p_shipping->>'address',
    p_shipping->>'city',
    p_shipping->>'state',
    p_shipping->>'country',
    p_shipping->>'postalCode'
  )
  returning id into v_order_id;

  -- Create order items + reserve stock
  for v_item in
    select * from jsonb_array_elements(p_items)
  loop

    v_product_id := (v_item->>'productId')::uuid;
    v_quantity := (v_item->>'quantity')::integer;

    select
      p.name,
      p.sku,
      p.price
    into
      v_product_name,
      v_product_sku,
      v_price
    from products p
    where p.id = v_product_id
      and p.is_active = true;

    v_line_total := v_price * v_quantity;

    insert into order_items (
      order_id,
      product_id,
      product_name,
      product_sku,
      quantity,
      unit_price,
      line_total
    )
    values (
      v_order_id,
      v_product_id,
      v_product_name,
      v_product_sku,
      v_quantity,
      v_price,
      v_line_total
    );

    update inventory
    set reserved_quantity = reserved_quantity + v_quantity,
        updated_at = now()
    where product_id = v_product_id;

  end loop;

  return v_order_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.create_order_with_payment(p_items jsonb, p_shipping jsonb, p_payment_method text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_order_id uuid;
  v_pricing jsonb;
  v_promo_code text := upper(trim(coalesce(p_shipping->>'_promoCode','')));
begin
  v_order_id := public.create_order_with_payment_legacy(p_items, p_shipping, p_payment_method);
  v_pricing := public.calculate_checkout_pricing(p_items, v_promo_code);
  if v_promo_code <> '' and coalesce((v_pricing->>'validPromo')::boolean,false) = false then
    raise exception 'Promo code is invalid or inactive.';
  end if;
  update public.orders
  set subtotal = (v_pricing->>'subtotal')::numeric,
      shipping_fee = (v_pricing->>'shippingFee')::numeric,
      extra_charges_total = (v_pricing->>'extraChargesTotal')::numeric,
      promo_code = v_pricing->>'promoCode',
      promo_discount = (v_pricing->>'promoDiscount')::numeric,
      pricing_breakdown = v_pricing,
      total = (v_pricing->>'total')::numeric
  where id = v_order_id;
  return v_order_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.create_order_with_payment_legacy(p_items jsonb, p_shipping jsonb, p_payment_method text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_order_id uuid;
  v_user_id uuid;

  v_subtotal numeric := 0;
  v_shipping_fee numeric := 0;
  v_total numeric := 0;

  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;

  v_product_name text;
  v_product_sku text;
  v_price numeric;
  v_stock integer;
  v_line_total numeric;

  v_order_status text;
  v_payment_status text;
begin
  v_user_id := auth.uid();

  if p_payment_method is null
     or p_payment_method not in ('online', 'cod') then
    raise exception 'Invalid payment method. Use online or cod.';
  end if;

  if p_items is null
     or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty.';
  end if;

  if p_payment_method = 'cod' then
    v_order_status := 'confirmed';
    v_payment_status := 'cod_pending';
  else
    v_order_status := 'pending';
    v_payment_status := 'pending';
  end if;

  /*
    Server-authoritative subtotal + inventory reservation.
  */
  for v_item in
    select *
    from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item->>'productId')::uuid;
    v_quantity := (v_item->>'quantity')::integer;

    if v_quantity <= 0 then
      raise exception 'Invalid quantity.';
    end if;

    select
      p.name,
      p.sku,
      p.price,
      i.quantity - i.reserved_quantity
    into
      v_product_name,
      v_product_sku,
      v_price,
      v_stock
    from products p
    join inventory i
      on i.product_id = p.id
    where p.id = v_product_id
      and p.is_active = true
    for update of i;

    if not found then
      raise exception 'Product is unavailable.';
    end if;

    if v_quantity > v_stock then
      raise exception 'Not enough stock for %.', v_product_name;
    end if;

    v_line_total := v_price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;
  end loop;

  /*
    Shipping rule:
      subtotal < 999  -> ₹80
      subtotal >= 999 -> FREE
  */
  if v_subtotal >= 999 then
    v_shipping_fee := 0;
  else
    v_shipping_fee := 80;
  end if;

  v_total := v_subtotal + v_shipping_fee;

  insert into orders (
    user_id,
    status,
    payment_method,
    payment_status,
    payment_id,
    subtotal,
    shipping_fee,
    total,
    shipping_first_name,
    shipping_last_name,
    shipping_phone,
    shipping_address,
    shipping_city,
    shipping_state,
    shipping_country,
    shipping_postal_code
  )
  values (
    v_user_id,
    v_order_status,
    p_payment_method,
    v_payment_status,
    null,
    v_subtotal,
    v_shipping_fee,
    v_total,
    p_shipping->>'firstName',
    p_shipping->>'lastName',
    p_shipping->>'phone',
    p_shipping->>'address',
    p_shipping->>'city',
    p_shipping->>'state',
    p_shipping->>'country',
    p_shipping->>'postalCode'
  )
  returning id into v_order_id;

  /*
    Snapshot order items and reserve inventory.
  */
  for v_item in
    select *
    from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item->>'productId')::uuid;
    v_quantity := (v_item->>'quantity')::integer;

    select
      p.name,
      p.sku,
      p.price
    into
      v_product_name,
      v_product_sku,
      v_price
    from products p
    where p.id = v_product_id
      and p.is_active = true;

    if not found then
      raise exception 'Product is unavailable.';
    end if;

    v_line_total := v_price * v_quantity;

    insert into order_items (
      order_id,
      product_id,
      product_name,
      product_sku,
      quantity,
      unit_price,
      line_total
    )
    values (
      v_order_id,
      v_product_id,
      v_product_name,
      v_product_sku,
      v_quantity,
      v_price,
      v_line_total
    );

    update inventory
    set
      reserved_quantity = reserved_quantity + v_quantity,
      updated_at = now()
    where product_id = v_product_id;
  end loop;

  return v_order_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.create_product_with_inventory(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
DECLARE
    new_product_id uuid;
BEGIN
    -- Authorization
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Not authorized';
    END IF;

    -- Product
    INSERT INTO public.products (
        category_id,
        subcategory_id,
        name,
        slug,
        description,
        price,
        compare_at_price,
        sku,
        is_active
    )
    VALUES (
        p_category_id,
        p_subcategory_id,
        p_name,
        p_slug,
        p_description,
        p_price,
        p_compare_at_price,
        NULLIF(p_sku, ''),
        p_is_active
    )
    RETURNING id INTO new_product_id;

    -- Inventory
    INSERT INTO public.inventory (
        product_id,
        quantity,
        reserved_quantity
    )
    VALUES (
        new_product_id,
        p_quantity,
        0
    );

    RETURN new_product_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_product_with_inventory_with_short_description(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_short_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  new_product_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;

  new_product_id := public.create_product_with_inventory(
    p_category_id,
    p_subcategory_id,
    p_name,
    p_slug,
    p_description,
    p_price,
    p_compare_at_price,
    p_sku,
    p_is_active,
    p_quantity
  );

  update public.products
  set short_description = nullif(trim(p_short_description), '')
  where id = new_product_id;

  return new_product_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.fail_online_order_from_webhook(p_order_id uuid, p_payment_id text DEFAULT NULL::text, p_reason text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_status text;
  v_payment_status text;
  v_payment_method text;
  v_item record;
begin
  select
    status,
    payment_status,
    payment_method
  into
    v_status,
    v_payment_status,
    v_payment_method
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_payment_method <> 'online' then
    raise exception 'Order is not an online payment order.';
  end if;

  if v_payment_status = 'paid' then
    return;
  end if;

  if v_status = 'cancelled' then
    return;
  end if;

  for v_item in
    select product_id, quantity
    from public.order_items
    where order_id = p_order_id
  loop
    update public.inventory
    set
      reserved_quantity = greatest(
        0,
        reserved_quantity - v_item.quantity
      ),
      updated_at = now()
    where product_id = v_item.product_id;
  end loop;

  update public.orders
  set
    status = 'cancelled',
    payment_status = 'failed',
    payment_id = coalesce(p_payment_id, payment_id),
    payment_failure_reason = nullif(trim(p_reason), ''),
    updated_at = now()
  where id = p_order_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.gt_publish_storefront_config()
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
declare
  v_config jsonb;
  v_published_at timestamptz := now();
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Unauthorized: administrator access required.';
  end if;

  select config
    into v_config
  from public.gt_storefront_config_drafts
  where id = true;

  if v_config is null then
    raise exception 'No storefront draft exists. Save the configuration before publishing.';
  end if;

  insert into public.gt_storefront_config_published (
    id, config, published_by, published_at
  )
  values (
    true, v_config, auth.uid(), v_published_at
  )
  on conflict (id) do update
    set config = excluded.config,
        published_by = excluded.published_by,
        published_at = excluded.published_at;

  return v_published_at;
end;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$function$;

CREATE OR REPLACE FUNCTION public.reset_catalog()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
DECLARE
  v_products bigint;
  v_categories bigint;
  v_subcategories bigint;
  v_inventory bigint;
  v_inventory_adjustments bigint;
  v_product_images bigint;
  v_order_items bigint;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized.';
  END IF;

  SELECT count(*)
  INTO v_order_items
  FROM public.order_items oi
  INNER JOIN public.products p
    ON p.id = oi.product_id;

  IF v_order_items > 0 THEN
    RAISE EXCEPTION
      'Catalog reset blocked: % order item(s) reference catalog products. Existing order history was preserved.',
      v_order_items;
  END IF;

  SELECT count(*) INTO v_products
  FROM public.products;

  SELECT count(*) INTO v_categories
  FROM public.categories;

  SELECT count(*) INTO v_subcategories
  FROM public.subcategories;

  SELECT count(*) INTO v_inventory
  FROM public.inventory;

  SELECT count(*) INTO v_inventory_adjustments
  FROM public.inventory_adjustments;

  SELECT count(*) INTO v_product_images
  FROM public.product_images;

  -- Explicit WHERE clauses satisfy safe-delete protection.
  DELETE FROM public.product_images
  WHERE id IS NOT NULL;

  DELETE FROM public.inventory_adjustments
  WHERE id IS NOT NULL;

  DELETE FROM public.inventory
  WHERE id IS NOT NULL;

  DELETE FROM public.products
  WHERE id IS NOT NULL;

  DELETE FROM public.subcategories
  WHERE id IS NOT NULL;

  DELETE FROM public.categories
  WHERE id IS NOT NULL;

  RETURN jsonb_build_object(
    'products', v_products,
    'categories', v_categories,
    'subcategories', v_subcategories,
    'inventory', v_inventory,
    'inventory_adjustments', v_inventory_adjustments,
    'product_images', v_product_images
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.set_bulk_order_enquiry_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$;
begin
  new.updated_at = now();
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.set_wedding_return_gift_enquiry_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$;
begin
  new.updated_at = now();
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.update_storefront_cms_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$;
begin
  new.updated_at = now();
  return new;
end;
$function$;

-- 5. Updated-at triggers.
CREATE TRIGGER set_bulk_order_enquiry_updated_at BEFORE UPDATE ON public.bulk_order_enquiries FOR EACH ROW EXECUTE FUNCTION public.set_bulk_order_enquiry_updated_at();
CREATE TRIGGER homepage_sections_updated_at BEFORE UPDATE ON public.homepage_sections FOR EACH ROW EXECUTE FUNCTION public.update_storefront_cms_updated_at();
CREATE TRIGGER storefront_media_updated_at BEFORE UPDATE ON public.storefront_media FOR EACH ROW EXECUTE FUNCTION public.update_storefront_cms_updated_at();
CREATE TRIGGER set_wedding_return_gift_enquiry_updated_at BEFORE UPDATE ON public.wedding_return_gift_enquiries FOR EACH ROW EXECUTE FUNCTION public.set_wedding_return_gift_enquiry_updated_at();

-- 6. Enable RLS on every application table, including payment webhook deduplication records.
ALTER TABLE public."admin_users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."bulk_order_enquiries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."category_banners" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."collection_banners" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."gt_storefront_config_drafts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."gt_storefront_config_published" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."homepage_banners" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."homepage_sections" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."inventory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."inventory_adjustments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."order_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."order_status_history" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."product_images" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."razorpay_webhook_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."storefront_media" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."storefront_nav_cards" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."subcategories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."wedding_return_gift_enquiries" ENABLE ROW LEVEL SECURITY;

-- 7. Storage buckets: empty infrastructure only; no Storage objects are inserted.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('bulk-order-references', 'bulk-order-references', false, NULL, NULL),
  ('custom-bag-references', 'custom-bag-references', true, 5242880, ARRAY['image/jpeg','image/png','image/webp']::text[]),
  ('product-images', 'product-images', true, 10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']::text[]),
  ('storefront-media', 'storefront-media', true, NULL, NULL);

-- 8. RLS policies. Admin helpers are schema-qualified to avoid relying on search_path.
CREATE POLICY "Admins can update bulk order enquiries" ON public."bulk_order_enquiries" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view bulk order enquiries" ON public."bulk_order_enquiries" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can submit bulk order enquiries" ON public."bulk_order_enquiries" FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins can delete categories" ON public."categories" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert categories" ON public."categories" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update categories" ON public."categories" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view all categories" ON public."categories" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can view active categories" ON public."categories" FOR SELECT TO anon, authenticated USING ((is_active = true));
CREATE POLICY "Admins can manage category banners" ON public."category_banners" FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Public can view active category banners" ON public."category_banners" FOR SELECT TO anon, authenticated USING ((is_active = true));
CREATE POLICY "Admins can manage collection banners" ON public."collection_banners" FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Public can view active collection banners" ON public."collection_banners" FOR SELECT TO anon, authenticated USING ((is_active = true));
CREATE POLICY "gt_storefront_drafts_admin_insert" ON public."gt_storefront_config_drafts" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "gt_storefront_drafts_admin_select" ON public."gt_storefront_config_drafts" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "gt_storefront_drafts_admin_update" ON public."gt_storefront_config_drafts" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "gt_storefront_published_admin_write" ON public."gt_storefront_config_published" FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "gt_storefront_published_public_select" ON public."gt_storefront_config_published" FOR SELECT TO anon, authenticated USING ((id = true));
CREATE POLICY "Admins can delete homepage banners" ON public."homepage_banners" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert homepage banners" ON public."homepage_banners" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update homepage banners" ON public."homepage_banners" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view homepage banners" ON public."homepage_banners" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can view active homepage banners" ON public."homepage_banners" FOR SELECT TO anon, authenticated USING ((is_active = true));
CREATE POLICY "Admins can delete homepage sections" ON public."homepage_sections" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert homepage sections" ON public."homepage_sections" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update homepage sections" ON public."homepage_sections" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Public can view active homepage sections" ON public."homepage_sections" FOR SELECT TO public USING ((is_active = true));
CREATE POLICY "Admins can delete inventory" ON public."inventory" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert inventory" ON public."inventory" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update inventory" ON public."inventory" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view all inventory" ON public."inventory" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can view inventory of active products" ON public."inventory" FOR SELECT TO anon, authenticated USING ((EXISTS ( SELECT 1
   FROM products p
  WHERE ((p.id = inventory.product_id) AND (p.is_active = true)))));
CREATE POLICY "Admins can insert inventory adjustments" ON public."inventory_adjustments" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view inventory adjustments" ON public."inventory_adjustments" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can view all order items" ON public."order_items" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Users can view their own order items" ON public."order_items" FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM orders
  WHERE ((orders.id = order_items.order_id) AND (orders.user_id = auth.uid())))));
CREATE POLICY "Admins can view order status history" ON public."order_status_history" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can view all orders" ON public."orders" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Users can view their own orders" ON public."orders" FOR SELECT TO authenticated USING ((auth.uid() = user_id));
CREATE POLICY "Admins can delete product images" ON public."product_images" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert product images" ON public."product_images" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update product images" ON public."product_images" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view all product images" ON public."product_images" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can view images of active products" ON public."product_images" FOR SELECT TO anon, authenticated USING ((EXISTS ( SELECT 1
   FROM products p
  WHERE ((p.id = product_images.product_id) AND (p.is_active = true)))));
CREATE POLICY "Admins can delete products" ON public."products" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert products" ON public."products" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update products" ON public."products" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view all products" ON public."products" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can view active products" ON public."products" FOR SELECT TO anon, authenticated USING ((is_active = true));
CREATE POLICY "Admins can view all profiles" ON public."profiles" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Users can insert their own profile" ON public."profiles" FOR INSERT TO authenticated WITH CHECK ((auth.uid() = id));
CREATE POLICY "Users can update their own profile" ON public."profiles" FOR UPDATE TO authenticated USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));
CREATE POLICY "Users can view their own profile" ON public."profiles" FOR SELECT TO authenticated USING ((auth.uid() = id));
CREATE POLICY "Admins can delete storefront media" ON public."storefront_media" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert storefront media" ON public."storefront_media" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update storefront media" ON public."storefront_media" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Public can view active storefront media" ON public."storefront_media" FOR SELECT TO public USING ((is_active = true));
CREATE POLICY "Public can view active storefront nav cards" ON public."storefront_nav_cards" FOR SELECT TO public USING ((is_active = true));
CREATE POLICY "Admins can delete subcategories" ON public."subcategories" FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can insert subcategories" ON public."subcategories" FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update subcategories" ON public."subcategories" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view all subcategories" ON public."subcategories" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can view active subcategories" ON public."subcategories" FOR SELECT TO anon, authenticated USING ((is_active = true));
CREATE POLICY "Admins can update wedding return gift enquiries" ON public."wedding_return_gift_enquiries" FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can view wedding return gift enquiries" ON public."wedding_return_gift_enquiries" FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Public can submit wedding return gift enquiries" ON public."wedding_return_gift_enquiries" FOR INSERT TO anon, authenticated WITH CHECK (((status = 'new'::text) AND (admin_notes IS NULL)));
CREATE POLICY "Admins can delete product image files" ON storage."objects" FOR DELETE TO authenticated USING (((bucket_id = 'product-images'::text) AND public.is_admin()));
CREATE POLICY "Admins can delete storefront media files" ON storage."objects" FOR DELETE TO authenticated USING (((bucket_id = 'storefront-media'::text) AND public.is_admin()));
CREATE POLICY "Admins can update product image files" ON storage."objects" FOR UPDATE TO authenticated USING (((bucket_id = 'product-images'::text) AND public.is_admin())) WITH CHECK (((bucket_id = 'product-images'::text) AND public.is_admin()));
CREATE POLICY "Admins can update storefront media files" ON storage."objects" FOR UPDATE TO authenticated USING (((bucket_id = 'storefront-media'::text) AND public.is_admin())) WITH CHECK (((bucket_id = 'storefront-media'::text) AND public.is_admin()));
CREATE POLICY "Admins can upload product image files" ON storage."objects" FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'product-images'::text) AND public.is_admin()));
CREATE POLICY "Admins can upload storefront media files" ON storage."objects" FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'storefront-media'::text) AND public.is_admin()));
CREATE POLICY "Admins can view bulk order reference images" ON storage."objects" FOR SELECT TO authenticated USING (((bucket_id = 'bulk-order-references'::text) AND public.is_admin()));
CREATE POLICY "Public can upload bulk order references" ON storage."objects" FOR INSERT TO anon, authenticated WITH CHECK (((bucket_id = 'custom-bag-references'::text) AND (name ~~ 'bulk-orders/%'::text)));
CREATE POLICY "Public can upload custom bag reference images" ON storage."objects" FOR INSERT TO anon, authenticated WITH CHECK (((bucket_id = 'custom-bag-references'::text) AND (name ~~ 'custom-bags/%'::text)));
CREATE POLICY "Public can view product image files" ON storage."objects" FOR SELECT TO public USING ((bucket_id = 'product-images'::text));
CREATE POLICY "Public can view storefront media files" ON storage."objects" FOR SELECT TO public USING ((bucket_id = 'storefront-media'::text));

-- 9. Table privileges are derived from policy commands, not copied from the broad source grants.
REVOKE ALL ON TABLE public."admin_users" FROM anon, authenticated;
REVOKE ALL ON TABLE public."bulk_order_enquiries" FROM anon, authenticated;
REVOKE ALL ON TABLE public."categories" FROM anon, authenticated;
REVOKE ALL ON TABLE public."category_banners" FROM anon, authenticated;
REVOKE ALL ON TABLE public."collection_banners" FROM anon, authenticated;
REVOKE ALL ON TABLE public."gt_storefront_config_drafts" FROM anon, authenticated;
REVOKE ALL ON TABLE public."gt_storefront_config_published" FROM anon, authenticated;
REVOKE ALL ON TABLE public."homepage_banners" FROM anon, authenticated;
REVOKE ALL ON TABLE public."homepage_sections" FROM anon, authenticated;
REVOKE ALL ON TABLE public."inventory" FROM anon, authenticated;
REVOKE ALL ON TABLE public."inventory_adjustments" FROM anon, authenticated;
REVOKE ALL ON TABLE public."order_items" FROM anon, authenticated;
REVOKE ALL ON TABLE public."order_status_history" FROM anon, authenticated;
REVOKE ALL ON TABLE public."orders" FROM anon, authenticated;
REVOKE ALL ON TABLE public."product_images" FROM anon, authenticated;
REVOKE ALL ON TABLE public."products" FROM anon, authenticated;
REVOKE ALL ON TABLE public."profiles" FROM anon, authenticated;
REVOKE ALL ON TABLE public."razorpay_webhook_events" FROM anon, authenticated;
REVOKE ALL ON TABLE public."storefront_media" FROM anon, authenticated;
REVOKE ALL ON TABLE public."storefront_nav_cards" FROM anon, authenticated;
REVOKE ALL ON TABLE public."subcategories" FROM anon, authenticated;
REVOKE ALL ON TABLE public."wedding_return_gift_enquiries" FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."admin_users" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."bulk_order_enquiries" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."categories" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."category_banners" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."collection_banners" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."gt_storefront_config_drafts" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."gt_storefront_config_published" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."homepage_banners" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."homepage_sections" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."inventory" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."inventory_adjustments" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."order_items" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."order_status_history" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."orders" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."product_images" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."products" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."profiles" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."razorpay_webhook_events" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."storefront_media" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."storefront_nav_cards" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."subcategories" TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."wedding_return_gift_enquiries" TO service_role;
GRANT INSERT ON TABLE public."bulk_order_enquiries" TO anon;
GRANT INSERT, SELECT, UPDATE ON TABLE public."bulk_order_enquiries" TO authenticated;
GRANT SELECT ON TABLE public."categories" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."categories" TO authenticated;
GRANT SELECT ON TABLE public."category_banners" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."category_banners" TO authenticated;
GRANT SELECT ON TABLE public."collection_banners" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."collection_banners" TO authenticated;
GRANT INSERT, SELECT, UPDATE ON TABLE public."gt_storefront_config_drafts" TO authenticated;
GRANT SELECT ON TABLE public."gt_storefront_config_published" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."gt_storefront_config_published" TO authenticated;
GRANT SELECT ON TABLE public."homepage_banners" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."homepage_banners" TO authenticated;
GRANT SELECT ON TABLE public."homepage_sections" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."homepage_sections" TO authenticated;
GRANT SELECT ON TABLE public."inventory" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."inventory" TO authenticated;
GRANT INSERT, SELECT ON TABLE public."inventory_adjustments" TO authenticated;
GRANT SELECT ON TABLE public."order_items" TO authenticated;
GRANT SELECT ON TABLE public."order_status_history" TO authenticated;
GRANT SELECT ON TABLE public."orders" TO authenticated;
GRANT SELECT ON TABLE public."product_images" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."product_images" TO authenticated;
GRANT SELECT ON TABLE public."products" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."products" TO authenticated;
GRANT INSERT, SELECT, UPDATE ON TABLE public."profiles" TO authenticated;
GRANT SELECT ON TABLE public."storefront_media" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."storefront_media" TO authenticated;
GRANT SELECT ON TABLE public."storefront_nav_cards" TO anon;
GRANT SELECT ON TABLE public."storefront_nav_cards" TO authenticated;
GRANT SELECT ON TABLE public."subcategories" TO anon;
GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE public."subcategories" TO authenticated;
GRANT INSERT ON TABLE public."wedding_return_gift_enquiries" TO anon;
GRANT INSERT, SELECT, UPDATE ON TABLE public."wedding_return_gift_enquiries" TO authenticated;

-- 10. Routine execution privileges. No routine remains executable by PUBLIC by default.
REVOKE ALL ON FUNCTION public.adjust_inventory(p_product_id uuid, p_quantity_change integer, p_reason text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_catalog_reset_preview() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_create_product_with_inventory(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_short_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer, p_minimum_order_quantity integer, p_low_stock_threshold integer) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_import_products_batch(p_rows jsonb) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_reorder_category_products(p_category_id uuid, p_product_ids uuid[]) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_reorder_global_products(p_product_ids uuid[]) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_reset_catalog(p_expected_products integer, p_expected_categories integer, p_expected_subcategories integer, p_expected_category_banners integer, p_expected_storefront_nav_cards integer, p_expected_product_images integer, p_expected_inventory integer, p_expected_inventory_adjustments integer, p_expected_linked_order_items integer, p_expected_product_image_storage_objects integer, p_confirmation text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_transition_order_status(p_order_id uuid, p_new_status text, p_note text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.attach_razorpay_order_id(p_order_id uuid, p_razorpay_order_id text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.calculate_checkout_pricing(p_items jsonb, p_promo_code text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.cancel_pending_online_order(p_order_id uuid, p_reason text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.create_order(p_items jsonb, p_shipping jsonb) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.create_order_with_payment(p_items jsonb, p_shipping jsonb, p_payment_method text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.create_order_with_payment_legacy(p_items jsonb, p_shipping jsonb, p_payment_method text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.create_product_with_inventory(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.create_product_with_inventory_with_short_description(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_short_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.fail_online_order_from_webhook(p_order_id uuid, p_payment_id text, p_reason text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.gt_publish_storefront_config() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.reset_catalog() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.set_bulk_order_enquiry_updated_at() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.set_wedding_return_gift_enquiry_updated_at() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.update_storefront_cms_updated_at() FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.adjust_inventory(p_product_id uuid, p_quantity_change integer, p_reason text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_catalog_reset_preview() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_create_product_with_inventory(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_short_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer, p_minimum_order_quantity integer, p_low_stock_threshold integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_import_products_batch(p_rows jsonb) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_reorder_category_products(p_category_id uuid, p_product_ids uuid[]) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_reorder_global_products(p_product_ids uuid[]) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_reset_catalog(p_expected_products integer, p_expected_categories integer, p_expected_subcategories integer, p_expected_category_banners integer, p_expected_storefront_nav_cards integer, p_expected_product_images integer, p_expected_inventory integer, p_expected_inventory_adjustments integer, p_expected_linked_order_items integer, p_expected_product_image_storage_objects integer, p_confirmation text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_transition_order_status(p_order_id uuid, p_new_status text, p_note text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.attach_razorpay_order_id(p_order_id uuid, p_razorpay_order_id text) TO service_role;
GRANT EXECUTE ON FUNCTION public.calculate_checkout_pricing(p_items jsonb, p_promo_code text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cancel_pending_online_order(p_order_id uuid, p_reason text) TO service_role;
GRANT EXECUTE ON FUNCTION public.create_order(p_items jsonb, p_shipping jsonb) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_order_with_payment(p_items jsonb, p_shipping jsonb, p_payment_method text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_product_with_inventory(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_product_with_inventory_with_short_description(p_category_id uuid, p_subcategory_id uuid, p_name text, p_slug text, p_description text, p_short_description text, p_price numeric, p_compare_at_price numeric, p_sku text, p_is_active boolean, p_quantity integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.fail_online_order_from_webhook(p_order_id uuid, p_payment_id text, p_reason text) TO service_role;
GRANT EXECUTE ON FUNCTION public.gt_publish_storefront_config() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- 11. Explicit security hardening for webhook event deduplication.
-- The table has RLS enabled, no anon/authenticated policy, and only service_role DML above.
REVOKE ALL ON TABLE public.razorpay_webhook_events FROM anon, authenticated;

COMMIT;

-- Expected application structure: 22 public tables, 65 public policies, 11 Storage policies,
-- 4 triggers, 23 routines, 4 empty buckets, and zero seeded business rows.
