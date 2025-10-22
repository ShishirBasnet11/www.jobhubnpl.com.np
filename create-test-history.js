// Create test approval history for UI testing
const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';

async function createTestHistory() {
  console.log('=== CREATING TEST APPROVAL HISTORY ===');
  
  try {
    const testJobs = [
      {
        companyName: 'Test Company 1',
        companyEmail: 'test1@company.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Software Developer',
        jobType: 'Full-time',
        numberOfWorkers: '2',
        jobDescription: 'Test job 1 description',
        jobRequirements: 'Test requirements 1',
        location: 'New York',
        salary: '$80,000 - $120,000'
      },
      {
        companyName: 'Test Company 2',
        companyEmail: 'test2@company.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'UI/UX Designer',
        jobType: 'Part-time',
        numberOfWorkers: '1',
        jobDescription: 'Test job 2 description',
        jobRequirements: 'Test requirements 2',
        location: 'San Francisco',
        salary: '$60,000 - $90,000'
      },
      {
        companyName: 'Test Company 3',
        companyEmail: 'test3@company.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Data Analyst',
        jobType: 'Contract',
        numberOfWorkers: '1',
        jobDescription: 'Test job 3 description',
        jobRequirements: 'Test requirements 3',
        location: 'Remote',
        salary: '$70,000 - $100,000'
      }
    ];
    
    for (let i = 0; i < testJobs.length; i++) {
      const jobData = testJobs[i];
      
      console.log(`\n${i + 1}. Creating test job: ${jobData.jobTitle}`);
      
      // Create job
      const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData),
      });
      
      if (createResponse.ok) {
        const newJob = await createResponse.json();
        console.log(`   ✅ Created job with postId: ${newJob.postId}`);
        
        // Perform different actions on each job
        let status;
        if (i === 0) {
          status = 'approved';
        } else if (i === 1) {
          status = 'rejected';
        } else {
          status = 'approved';
        }
        
        console.log(`   ${i + 1}.${i + 1} Performing action: ${status}`);
        
        const actionResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            postId: newJob.postId,
            status: status
          }),
        });
        
        if (actionResponse.ok) {
          const result = await actionResponse.json();
          console.log(`   ✅ Action completed: ${result.message}`);
        } else {
          console.log(`   ❌ Action failed`);
        }
        
        // Small delay between operations
        await new Promise(resolve => setTimeout(resolve, 500));
      } else {
        console.log(`   ❌ Failed to create job`);
      }
    }
    
    // Check final history count
    console.log('\n4. Checking final approval history...');
    const historyResponse = await fetch('http://localhost:3000/api/admin/approval-history', {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (historyResponse.ok) {
      const historyData = await historyResponse.json();
      console.log(`✅ Final approval history count: ${historyData.history.length}`);
      
      console.log('\n=== TEST HISTORY CREATED ===');
      console.log('✅ Test approval history has been created for UI testing');
      console.log('✅ You can now test the clear history functionality in the admin dashboard');
      console.log('✅ The approval history dialog should show the test records');
    }
    
  } catch (error) {
    console.error('❌ Failed to create test history:', error);
  }
}

createTestHistory();