import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jvzfrsntcfflgtsqfkqa.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp2emZyc250Y2ZmbGd0c3Fma3FhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwOTM2ODEsImV4cCI6MjA3NzY2OTY4MX0.wbinU1y9ggEqomyglbQknrZr_tXluIpYHH3mBQwQZn8';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
