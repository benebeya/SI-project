import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://nuzhdfssdvfbxmbfrcfm.supabase.co';
const supabaseAnonKey = 'sb_publishable_34Y_AxNUor0TkwZ9n0q7aA_jnUkIrjR';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  const { data: users, error: ue } = await supabase.from('users').select('*');
  console.log('users:', users, 'error:', ue);
  const { data: consults, error: ce } = await supabase.from('consultations').select('*');
  console.log('consults:', consults, 'error:', ce);
}
check();
