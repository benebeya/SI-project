import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://nuzhdfssdvfbxmbfrcfm.supabase.co';
const supabaseAnonKey = 'sb_publishable_34Y_AxNUor0TkwZ9n0q7aA_jnUkIrjR';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testFlow() {
  console.log("Starting flow...");
  // Get an existing user if any
  const { data: users } = await supabase.from('users').select('*');
  if (!users || users.length === 0) {
    console.log("No users exist to simulate insert!");
    return;
  }
  const user = users[0];

  console.log("Creating consultation...");
  const { data: consultation, error: consultationError } = await supabase
    .from('consultations')
    .insert([
      { client_id: user.id, description: 'Test description' }
    ])
    .select()
    .single();

  if (consultationError) {
    console.log("Consultation error:", consultationError);
    return;
  }
  
  console.log("Consultation created:", consultation.id);
  
  // Simulate file upload (a text file converted to Blob or just simple string)
  const fileBody = "dummy pdf content";
  const filePath = `${user.id}/${consultation.id}/dummy.pdf`;

  console.log("Uploading file to path:", filePath);
  const { data, error: uploadError } = await supabase.storage
    .from('consultation-files')
    .upload(filePath, fileBody, { contentType: 'application/pdf' });

  if (uploadError) {
    console.log("Upload error:", uploadError);
    return;
  }
  console.log("File uploaded successfully");
}
testFlow();
