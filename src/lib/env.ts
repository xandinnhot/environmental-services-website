export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const hasDatabase = Boolean(supabaseUrl && publishableKey);
export const siteUrl = new URL(
  process.env.SITE_URL || process.env.URL || "http://127.0.0.1:3000",
);
export const indexable =
  process.env.ALLOW_INDEXING === "true" && siteUrl.protocol === "https:";
