const fetch = require('node-fetch');

async function testClearAllData() {
  console.log('🧪 Testing Clear All Data API endpoint...\n');

  try {
    // First, login as admin to get token
    console.log('1. Logging in as admin...');
    const loginResponse = await fetch('http://localhost:3000/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      }),
    });

    if (!loginResponse.ok) {
      const error = await loginResponse.json();
      console.error('❌ Admin login failed:', error);
      return;
    }

    const loginResult = await loginResponse.json();
    const token = loginResult.token;
    console.log('✅ Admin login successful');

    // Test the clear all data endpoint
    console.log('\n2. Testing clear all data endpoint...');
    console.log('⚠️  This will test the API but requires manual confirmation for actual deletion');
    
    const clearResponse = await fetch('http://localhost:3000/api/admin/clear-all-data', {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (clearResponse.ok) {
      const result = await clearResponse.json();
      console.log('✅ Clear all data API endpoint working!');
      console.log('📊 Response:', JSON.stringify(result, null, 2));
    } else {
      const error = await clearResponse.json();
      console.error('❌ Clear all data failed:', error);
    }

    // Test unauthorized access
    console.log('\n3. Testing unauthorized access...');
    const unauthorizedResponse = await fetch('http://localhost:3000/api/admin/clear-all-data', {
      method: 'DELETE',
      headers: {
        'Authorization': 'Bearer invalid-token',
        'Content-Type': 'application/json',
      },
    });

    if (unauthorizedResponse.status === 401) {
      console.log('✅ Unauthorized access correctly blocked');
    } else {
      console.error('❌ Unauthorized access not properly blocked');
    }

    console.log('\n🎉 Clear all data API test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testClearAllData();