/**
 * SL PRODUCT FACTS — Configuration
 * ---------------------------------------------------------------------------
 * Replace SUPABASE_URL and SUPABASE_ANON_KEY below with your new Supabase
 * project's URL and Publishable/Anon Key (from Project Settings -> API).
 *
 * NOTE: The Anon Key is safe to publish in a GitHub Pages frontend because
 * Row Level Security (RLS) in `supabase-schema.sql` protects existing records
 * from overwrites or deletions.
 */
window.SL_FACTS_CONFIG = {
    SITE_NAME: 'SL Product Facts',
    TAGLINE: "Sri Lanka's Open Retail Product Database & 1-Way POS Sync API",
    SUPABASE_URL: 'https://lijrqsrlymljjtrnwpom.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxpanJxc3JseW1samp0cm53cG9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwOTU4NjUsImV4cCI6MjExMjY3MTg2NX0.yGADbJzgia7O3_Kv1WGYNGEFkubD6OIxLeo37aF8qls',
    STORAGE_BUCKET: 'product-images',
    PAGE_SIZE: 24,
    // Max compressed upload dimensions & size target
    IMAGE_MAX_WIDTH: 720,
    IMAGE_MAX_HEIGHT: 720,
    IMAGE_QUALITY: 0.82
};
