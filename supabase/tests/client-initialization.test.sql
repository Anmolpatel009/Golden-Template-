BEGIN;

SELECT plan(20);

-- The baseline creates exactly these 22 application tables.
SELECT is(
  (
    SELECT COUNT(*)::integer
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'admin_users', 'bulk_order_enquiries', 'categories', 'category_banners',
        'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published',
        'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments',
        'order_items', 'order_status_history', 'orders', 'product_images', 'products',
        'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards',
        'subcategories', 'wedding_return_gift_enquiries'
      ])
  ),
  22,
  'all 22 expected application tables exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_constraint c
   JOIN pg_class t ON t.oid = c.conrelid
   JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public'
     AND t.relname = ANY (ARRAY[
       'admin_users', 'bulk_order_enquiries', 'categories', 'category_banners',
       'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published',
       'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments',
       'order_items', 'order_status_history', 'orders', 'product_images', 'products',
       'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards',
       'subcategories', 'wedding_return_gift_enquiries'
     ]) AND c.contype = 'p'),
  22,
  '22 primary key constraints exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_constraint c
   JOIN pg_class t ON t.oid = c.conrelid
   JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public'
     AND t.relname = ANY (ARRAY[
       'admin_users', 'bulk_order_enquiries', 'categories', 'category_banners',
       'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published',
       'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments',
       'order_items', 'order_status_history', 'orders', 'product_images', 'products',
       'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards',
       'subcategories', 'wedding_return_gift_enquiries'
     ]) AND c.contype = 'u'),
  9,
  '9 unique constraints exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_constraint c
   JOIN pg_class t ON t.oid = c.conrelid
   JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public'
     AND t.relname = ANY (ARRAY[
       'admin_users', 'bulk_order_enquiries', 'categories', 'category_banners',
       'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published',
       'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments',
       'order_items', 'order_status_history', 'orders', 'product_images', 'products',
       'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards',
       'subcategories', 'wedding_return_gift_enquiries'
     ]) AND c.contype = 'f'),
  23,
  '23 foreign key constraints exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_constraint c
   JOIN pg_class t ON t.oid = c.conrelid
   JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public'
     AND t.relname = ANY (ARRAY[
       'admin_users', 'bulk_order_enquiries', 'categories', 'category_banners',
       'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published',
       'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments',
       'order_items', 'order_status_history', 'orders', 'product_images', 'products',
       'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards',
       'subcategories', 'wedding_return_gift_enquiries'
     ]) AND c.contype = 'c'),
  32,
  '32 check constraints exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_index i
   JOIN pg_class t ON t.oid = i.indrelid
   JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public'
     AND t.relname = ANY (ARRAY[
       'admin_users', 'bulk_order_enquiries', 'categories', 'category_banners',
       'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published',
       'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments',
       'order_items', 'order_status_history', 'orders', 'product_images', 'products',
       'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards',
       'subcategories', 'wedding_return_gift_enquiries'
     ]) AND i.indisvalid),
  61,
  '61 valid application indexes exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_proc p
   JOIN pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public'
     AND p.proname = ANY (ARRAY[
       'adjust_inventory', 'admin_catalog_reset_preview', 'admin_create_product_with_inventory',
       'admin_import_products_batch', 'admin_reorder_category_products', 'admin_reorder_global_products',
       'admin_reset_catalog', 'admin_transition_order_status', 'attach_razorpay_order_id',
       'calculate_checkout_pricing', 'cancel_pending_online_order', 'create_order',
       'create_order_with_payment', 'create_order_with_payment_legacy', 'create_product_with_inventory',
       'create_product_with_inventory_with_short_description', 'fail_online_order_from_webhook',
       'gt_publish_storefront_config', 'is_admin', 'reset_catalog',
       'set_bulk_order_enquiry_updated_at', 'set_wedding_return_gift_enquiry_updated_at',
       'update_storefront_cms_updated_at'
     ]) AND p.prokind = 'f'),
  23,
  'all 23 expected application functions exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_trigger tr
   JOIN pg_class t ON t.oid = tr.tgrelid
   JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public' AND NOT tr.tgisinternal),
  4,
  '4 application triggers exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_policies WHERE schemaname = 'public'),
  65,
  '65 public RLS policies exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'),
  11,
  '11 Storage object RLS policies exist'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM pg_class t
   JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public'
     AND t.relname = ANY (ARRAY[
       'admin_users', 'bulk_order_enquiries', 'categories', 'category_banners',
       'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published',
       'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments',
       'order_items', 'order_status_history', 'orders', 'product_images', 'products',
       'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards',
       'subcategories', 'wedding_return_gift_enquiries'
     ]) AND t.relkind = 'r' AND t.relrowsecurity),
  22,
  'RLS is enabled on all 22 application tables'
);

SELECT is((SELECT COUNT(*)::integer FROM storage.buckets), 4, 'exactly 4 Storage buckets exist');

SELECT is(
  (SELECT array_agg(id::text ORDER BY id) FROM storage.buckets),
  ARRAY['bulk-order-references', 'custom-bag-references', 'product-images', 'storefront-media']::text[],
  'the four expected Storage buckets exist'
);

SELECT is((SELECT COUNT(*)::integer FROM storage.objects), 0, 'Storage buckets contain no uploaded objects');

SELECT is(
  (SELECT COUNT(*)::integer FROM supabase_migrations.schema_migrations WHERE version = '20261214000100'),
  1,
  'the fresh-client baseline migration is recorded exactly once'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM auth.users WHERE lower(email) = lower('quickcom-ci-admin@example.test')),
  1,
  'the disposable Auth test user exists'
);

SELECT is(
  (SELECT COUNT(*)::integer FROM public.admin_users a
   JOIN auth.users u ON u.id = a.user_id
   WHERE lower(u.email) = lower('quickcom-ci-admin@example.test')),
  1,
  'the Auth test user was provisioned as the first administrator'
);

SELECT is((SELECT COUNT(*)::integer FROM public.admin_users), 1, 'exactly one first administrator exists');

-- Simulate the JWT subject set by PostgREST for this signed-in Auth user.
DO $quickcom_set_test_claims$
BEGIN
  PERFORM set_config(
    'request.jwt.claim.sub',
    (
      SELECT id::text
      FROM auth.users
      WHERE lower(email) = lower('quickcom-ci-admin@example.test')
    ),
    true
  );

  PERFORM set_config(
    'request.jwt.claim.role',
    'authenticated',
    true
  );
END;
$quickcom_set_test_claims$;
SELECT ok(public.is_admin(), 'the provisioned Auth user resolves as an administrator');

SELECT is(
  (
    SELECT COALESCE(SUM(row_count), 0)::bigint
    FROM (
      SELECT COUNT(*) AS row_count FROM public.bulk_order_enquiries
      UNION ALL SELECT COUNT(*) FROM public.categories
      UNION ALL SELECT COUNT(*) FROM public.category_banners
      UNION ALL SELECT COUNT(*) FROM public.collection_banners
      UNION ALL SELECT COUNT(*) FROM public.gt_storefront_config_drafts
      UNION ALL SELECT COUNT(*) FROM public.gt_storefront_config_published
      UNION ALL SELECT COUNT(*) FROM public.homepage_banners
      UNION ALL SELECT COUNT(*) FROM public.homepage_sections
      UNION ALL SELECT COUNT(*) FROM public.inventory
      UNION ALL SELECT COUNT(*) FROM public.inventory_adjustments
      UNION ALL SELECT COUNT(*) FROM public.order_items
      UNION ALL SELECT COUNT(*) FROM public.order_status_history
      UNION ALL SELECT COUNT(*) FROM public.orders
      UNION ALL SELECT COUNT(*) FROM public.product_images
      UNION ALL SELECT COUNT(*) FROM public.products
      UNION ALL SELECT COUNT(*) FROM public.profiles
      UNION ALL SELECT COUNT(*) FROM public.razorpay_webhook_events
      UNION ALL SELECT COUNT(*) FROM public.storefront_media
      UNION ALL SELECT COUNT(*) FROM public.storefront_nav_cards
      UNION ALL SELECT COUNT(*) FROM public.subcategories
      UNION ALL SELECT COUNT(*) FROM public.wedding_return_gift_enquiries
    ) AS empty_tables
  ),
  0::bigint,
  'no sample catalogue, customer, order, enquiry or storefront data was seeded'
);

SELECT * FROM finish();
ROLLBACK;
