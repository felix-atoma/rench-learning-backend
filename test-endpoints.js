import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

// Helper function for making requests
async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();
    
    return {
      status: response.status,
      data,
      success: response.ok,
    };
  } catch (error) {
    return {
      status: 0,
      error: error.message,
      success: false,
    };
  }
}

// Test health endpoint
async function testHealth() {
  console.log('🧪 Testing Health Endpoint...');
  const result = await makeRequest(`${BASE_URL}/health`);
  console.log(`Status: ${result.status}`);
  console.log(`Response:`, result.data);
  console.log('---');
  return result.success;
}

// Test contact form submission
async function testContactForm() {
  console.log('🧪 Testing Contact Form Submission...');
  
  const formData = {
    name: 'John Doe',
    school: 'Test School Ghana',
    position: 'Headteacher',
    email: 'john.doe@testschool.edu.gh',
    phone: '+233 24 123 4567',
    students: 150,
    message: 'This is a test message from the API testing script. We are interested in your French learning app for our school.'
  };

  const result = await makeRequest(`${BASE_URL}/contact/submit`, {
    method: 'POST',
    body: JSON.stringify(formData),
  });

  console.log(`Status: ${result.status}`);
  console.log(`Response:`, result.data);
  console.log('---');
  return result.success;
}

// Test invalid contact form submission
async function testInvalidContactForm() {
  console.log('🧪 Testing Invalid Contact Form Submission...');
  
  const invalidFormData = {
    name: '', // Missing required field
    school: 'Test School',
    position: 'Invalid Position', // Invalid position
    email: 'invalid-email', // Invalid email
    phone: '' // Missing phone
  };

  const result = await makeRequest(`${BASE_URL}/contact/submit`, {
    method: 'POST',
    body: JSON.stringify(invalidFormData),
  });

  console.log(`Status: ${result.status}`);
  console.log(`Response:`, result.data);
  console.log('---');
  return result.status === 400; // Should return validation errors
}

// Test admin login
async function testAdminLogin() {
  console.log('🧪 Testing Admin Login...');
  
  const loginData = {
    email: 'admin@frenchcenter.com',
    password: 'admin123'
  };

  const result = await makeRequest(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify(loginData),
  });

  console.log(`Status: ${result.status}`);
  
  if (result.success) {
    console.log('✅ Login successful!');
    console.log('Token received:', result.data.token ? 'Yes' : 'No');
    console.log('Admin data:', result.data.data.admin);
  } else {
    console.log('❌ Login failed:', result.data?.message);
  }
  console.log('---');
  
  return {
    success: result.success,
    token: result.data?.token,
    admin: result.data?.data?.admin
  };
}

// Test invalid admin login
async function testInvalidAdminLogin() {
  console.log('🧪 Testing Invalid Admin Login...');
  
  const invalidLoginData = {
    email: 'wrong@email.com',
    password: 'wrongpassword'
  };

  const result = await makeRequest(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify(invalidLoginData),
  });

  console.log(`Status: ${result.status}`);
  console.log(`Response:`, result.data);
  console.log('---');
  return result.status === 401; // Should return unauthorized
}

// Test protected endpoints with token
async function testProtectedEndpoints(token) {
  console.log('🧪 Testing Protected Endpoints...');
  
  const headers = {
    'Authorization': `Bearer ${token}`
  };

  // Test get contacts
  console.log('📋 Testing Get Contacts...');
  const contactsResult = await makeRequest(`${BASE_URL}/contact?page=1&limit=5`, {
    headers,
  });
  console.log(`Status: ${contactsResult.status}`);
  console.log(`Contacts found: ${contactsResult.data?.data?.contacts?.length || 0}`);
  console.log('---');

  // Test get stats
  console.log('📊 Testing Get Stats...');
  const statsResult = await makeRequest(`${BASE_URL}/contact/stats`, {
    headers,
  });
  console.log(`Status: ${statsResult.status}`);
  console.log(`Stats:`, statsResult.data?.data?.stats);
  console.log('---');

  // Test get current admin
  console.log('👤 Testing Get Current Admin...');
  const meResult = await makeRequest(`${BASE_URL}/auth/me`, {
    headers,
  });
  console.log(`Status: ${meResult.status}`);
  console.log(`Admin data received: ${meResult.success ? 'Yes' : 'No'}`);
  console.log('---');

  return contactsResult.success && statsResult.success && meResult.success;
}

// Test unauthorized access to protected endpoints
async function testUnauthorizedAccess() {
  console.log('🧪 Testing Unauthorized Access...');
  
  const result = await makeRequest(`${BASE_URL}/contact`);
  
  console.log(`Status: ${result.status}`);
  console.log(`Response:`, result.data);
  console.log('---');
  return result.status === 401; // Should return unauthorized
}

// Main test function
async function runAllTests() {
  console.log('🚀 Starting API Endpoint Tests...\n');

  let allTestsPassed = true;

  // Test 1: Health endpoint
  const healthPassed = await testHealth();
  allTestsPassed = allTestsPassed && healthPassed;

  // Test 2: Contact form submission
  const contactPassed = await testContactForm();
  allTestsPassed = allTestsPassed && contactPassed;

  // Test 3: Invalid contact form
  const invalidContactPassed = await testInvalidContactForm();
  allTestsPassed = allTestsPassed && invalidContactPassed;

  // Test 4: Admin login
  const loginResult = await testAdminLogin();
  allTestsPassed = allTestsPassed && loginResult.success;

  // Test 5: Invalid admin login
  const invalidLoginPassed = await testInvalidAdminLogin();
  allTestsPassed = allTestsPassed && invalidLoginPassed;

  // Test 6: Unauthorized access
  const unauthorizedPassed = await testUnauthorizedAccess();
  allTestsPassed = allTestsPassed && unauthorizedPassed;

  // Test 7: Protected endpoints (if login was successful)
  if (loginResult.success && loginResult.token) {
    const protectedPassed = await testProtectedEndpoints(loginResult.token);
    allTestsPassed = allTestsPassed && protectedPassed;
  } else {
    console.log('⚠️  Skipping protected endpoints tests - login failed');
    allTestsPassed = false;
  }

  console.log('\n' + '='.repeat(50));
  if (allTestsPassed) {
    console.log('✅ ALL TESTS PASSED!');
  } else {
    console.log('❌ SOME TESTS FAILED');
  }
  console.log('='.repeat(50));
}

// Run the tests
runAllTests().catch(console.error);
