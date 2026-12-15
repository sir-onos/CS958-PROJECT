param(
    [Parameter(Mandatory = $true)][string]$BackupFile,
    [Parameter(Mandatory = $true)][string]$TargetDatabase
)

$ErrorActionPreference = "Stop"
foreach ($name in @("PGPASSWORD", "BACKUP_ENCRYPTION_PASSPHRASE")) {
    if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($name))) {
        throw "Set the $name environment variable before running this restore."
    }
}

$pgBin = if ($env:PG_BIN) { $env:PG_BIN } else { "C:\Program Files\PostgreSQL\18\bin" }
$pgRestore = Join-Path $pgBin "pg_restore.exe"
$openssl = if ($env:OPENSSL_EXE) { $env:OPENSSL_EXE } else { "C:\Program Files\Git\usr\bin\openssl.exe" }
if (-not (Test-Path -LiteralPath $pgRestore)) { throw "pg_restore.exe was not found. Set PG_BIN or add PostgreSQL bin to PATH." }
if (-not (Test-Path -LiteralPath $openssl)) { throw "OpenSSL was not found. Set OPENSSL_EXE or add openssl to PATH." }
if (-not (Test-Path -LiteralPath $BackupFile -PathType Leaf)) { throw "Backup file does not exist: $BackupFile" }
$hmacFile = $BackupFile + ".hmac"
if (-not (Test-Path -LiteralPath $hmacFile -PathType Leaf)) { throw "Backup HMAC file does not exist: $hmacFile" }

$hmacKey = [Text.Encoding]::UTF8.GetBytes("telemedicine-backup-hmac:" + $env:BACKUP_ENCRYPTION_PASSPHRASE)
$hmac = [Security.Cryptography.HMACSHA256]::new($hmacKey)
$encryptedStream = [IO.File]::OpenRead($BackupFile)
try {
    $actualMac = $hmac.ComputeHash($encryptedStream)
}
finally {
    $encryptedStream.Dispose()
    $hmac.Dispose()
}
$expectedMac = [Convert]::FromBase64String((Get-Content -LiteralPath $hmacFile -Raw).Trim())
if ($actualMac.Length -ne $expectedMac.Length) { throw "Backup integrity check failed." }
$macDifference = 0
for ($index = 0; $index -lt $actualMac.Length; $index++) {
    $macDifference = $macDifference -bor ($actualMac[$index] -bxor $expectedMac[$index])
}
if ($macDifference -ne 0) { throw "Backup integrity check failed." }

$temporaryDump = Join-Path ([IO.Path]::GetTempPath()) ("telemedicine-restore-" + [Guid]::NewGuid().ToString("N") + ".dump")
$hostName = if ($env:PGHOST) { $env:PGHOST } else { "localhost" }
$port = if ($env:PGPORT) { $env:PGPORT } else { "5432" }
$userName = if ($env:PGUSER) { $env:PGUSER } else { "telemedicine" }

try {
    $decryptArgs = @("enc", "-d", "-aes-256-cbc", "-salt", "-pbkdf2", "-iter", "200000", "-md", "sha256", "-in", $BackupFile, "-out", $temporaryDump, "-pass", "env:BACKUP_ENCRYPTION_PASSPHRASE")
    & $openssl @decryptArgs
    if ($LASTEXITCODE -ne 0) { throw "OpenSSL decryption failed with exit code $LASTEXITCODE." }

    $restoreArgs = @("--exit-on-error", "--no-owner", "--no-privileges", "--clean", "--if-exists", "--host", $hostName, "--port", $port, "--username", $userName, "--dbname", $TargetDatabase, $temporaryDump)
    & $pgRestore @restoreArgs
    if ($LASTEXITCODE -ne 0) { throw "pg_restore failed with exit code $LASTEXITCODE." }

    Write-Output "Restore completed into database: $TargetDatabase"
}
finally {
    Remove-Item -LiteralPath $temporaryDump -Force -ErrorAction SilentlyContinue
}
