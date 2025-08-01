@echo off
echo 테스트 실행 중...

if "%1"=="" (
    echo 모든 테스트 실행
    npm run test:run
) else (
    echo 특정 파일 테스트: %1
    npm run test:run -- %1
)

echo 테스트 완료!
pause