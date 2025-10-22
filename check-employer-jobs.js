// Check what the admin employer-jobs API returns
async function checkEmployerJobsAPI() {
  console.log('=== CHECKING EMPLOYER JOBS API RESPONSE ===');
  
  const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';
  
  try {
    console.log('\n1. Fetching employer jobs from admin API...');
    const response = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (!response.ok) {
      console.error('❌ Failed to fetch employer jobs');
      return;
    }
    
    const jobs = await response.json();
    console.log(`✅ Found ${jobs.length} employer jobs`);
    
    if (jobs.length > 0) {
      const firstJob = jobs[0];
      console.log('\n2. First job structure:');
      console.log('Available fields:', Object.keys(firstJob));
      console.log('ID field check:');
      console.log('  firstJob.id:', firstJob.id);
      console.log('  firstJob.postId:', firstJob.postId);
      console.log('  Full job object:', JSON.stringify(firstJob, null, 2));
      
      // Test approval with this job if it's pending
      if (firstJob.status === 'pending' && firstJob.id) {
        console.log('\n3. Testing approval with existing job...');
        const requestBody = {
          postId: firstJob.id,
          status: 'approved'
        };
        
        console.log('Request body:', JSON.stringify(requestBody, null, 2));
        
        const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });
        
        console.log(`Approval response status: ${approveResponse.status}`);
        
        if (approveResponse.ok) {
          const result = await approveResponse.json();
          console.log('✅ Approval successful:', result.message);
        } else {
          const error = await approveResponse.json();
          console.error('❌ Approval failed:', error);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkEmployerJobsAPI();