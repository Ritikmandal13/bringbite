# BringBite Customer Mobile - Local Build Script
# Run this script to build APK locally

Write-Host "🚀 Starting BringBite Customer Mobile Build..." -ForegroundColor Green
Write-Host ""

# Step 1: Set Environment Variables
Write-Host "📝 Step 1: Setting environment variables..." -ForegroundColor Cyan
$env:NODE_ENV = "production"
$env:EXPO_NO_METRO = "1"
Write-Host "✅ Environment variables set" -ForegroundColor Green
Write-Host ""

# Step 2: Clean previous builds
Write-Host "🧹 Step 2: Cleaning previous builds..." -ForegroundColor Cyan
if (Test-Path "android\app\build") {
    Remove-Item -Recurse -Force "android\app\build"
    Write-Host "✅ Cleaned android/app/build" -ForegroundColor Green
}
if (Test-Path "android\build") {
    Remove-Item -Recurse -Force "android\build"
    Write-Host "✅ Cleaned android/build" -ForegroundColor Green
}
if (Test-Path ".expo") {
    Remove-Item -Recurse -Force ".expo"
    Write-Host "✅ Cleaned .expo cache" -ForegroundColor Green
}
Write-Host ""

# Step 3: Pre-build with Expo
Write-Host "🔧 Step 3: Running Expo prebuild..." -ForegroundColor Cyan
npx expo prebuild --platform android --clean
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Expo prebuild failed!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Expo prebuild completed" -ForegroundColor Green
Write-Host ""

# Step 4: Build Release APK
Write-Host "📦 Step 4: Building Release APK..." -ForegroundColor Cyan
Write-Host "This may take 10-15 minutes..." -ForegroundColor Yellow
Set-Location android
.\gradlew.bat assembleRelease --no-daemon --warning-mode all
$buildResult = $LASTEXITCODE
Set-Location ..

if ($buildResult -eq 0) {
    Write-Host ""
    Write-Host "✅ BUILD SUCCESSFUL!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📱 APK Location:" -ForegroundColor Cyan
    Write-Host "   android\app\build\outputs\apk\release\app-release.apk" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📊 APK Size:" -ForegroundColor Cyan
    $apkPath = "android\app\build\outputs\apk\release\app-release.apk"
    if (Test-Path $apkPath) {
        $size = (Get-Item $apkPath).Length / 1MB
        Write-Host "   $([math]::Round($size, 2)) MB" -ForegroundColor Yellow
    }
    Write-Host ""
    Write-Host "📲 Install on device:" -ForegroundColor Cyan
    Write-Host "   adb install android\app\build\outputs\apk\release\app-release.apk" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ BUILD FAILED!" -ForegroundColor Red
    Write-Host "Check the error messages above" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Common fixes:" -ForegroundColor Cyan
    Write-Host "1. Run: npx expo install --fix" -ForegroundColor White
    Write-Host "2. Delete node_modules and reinstall" -ForegroundColor White
    Write-Host "3. Check Java/Android SDK versions" -ForegroundColor White
    Write-Host "4. If image errors, use: .\gradlew.bat bundleRelease instead" -ForegroundColor White
    exit 1
}
