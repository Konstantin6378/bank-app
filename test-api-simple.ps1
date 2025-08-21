# Simple API Test Script

$baseUrl = "http://localhost:4000"

Write-Host "Testing Bank App API..." -ForegroundColor Green

# Test 1: Register user
Write-Host "1. Testing user registration..." -ForegroundColor Yellow

$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$registerData = @{
    email = "test$timestamp@example.com"
    password = "testpassword123"
    firstName = "Test"
    lastName = "User"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/register" -Method POST -Body $registerData -ContentType "application/json" -TimeoutSec 10
    Write-Host "Registration: SUCCESS - $($response.StatusCode)" -ForegroundColor Green
    
    $responseData = $response.Content | ConvertFrom-Json
    $token = $responseData.access_token
    
    # Test 2: Get profile
    Write-Host "2. Testing get profile..." -ForegroundColor Yellow
    
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    $profileResponse = Invoke-WebRequest -Uri "$baseUrl/users/profile" -Method GET -Headers $headers -TimeoutSec 10
    Write-Host "Get Profile: SUCCESS - $($profileResponse.StatusCode)" -ForegroundColor Green
    
    # Test 3: Create account
    Write-Host "3. Testing create account..." -ForegroundColor Yellow
    
    $accountData = @{
        accountType = "CURRENT"
        initialBalance = 1000
        currency = "RUB"
    } | ConvertTo-Json
    
    $accountResponse = Invoke-WebRequest -Uri "$baseUrl/accounts" -Method POST -Body $accountData -Headers $headers -TimeoutSec 10
    Write-Host "Create Account: SUCCESS - $($accountResponse.StatusCode)" -ForegroundColor Green
    
    # Test 4: Get accounts
    Write-Host "4. Testing get accounts..." -ForegroundColor Yellow
    
    $accountsResponse = Invoke-WebRequest -Uri "$baseUrl/accounts" -Method GET -Headers $headers -TimeoutSec 10
    Write-Host "Get Accounts: SUCCESS - $($accountsResponse.StatusCode)" -ForegroundColor Green
    
    Write-Host "All tests completed successfully!" -ForegroundColor Green
    
}
catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode
        Write-Host "Status Code: $statusCode" -ForegroundColor Red
    }
}
