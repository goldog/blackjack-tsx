# 테스트를 실행하고 자동으로 종료하는 PowerShell 스크립트
param(
    [string]$TestFile = "",
    [int]$TimeoutSeconds = 30
)

Write-Host "테스트 실행 중..." -ForegroundColor Green

if ($TestFile -ne "") {
    Write-Host "특정 파일 테스트: $TestFile" -ForegroundColor Yellow
    $process = Start-Process -FilePath "npm" -ArgumentList "run", "test:run", "--", $TestFile -PassThru -NoNewWindow
} else {
    Write-Host "모든 테스트 실행" -ForegroundColor Yellow
    $process = Start-Process -FilePath "npm" -ArgumentList "run", "test:run" -PassThru -NoNewWindow
}

# 프로세스가 완료되거나 타임아웃될 때까지 대기
$completed = $process.WaitForExit($TimeoutSeconds * 1000)

if ($completed) {
    Write-Host "테스트 완료! 종료 코드: $($process.ExitCode)" -ForegroundColor Green
    exit $process.ExitCode
} else {
    Write-Host "테스트가 $TimeoutSeconds 초 후 타임아웃되었습니다. 프로세스를 종료합니다." -ForegroundColor Red
    $process.Kill()
    exit 1
}