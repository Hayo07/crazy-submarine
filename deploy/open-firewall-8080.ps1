param(
    [int]$Port = 8080
)

$ErrorActionPreference = "Stop"

$principal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
$isAdmin = $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "[需要管理员权限] 请右键本脚本选择“以管理员身份运行”，或在管理员 PowerShell 中执行：" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  netsh advfirewall firewall add rule name=`"MJ-Ocean-Salvage-$Port`" dir=in action=allow protocol=TCP localport=$Port" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

$ruleName = "MJ-Ocean-Salvage-$Port"
$existing = netsh advfirewall firewall show rule name="$ruleName" 2>$null
if ($LASTEXITCODE -eq 0 -and ($existing -match $ruleName)) {
    Write-Host "[已存在] Windows 防火墙入站规则 `"$ruleName`" (TCP $Port) 已配置。" -ForegroundColor Green
    exit 0
}

Write-Host "正在添加 Windows 防火墙 TCP $Port 入站放行规则..." -ForegroundColor Cyan
netsh advfirewall firewall add rule name="$ruleName" dir=in action=allow protocol=TCP localport=$Port | Out-Null

if ($LASTEXITCODE -eq 0) {
    Write-Host "[成功] 已放行 Windows 防火墙入站 TCP 端口 $Port！" -ForegroundColor Green
    Write-Host "提示：请同时确认阿里云/腾讯云/华为云控制台的【安全组】已放行入方向 TCP $Port。" -ForegroundColor Yellow
} else {
    Write-Host "[失败] 添加防火墙规则失败，请手动在“高级安全 Windows Defender 防火墙”中放行入站 TCP $Port。" -ForegroundColor Red
    exit 1
}
