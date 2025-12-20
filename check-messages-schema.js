const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  console.log('Checking messages table schema...\n');
  
  // Check if messages table exists and get its structure
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .limit(1);
    
  if (error) {
    console.log('❌ Error:', error.message);
  } else {
    console.log('✅ Messages table exists.');
    if (data && data[0]) {
      console.log('\nColumns in messages table:');
      Object.keys(data[0]).forEach(key => {
        console.log(`  - ${key}: ${typeof data[0][key]}`);
      });
      console.log('\nSample record:');
      console.log(data[0]);
    } else {
      console.log('⚠️  No records found in messages table');
    }
  }
  
  process.exit(0);
}

checkSchema();
