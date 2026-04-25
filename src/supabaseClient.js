import { createClient } from '@supabase/supabase-js';

// FIXED: Changed 'harxhko' to 'harxbko' to match your project ID
const supabaseUrl = 'https://bbkxtdharxbkoqayikgg.supabase.co';
const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJia3h0ZGhhcnhia29xYXlpa2dnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3ODI2MDEsImV4cCI6MjA5MTM1ODYwMX0.1J9O90FDydAYPi5el1L52dgcm4jhQh45XPMG9U2Zgwo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
