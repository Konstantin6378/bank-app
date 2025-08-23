// Простой тест API для диагностики
const API_BASE_URL = 'http://192.168.2.4:4000';

async function testAPI() {
  console.log('🧪 Testing API endpoints...');
  
  try {
    // Тест 1: Проверка доступности backend
    console.log('\n1️⃣ Testing backend availability...');
    const response = await fetch(`${API_BASE_URL}/api`);
    console.log('Backend response status:', response.status);
    console.log('Backend is accessible:', response.ok);
    
    // Тест 2: Проверка поиска по телефону
    console.log('\n2️⃣ Testing phone search...');
    const phoneSearchResponse = await fetch(`${API_BASE_URL}/accounts/search/phone/9991234567`);
    console.log('Phone search status:', phoneSearchResponse.status);
    if (phoneSearchResponse.ok) {
      const phoneData = await phoneSearchResponse.json();
      console.log('Phone search data:', phoneData);
    } else {
      console.log('Phone search failed');
    }
    
    // Тест 3: Проверка поиска по email
    console.log('\n3️⃣ Testing email search...');
    const emailSearchResponse = await fetch(`${API_BASE_URL}/accounts/search/email/test@example.com`);
    console.log('Email search status:', emailSearchResponse.status);
    if (emailSearchResponse.ok) {
      const emailData = await emailSearchResponse.json();
      console.log('Email search data:', emailData);
    } else {
      console.log('Email search failed');
    }
    
    // Тест 4: Проверка endpoint для общего баланса
    console.log('\n4️⃣ Testing total balance endpoint...');
    const balanceResponse = await fetch(`${API_BASE_URL}/accounts/total-balance`);
    console.log('Total balance status:', balanceResponse.status);
    if (balanceResponse.ok) {
      const balanceData = await balanceResponse.json();
      console.log('Total balance data:', balanceData);
    } else {
      console.log('Total balance failed');
    }
    
  } catch (error) {
    console.error('❌ API test failed:', error);
  }
}

// Запускаем тест
testAPI();

