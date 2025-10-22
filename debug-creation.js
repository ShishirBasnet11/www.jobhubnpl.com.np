// Debug job creation response
async function debugJobCreation() {
  console.log('=== DEBUGGING JOB CREATION ===');
  
  try {
    console.log('\n1. Creating test job...');
    const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: 'Debug Creation Company',
        companyEmail: 'debug@creation.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Debug Creation Job',
        jobType: 'Full-time',
        numberOfWorkers: '1',
        jobDescription: 'Debug creation description.',
        jobRequirements: 'Debug creation requirements.',
        location: 'Test Location',
        salary: 'Test Salary'
      }),
    });
    
    console.log('Create response status:', createResponse.status);
    
    if (createResponse.ok) {
      const result = await createResponse.json();
      console.log('✅ Job created successfully!');
      console.log('Full response:', JSON.stringify(result, null, 2));
      console.log('Available fields:', Object.keys(result));
      console.log('ID field check:');
      console.log('  result.id:', result.id);
      console.log('  result.postId:', result.postId);
      console.log('  result.jobId:', result.jobId);
      console.log('  result.employerJobPostId:', result.employerJobPostId);
    } else {
      const error = await createResponse.json();
      console.error('❌ Failed to create job:', error);
    }
    
  } catch (error) {
    console.error('❌ Network error:', error);
  }
}

debugJobCreation();