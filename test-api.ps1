# Тестирование API банковского приложения

$baseUrl = "http://localhost:4000"
$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "=== ТЕСТИРОВАНИЕ API БАНКОВСКОГО ПРИЛОЖЕНИЯ ===" -ForegroundColor Green
Write-Host ""

# Функция для отправки POST запроса
function Send-PostRequest {
    param(
        [string]$Url,
        [hashtable]$Body,
        [hashtable]$Headers = @{"Content-Type" = "application/json"},
        [string]$TestName
    )
    
    Write-Host "Тестируем: $TestName" -ForegroundColor Yellow
    
    try {
        $jsonBody = $Body | ConvertTo-Json
        $response = Invoke-WebRequest -Uri $Url -Method POST -Body $jsonBody -Headers $Headers -TimeoutSec 10
        Write-Host "✅ Успех: $($response.StatusCode)" -ForegroundColor Green
        return $response.Content | ConvertFrom-Json
    }
    catch {
        Write-Host "❌ Ошибка: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $errorResponse = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($errorResponse)
            $errorContent = $reader.ReadToEnd()
            Write-Host "Детали: $errorContent" -ForegroundColor Red
        }
        return $null
    }
}

# Функция для отправки GET запроса
function Send-GetRequest {
    param(
        [string]$Url,
        [hashtable]$Headers = @{},
        [string]$TestName
    )
    
    Write-Host "Тестируем: $TestName" -ForegroundColor Yellow
    
    try {
        $response = Invoke-WebRequest -Uri $Url -Method GET -Headers $Headers -TimeoutSec 10
        Write-Host "✅ Успех: $($response.StatusCode)" -ForegroundColor Green
        return $response.Content | ConvertFrom-Json
    }
    catch {
        Write-Host "❌ Ошибка: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

# 1. Тестирование регистрации
Write-Host "1. ТЕСТИРОВАНИЕ РЕГИСТРАЦИИ" -ForegroundColor Cyan
$registerData = @{
    email = "test@example.com"
    password = "testpassword123"
    firstName = "Тест"
    lastName = "Пользователь"
    phoneNumber = "+79001234567"
}

$registerResponse = Send-PostRequest -Url "$baseUrl/auth/register" -Body $registerData -TestName "Регистрация пользователя"

if ($registerResponse) {
    $token = $registerResponse.access_token
    $authHeaders = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    Write-Host "Токен получен: ${token.Substring(0, 20)}..." -ForegroundColor Green
    
    # 2. Тестирование получения профиля
    Write-Host "`n2. ТЕСТИРОВАНИЕ ПРОФИЛЯ" -ForegroundColor Cyan
    $profile = Send-GetRequest -Url "$baseUrl/users/profile" -Headers $authHeaders -TestName "Получение профиля"
    
    # 3. Тестирование создания счета
    Write-Host "`n3. ТЕСТИРОВАНИЕ СЧЕТОВ" -ForegroundColor Cyan
    $accountData = @{
        name = "Основной счет"
        description = "Тестовый счет"
        currency = "RUB"
    }
    
    $account = Send-PostRequest -Url "$baseUrl/accounts" -Body $accountData -Headers $authHeaders -TestName "Создание счета"
    
    # 4. Тестирование получения счетов
    $accounts = Send-GetRequest -Url "$baseUrl/accounts" -Headers $authHeaders -TestName "Получение списка счетов"
    
    # 5. Тестирование создания карты
    Write-Host "`n4. ТЕСТИРОВАНИЕ КАРТ" -ForegroundColor Cyan
    $cardData = @{
        name = "Тестовая карта"
        type = "VIRTUAL"
        currency = "RUB"
    }
    
    $card = Send-PostRequest -Url "$baseUrl/cards" -Body $cardData -Headers $authHeaders -TestName "Создание виртуальной карты"
    
    # 6. Тестирование получения карт
    $cards = Send-GetRequest -Url "$baseUrl/cards" -Headers $authHeaders -TestName "Получение списка карт"
    
    # 7. Тестирование создания категории
    Write-Host "`n5. ТЕСТИРОВАНИЕ КАТЕГОРИЙ" -ForegroundColor Cyan
    $categoryData = @{
        name = "Тестовая категория"
        description = "Категория для тестирования"
        color = "#FF5733"
        icon = "🛒"
    }
    
    $category = Send-PostRequest -Url "$baseUrl/categories" -Body $categoryData -Headers $authHeaders -TestName "Создание категории"
    
    # 8. Тестирование получения категорий
    $categories = Send-GetRequest -Url "$baseUrl/categories" -Headers $authHeaders -TestName "Получение списка категорий"
    
    # 9. Тестирование создания цели сбережений
    Write-Host "`n6. ТЕСТИРОВАНИЕ ЦЕЛЕЙ СБЕРЕЖЕНИЙ" -ForegroundColor Cyan
    $savingsData = @{
        name = "Отпуск"
        description = "Накопления на отпуск"
        targetAmount = 100000
        currency = "RUB"
        targetDate = "2024-12-31"
    }
    
    $savings = Send-PostRequest -Url "$baseUrl/savings" -Body $savingsData -Headers $authHeaders -TestName "Создание цели сбережений"
    
    # 10. Тестирование AI endpoints
    Write-Host "`n7. ТЕСТИРОВАНИЕ AI-АССИСТЕНТА" -ForegroundColor Cyan
    $insights = Send-GetRequest -Url "$baseUrl/ai/insights" -Headers $authHeaders -TestName "Получение финансовых инсайтов"
    $advice = Send-GetRequest -Url "$baseUrl/ai/advice" -Headers $authHeaders -TestName "Получение финансовых советов"
    
} else {
    Write-Host "❌ Не удалось зарегистрировать пользователя. Дальнейшие тесты невозможны." -ForegroundColor Red
}

Write-Host "`n=== ТЕСТИРОВАНИЕ ЗАВЕРШЕНО ===" -ForegroundColor Green




