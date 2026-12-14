-- Read-only acceptance report. This query is run after the first administrator is provisioned.
SELECT jsonb_pretty(jsonb_build_object(
  'expected_public_tables', 22,
  'found_public_tables', (
    SELECT COUNT(*)::integer
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      AND table_name = ANY (ARRAY['admin_users', 'bulk_order_enquiries', 'categories', 'category_banners', 'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published', 'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments', 'order_items', 'order_status_history', 'orders', 'product_images', 'products', 'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards', 'subcategories', 'wedding_return_gift_enquiries'])
  ),
  'rls_enabled_application_tables', (
    SELECT COUNT(*)::integer
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind IN ('r','p')
      AND c.relname = ANY (ARRAY['admin_users', 'bulk_order_enquiries', 'categories', 'category_banners', 'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published', 'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments', 'order_items', 'order_status_history', 'orders', 'product_images', 'products', 'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards', 'subcategories', 'wedding_return_gift_enquiries'])
      AND c.relrowsecurity
  ),
  'public_application_policy_count', (
    SELECT COUNT(*)::integer FROM pg_policies WHERE schemaname = 'public'
  ),
  'storage_object_policy_count', (
    SELECT COUNT(*)::integer FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
  ),
  'public_application_routine_count', (
    SELECT COUNT(*)::integer FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prokind = 'f'
  ),
  'application_trigger_count', (
    SELECT COUNT(*)::integer FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND NOT t.tgisinternal
      AND c.relname = ANY (ARRAY['admin_users', 'bulk_order_enquiries', 'categories', 'category_banners', 'collection_banners', 'gt_storefront_config_drafts', 'gt_storefront_config_published', 'homepage_banners', 'homepage_sections', 'inventory', 'inventory_adjustments', 'order_items', 'order_status_history', 'orders', 'product_images', 'products', 'profiles', 'razorpay_webhook_events', 'storefront_media', 'storefront_nav_cards', 'subcategories', 'wedding_return_gift_enquiries'])
  ),
  'application_table_row_counts', jsonb_build_object(
    'admin_users', (SELECT COUNT(*)::integer FROM public."admin_users"),
    'bulk_order_enquiries', (SELECT COUNT(*)::integer FROM public."bulk_order_enquiries"),
    'categories', (SELECT COUNT(*)::integer FROM public."categories"),
    'category_banners', (SELECT COUNT(*)::integer FROM public."category_banners"),
    'collection_banners', (SELECT COUNT(*)::integer FROM public."collection_banners"),
    'gt_storefront_config_drafts', (SELECT COUNT(*)::integer FROM public."gt_storefront_config_drafts"),
    'gt_storefront_config_published', (SELECT COUNT(*)::integer FROM public."gt_storefront_config_published"),
    'homepage_banners', (SELECT COUNT(*)::integer FROM public."homepage_banners"),
    'homepage_sections', (SELECT COUNT(*)::integer FROM public."homepage_sections"),
    'inventory', (SELECT COUNT(*)::integer FROM public."inventory"),
    'inventory_adjustments', (SELECT COUNT(*)::integer FROM public."inventory_adjustments"),
    'order_items', (SELECT COUNT(*)::integer FROM public."order_items"),
    'order_status_history', (SELECT COUNT(*)::integer FROM public."order_status_history"),
    'orders', (SELECT COUNT(*)::integer FROM public."orders"),
    'product_images', (SELECT COUNT(*)::integer FROM public."product_images"),
    'products', (SELECT COUNT(*)::integer FROM public."products"),
    'profiles', (SELECT COUNT(*)::integer FROM public."profiles"),
    'razorpay_webhook_events', (SELECT COUNT(*)::integer FROM public."razorpay_webhook_events"),
    'storefront_media', (SELECT COUNT(*)::integer FROM public."storefront_media"),
    'storefront_nav_cards', (SELECT COUNT(*)::integer FROM public."storefront_nav_cards"),
    'subcategories', (SELECT COUNT(*)::integer FROM public."subcategories"),
    'wedding_return_gift_enquiries', (SELECT COUNT(*)::integer FROM public."wedding_return_gift_enquiries")
  ),
  'expected_first_admin_count', 1,
  'first_admin_count', (SELECT COUNT(*)::integer FROM public.admin_users),
  'storage_buckets', (
    SELECT COUNT(*)::integer FROM storage.buckets
    WHERE id = ANY (ARRAY['bulk-order-references','custom-bag-references','product-images','storefront-media'])
  ),
  'storage_objects_in_application_buckets', (
    SELECT COUNT(*)::integer FROM storage.objects
    WHERE bucket_id = ANY (ARRAY['bulk-order-references','custom-bag-references','product-images','storefront-media'])
  ),
  'webhook_table_rls_enabled', (
    SELECT c.relrowsecurity
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'razorpay_webhook_events'
  )
)) AS quickcom_client_setup_report;
