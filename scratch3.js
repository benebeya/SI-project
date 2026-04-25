import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://nuzhdfssdvfbxmbfrcfm.supabase.co';
const supabaseAnonKey = 'sb_publishable_34Y_AxNUor0TkwZ9n0q7aA_jnUkIrjR';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testStorage() {
  const { data, error } = await supabase.storage.from('consultation-files').list();
  console.log('storage list:', data, 'error:', error);
}

testStorage();
