# Ponte do WhatsApp do SAGA: liga a ponte sozinha quando o computador liga (mesmo sem ninguém entrar no Windows).
# Rodar UMA vez, no PowerShell COMO ADMINISTRADOR, dentro desta pasta:  powershell -ExecutionPolicy Bypass -File .\instalar_tarefa.ps1
$pasta = Split-Path -Parent $MyInvocation.MyCommand.Path
$acao = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$pasta\iniciar.bat`"" -WorkingDirectory $pasta
$quando = New-ScheduledTaskTrigger -AtStartup
$regras = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
  -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit (New-TimeSpan -Days 0)
$quem = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
Register-ScheduledTask -TaskName "SAGA - Ponte do WhatsApp" -Action $acao -Trigger $quando -Settings $regras -Principal $quem -Force
Write-Host "Pronto: a ponte liga sozinha quando o computador ligar. Para ligar agora: Start-ScheduledTask 'SAGA - Ponte do WhatsApp'"
