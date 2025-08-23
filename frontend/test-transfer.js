// Детальный тест для диагностики проблемы с переводом
const API_BASE_URL = 'http://192.168.2.4:4000';

// Функция для тестирования с токеном
async function testWithToken(token) {
  console.log('🔑 Testing with token:', token ? `${token.substring(0, 20)}...` : 'none');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  try {
    // Тест 1: Проверка поиска по телефону
    console.log('\n📱 Testing phone search...');
    const phoneSearchResponse = await fetch(`${API_BASE_URL}/accounts/search/phone/9991234567`, { headers });
    console.log('Phone search status:', phoneSearchResponse.status);
    console.log('Phone search headers:', Object.fromEntries(phoneSearchResponse.headers.entries()));
    
    if (phoneSearchResponse.ok) {
      const phoneData = await phoneSearchResponse.json();
      console.log('Phone search data:', phoneData);
    } else {
      const errorText = await phoneSearchResponse.text();
      console.log('Phone search error:', errorText);
    }
    
    // Тест 2: Проверка поиска по email
    console.log('\n📧 Testing email search...');
    const emailSearchResponse = await fetch(`${API_BASE_URL}/accounts/search/email/test@example.com`, { headers });
    console.log('Email search status:', emailSearchResponse.status);
    
    if (emailSearchResponse.ok) {
      const emailData = await emailSearchResponse.json();
      console.log('Email search data:', emailData);
    } else {
      const errorText = await emailSearchResponse.text();
      console.log('Email search error:', errorText);
    }
    
    // Тест 3: Проверка получения всех счетов
    console.log('\n💳 Testing get all accounts...');
    const accountsResponse = await fetch(`${API_BASE_URL}/accounts`, { headers });
    console.log('Get accounts status:', accountsResponse.status);
    
    if (accountsResponse.ok) {
      const accountsData = await accountsResponse.json();
      console.log('Accounts data:', accountsData);
    } else {
      const errorText = await accountsResponse.text();
      console.log('Get accounts error:', errorText);
    }
    
    // Тест 4: Проверка endpoint для общего баланса
    console.log('\n💰 Testing total balance...');
    const balanceResponse = await fetch(`${API_BASE_URL}/accounts/total-balance`, { headers });
    console.log('Total balance status:', balanceResponse.status);
    
    if (balanceResponse.ok) {
      const balanceData = await balanceResponse.json();
      console.log('Total balance data:', balanceData);
    } else {
      const errorText = await balanceResponse.text();
      console.log('Total balance error:', errorText);
    }
    
    // Тест 5: Проверка endpoint для перевода
    console.log('\n🔄 Testing transfer endpoint...');
    const transferData = {
      senderAccountId: 'test-sender-id',
      receiverAccountNumber: 'test-receiver-number',
      amount: 100,
      description: 'Test transfer'
    };
    
    const transferResponse = await fetch(`${API_BASE_URL}/transactions/transfer`, {
      method: 'POST',
      headers,
      body: JSON.stringify(transferData)
    });
    
    console.log('Transfer status:', transferResponse.status);
    
    if (transferResponse.ok) {
      const transferResult = await transferResponse.json();
      console.log('Transfer result:', transferResult);
    } else {
      const errorText = await transferResponse.text();
      console.log('Transfer error:', errorText);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Основная функция тестирования
async function testTransferAPI() {
  console.log('🧪 Testing Transfer API endpoints...');
  
  // Тест без токена
  console.log('\n🔓 Testing WITHOUT token:');
  await testWithToken(null);
  
  // Тест с пустым токеном
  console.log('\n🔓 Testing with EMPTY token:');
  await testWithToken('');
  
  // Тест с невалидным токеном
  console.log('\n🔓 Testing with INVALID token:');
  await testWithToken('invalid-token');
  
  console.log('\n✅ Transfer API test completed!');
}

// Запускаем тест
testTransferAPI();

