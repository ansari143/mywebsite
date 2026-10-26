# Builds the signed Google Play app bundle (.aab) for Nishaglobal Education.
#
# Run from the project folder in your own PowerShell window:
#   powershell -ExecutionPolicy Bypass -File android\build-android.ps1
#
# Uses the tools and upload key in C:\Users\sadda\android-build (set up earlier).
# Output: C:\Users\sadda\android-build\output\  (app-release-bundle.aab for Play, .apk for testing)

$ErrorActionPreference = "Stop"
$tools = "C:\Users\sadda\android-build"
$env:JAVA_HOME = "$tools\jdk"
$env:ANDROID_HOME = "$tools\sdk"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

# 1. Android SDK components (first run only; licences were accepted during setup).
$sdkmanager = "$tools\sdk\cmdline-tools\latest\bin\sdkmanager.bat"
if (-not (Test-Path "$tools\sdk\platforms\android-36")) {
  Write-Host "Installing Android SDK components (one time, about 300 MB)..." -ForegroundColor Cyan
  & $sdkmanager --sdk_root="$env:ANDROID_HOME" "platform-tools" "platforms;android-36" "build-tools;35.0.0"
  if ($LASTEXITCODE -ne 0) { throw "sdkmanager failed" }
}

# 2. Signing passwords from the saved key file, so the build does not ask for them.
$keyInfo = Get-Content "$tools\KEY-PASSWORDS-KEEP-SAFE.txt"
$password = (($keyInfo | Where-Object { $_ -like "Keystore password:*" }) -split ": ", 2)[1].Trim()
$env:BUBBLEWRAP_KEYSTORE_PASSWORD = $password
$env:BUBBLEWRAP_KEY_PASSWORD = $password

# 3. Build and sign.
Push-Location (Join-Path $PSScriptRoot ".")
try {
  Write-Host "Building the app (first build downloads Gradle and Android libraries)..." -ForegroundColor Cyan
  npx -y @bubblewrap/cli@1.27.0 build --skipPwaValidation
  if ($LASTEXITCODE -ne 0) { throw "bubblewrap build failed" }

  New-Item -ItemType Directory -Force "$tools\output" | Out-Null
  Copy-Item "app-release-bundle.aab", "app-release-signed.apk" "$tools\output\" -Force
  Write-Host ""
  Write-Host "Done. Files are in $tools\output" -ForegroundColor Green
  Write-Host "  app-release-bundle.aab  -> upload this to Google Play Console"
  Write-Host "  app-release-signed.apk  -> optional: install on your own phone to test"
}
finally {
  Pop-Location
}
