# test-simple.ps1
Write-Host "=== Testing CRDT Sync ===" -ForegroundColor Green

# Insert into Peer A
Write-Host "`n[1] Inserting into Peer A..." -ForegroundColor Yellow
$bodyA = @{
    sql = "INSERT INTO users (id, email, name) VALUES ('u1', 'alice@x.com', 'Alice')"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/execute" -Method POST -ContentType "application/json" -Body $bodyA

# Insert into Peer B
Write-Host "[2] Inserting into Peer B..." -ForegroundColor Yellow
$bodyB = @{
    sql = "INSERT INTO users (id, email, name) VALUES ('u1', 'alice@x.com', 'Bob')"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3002/execute" -Method POST -ContentType "application/json" -Body $bodyB

# Wait a moment
Start-Sleep -Seconds 1

# Get hashes before sync
Write-Host "`n[3] Hashes BEFORE sync:" -ForegroundColor Yellow
$hashA = (Invoke-RestMethod -Uri "http://localhost:3001/hash").hash
$hashB = (Invoke-RestMethod -Uri "http://localhost:3002/hash").hash
Write-Host "Peer A: $hashA"
Write-Host "Peer B: $hashB"

# Sync A with B
Write-Host "`n[4] Syncing A <-> B..." -ForegroundColor Yellow
$syncBody = @{
    targetPeerId = "B"
    targetUrl = "http://localhost:3002"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/sync" -Method POST -ContentType "application/json" -Body $syncBody

# Wait for sync to complete
Start-Sleep -Seconds 1

# Get hashes after sync
Write-Host "`n[5] Hashes AFTER sync:" -ForegroundColor Yellow
$hashA = (Invoke-RestMethod -Uri "http://localhost:3001/hash").hash
$hashB = (Invoke-RestMethod -Uri "http://localhost:3002/hash").hash
Write-Host "Peer A: $hashA"
Write-Host "Peer B: $hashB"

# Verify
if ($hashA -eq $hashB) {
    Write-Host "`n✅ SUCCESS! Both peers have IDENTICAL data!" -ForegroundColor Green
    Write-Host "🎉 Your CRDT database is working!" -ForegroundColor Green
} else {
    Write-Host "`n❌ FAILURE! Peers disagree!" -ForegroundColor Red
}