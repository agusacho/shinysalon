// Konfigurasi koneksi Supabase untuk Shiny Salon
// Project: shiny-salon (ap-southeast-1)
const SUPABASE_URL = 'https://fztntmbkvfkffkuotngh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ6dG50bWJrdmZrZmZrdW90bmdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzNjA1NzksImV4cCI6MjA5OTkzNjU3OX0.MEU5uca_7L_1SbnbDZzDvckcLQhRwTIN4msMxhMbQrc';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
