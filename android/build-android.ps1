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

# 1. Android SDK components (first run only).
#    Bubblewrap expects the command-line tools' bin and lib folders directly in the SDK folder.
$sdk = $env:ANDROID_HOME
if (-not (Test-Path "$sdk\bin\sdkmanager.bat")) {
  Copy-Item "$sdk\cmdline-tools\latest\bin" "$sdk\bin" -Recurse -Force
  Copy-Item "$sdk\cmdline-tools\latest\lib" "$sdk\lib" -Recurse -Force
}
$sdkmanager = "$sdk\cmdline-tools\latest\bin\sdkmanager.bat"
$needed = @(
  @{ Package = "platform-tools"; Folder = "platform-tools" },
  @{ Package = "platforms;android-36"; Folder = "platforms\android-36" },
  @{ Package = "build-tools;36.1.0"; Folder = "build-tools\36.1.0" }
)
$missing = $needed | Where-Object { -not (Test-Path (Join-Path $sdk $_.Folder)) }
if ($missing) {
  Write-Host "Accepting Android SDK licences..." -ForegroundColor Cyan
  ("y`n" * 20) | & $sdkmanager --sdk_root="$sdk" --licenses | Out-Null
  Write-Host "Installing Android SDK components (one time, about 300 MB)..." -ForegroundColor Cyan
  ("y`n" * 20) | & $sdkmanager --sdk_root="$sdk" ($missing | ForEach-Object { $_.Package })
  $stillMissing = $needed | Where-Object { -not (Test-Path (Join-Path $sdk $_.Folder)) }
  if ($stillMissing) {
    throw "Android SDK install did not complete. Missing: $(($stillMissing | ForEach-Object { $_.Package }) -join ', '). Check your internet connection and run the script again."
  }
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
