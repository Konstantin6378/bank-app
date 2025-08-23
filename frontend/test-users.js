// Тест для проверки существующих пользователей в базе данных
const API_BASE_URL = 'http://192.168.2.4:4000';

// Функция для получения токена из localStorage (если запускается в браузере)
function getToken() {
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem('accessToken');
  }
  return null;
}

// Функция для тестирования поиска пользователей
async function testUserSearch() {
  console.log('🧪 Testing user search functionality...');
  
  const token = getToken();
  if (!token) {
    console.log('❌ No token found. Please run this in browser or provide a valid token.');
    return;
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  try {
    // Тест 1: Поиск по существующему email (ваш email)
    console.log('\n📧 Test 1: Searching by your email...');
    const yourEmail = 'your-email@example.com'; // Замените на ваш email
    const emailResponse = await fetch(`${API_BASE_URL}/accounts/search/email/${yourEmail}`, { headers });
    
    if (emailResponse.ok) {
      const emailData = await emailResponse.json();
      console.log('✅ Email search result:', emailData);
      if (emailData.length > 0) {
        console.log('📱 User phone number:', emailData[0].user?.phoneNumber);
      }
    } else {
      console.log('❌ Email search failed:', emailResponse.status);
    }

    // Тест 2: Поиск по тестовым номерам телефонов
    console.log('\n📱 Test 2: Searching by test phone numbers...');
    const testPhones = [
      '9991234567',    // Тестовый номер
      '9277073093',    // Номер, который вы пытались использовать
      '1234567890',    // Еще один тестовый номер
      '9876543210'     // И еще один
    ];

    for (const phone of testPhones) {
      console.log(`\n🔍 Searching for phone: ${phone}`);
      const phoneResponse = await fetch(`${API_BASE_URL}/accounts/search/phone/${phone}`, { headers });
      
      if (phoneResponse.ok) {
        const phoneData = await phoneResponse.json();
        if (phoneData.length > 0) {
          console.log(`✅ Found user with phone ${phone}:`, phoneData[0].user?.email);
        } else {
          console.log(`❌ No user found with phone ${phone}`);
        }
      } else {
        console.log(`❌ Phone search failed for ${phone}:`, phoneResponse.status);
      }
    }

    // Тест 3: Получение всех ваших счетов
    console.log('\n💳 Test 3: Getting your accounts...');
    const accountsResponse = await fetch(`${API_BASE_URL}/accounts`, { headers });
    
    if (accountsResponse.ok) {
      const accountsData = await accountsResponse.json();
      console.log('✅ Your accounts:', accountsData);
      if (accountsData.length > 0) {
        console.log('📱 Your phone number:', accountsData[0].user?.phoneNumber);
      }
    } else {
      console.log('❌ Get accounts failed:', accountsResponse.status);
    }

    // Тест 4: Получение вашего профиля
    console.log('\n👤 Test 4: Getting your profile...');
    const profileResponse = await fetch(`${API_BASE_URL}/users/profile`, { headers });
    
    if (profileResponse.ok) {
      const profileData = await profileResponse.json();
      console.log('✅ Your profile:', profileData);
      console.log('📱 Your phone number:', profileData.phoneNumber);
    } else {
      console.log('❌ Get profile failed:', profileResponse.status);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Функция для создания тестового пользователя (если нужно)
async function createTestUser() {
  console.log('🧪 Creating test user...');
  
  const token = getToken();
  if (!token) {
    console.log('❌ No token found. Please run this in browser or provide a valid token.');
    return;
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  try {
    // Создаем тестового пользователя для перевода
    const testUserData = {
      email: 'test-receiver@example.com',
      password: 'TestPassword123!',
      phoneNumber: '9991234567',
      firstName: 'Test',
      lastName: 'Receiver'
    };

    console.log('📝 Creating test user with data:', testUserData);
    
    const createResponse = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers,
      body: JSON.stringify(testUserData)
    });

    if (createResponse.ok) {
      const result = await createResponse.json();
      console.log('✅ Test user created:', result);
    } else {
      const errorText = await createResponse.text();
      console.log('❌ Failed to create test user:', createResponse.status, errorText);
    }

  } catch (error) {
    console.error('❌ Create test user failed:', error);
  }
}

// Основная функция
async function main() {
  console.log('🚀 Starting user search tests...');
  
  // Сначала проверим существующих пользователей
  await testUserSearch();
  
  // Затем попробуем создать тестового пользователя
  console.log('\n' + '='.repeat(50));
  await createTestUser();
  
  console.log('\n✅ All tests completed!');
}

// Запускаем тесты
main();

