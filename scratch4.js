import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://nuzhdfssdvfbxmbfrcfm.supabase.co';
const supabaseAnonKey = 'sb_publishable_34Y_AxNUor0TkwZ9n0q7aA_jnUkIrjR';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  const { data: users, error: usersError } = await supabase.from('users').select('*');
  console.log('users:', users, 'error:', usersError);
  const { data: consults, error: consultsError } = await supabase.from('consultations').select('*');
  console.log('consults:', consults, 'error:', consultsError);
}
check();
