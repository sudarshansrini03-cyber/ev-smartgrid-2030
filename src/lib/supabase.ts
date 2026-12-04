import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://bernabqoxfkoiwcoyqjl.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlcm5hYnFveGZrb2l3Y295cWpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzNjc2OTEsImV4cCI6MjExMTk0MzY5MX0.5Gmp24ctk0gjPzob2L1IlGvbvubG2bwTyFNv4_Gzi6I'
);
