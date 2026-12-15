param([int]$RetentionDays = 30)

$ErrorActionPreference = "Stop"
foreach ($name in @("PGPASSWORD", "BACKUP_ENCRYPTION_PASSPHRASE")) {
    if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($name))) {
        throw "Set the $name environment variable before running this backup."
    }
}

$pgBin = if ($env:PG_BIN) { $env:PG_BIN } else { "C:\Program Files\PostgreSQL\18\bin" }
$pgDump = Join-Path $pgBin "pg_dump.exe"
if (-not (Test-Path -LiteralPath $pgDump)) {
    $command = Get-Command pg_dump -ErrorAction SilentlyContinue
    if (-not $command) { throw "pg_dump.exe was not found. Set PG_BIN or add PostgreSQL bin to PATH." }
    $pgDump = $command.Source
}

$openssl = if ($env:OPENSSL_EXE) { $env:OPENSSL_EXE } else { "C:\Program Files\Git\usr\bin\openssl.exe" }
if (-not (Test-Path -LiteralPath $openssl)) {
    $command = Get-Command openssl -ErrorAction SilentlyContinue
    if (-not $command) { throw "OpenSSL was not found. Set OPENSSL_EXE or add openssl to PATH." }
    $openssl = $command.Source
}

$outputDirectory = if ($env:BACKUP_DIRECTORY) { $env:BACKUP_DIRECTORY } else { Join-Path $PSScriptRoot "backups" }
New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyyMMddTHHmmssZ")
$encryptedPath = Join-Path $outputDirectory "telemedicine-$timestamp.dump.enc"
$temporaryDump = Join-Path ([IO.Path]::GetTempPath()) "telemedicine-$timestamp.dump"

$hostName = if ($env:PGHOST) { $env:PGHOST } else { "localhost" }
$port = if ($env:PGPORT) { $env:PGPORT } else { "5432" }
$userName = if ($env:PGUSER) { $env:PGUSER } else { "telemedicine" }
$database = if ($env:PGDATABASE) { $env:PGDATABASE } else { "telemedicine" }

try {
    $dumpArgs = @("--no-password", "--format=custom", "--no-owner", "--no-acl", "--host", $hostName, "--port", $port, "--username", $userName, "--dbname", $database, "--file", $temporaryDump)
    & $pgDump @dumpArgs
    if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE." }

    $encryptArgs = @("enc", "-aes-256-cbc", "-salt", "-pbkdf2", "-iter", "200000", "-md", "sha256", "-in", $temporaryDump, "-out", $encryptedPath, "-pass", "env:BACKUP_ENCRYPTION_PASSPHRASE")
    & $openssl @encryptArgs
    if ($LASTEXITCODE -ne 0) { throw "OpenSSL encryption failed with exit code $LASTEXITCODE." }

    $hmacKey = [Text.Encoding]::UTF8.GetBytes("telemedicine-backup-hmac:" + $env:BACKUP_ENCRYPTION_PASSPHRASE)
    $hmac = [Security.Cryptography.HMACSHA256]::new($hmacKey)
    $encryptedStream = [IO.File]::OpenRead($encryptedPath)
    try {
        $mac = $hmac.ComputeHash($encryptedStream)
    }
    finally {
        $encryptedStream.Dispose()
        $hmac.Dispose()
    }
    [IO.File]::WriteAllText($encryptedPath + ".hmac", [Convert]::ToBase64String($mac))

    $cutoff = (Get-Date).AddDays(-$RetentionDays)
    Get-ChildItem -LiteralPath $outputDirectory -Filter "telemedicine-*.dump.enc" -File |
        Where-Object { $_.LastWriteTime -lt $cutoff } |
        ForEach-Object {
            Remove-Item -LiteralPath ($_.FullName + ".hmac") -Force -ErrorAction SilentlyContinue
            Remove-Item -LiteralPath $_.FullName -Force
        }

    Write-Output "Encrypted backup created: $encryptedPath"
}
catch {
    Remove-Item -LiteralPath $encryptedPath -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath ($encryptedPath + ".hmac") -Force -ErrorAction SilentlyContinue
    throw
}
finally {
    Remove-Item -LiteralPath $temporaryDump -Force -ErrorAction SilentlyContinue
}
