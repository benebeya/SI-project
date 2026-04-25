import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://nuzhdfssdvfbxmbfrcfm.supabase.co';
const supabaseAnonKey = 'sb_publishable_34Y_AxNUor0TkwZ9n0q7aA_jnUkIrjR';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  const { data: users } = await supabase.from('users').select('*');
  console.log('users:', users?.length);
  const { data: consults } = await supabase.from('consultations').select('*');
  console.log('consults:', consults?.length);
}
check();
