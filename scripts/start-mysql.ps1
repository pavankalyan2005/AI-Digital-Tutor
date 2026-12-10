$mysqlExe = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe"
$iniPath = "C:\Users\pavan\AppData\Local\MySQL\my_ai_tutor.ini"

$listening = netstat -ano | Select-String ":3306\s+.*LISTENING"
if ($listening) {
  Write-Host "MySQL 8.4 is already running on port 3306."
  exit 0
}

if (!(Test-Path $mysqlExe)) {
  Write-Error "mysqld.exe not found at $mysqlExe"
  exit 1
}

if (!(Test-Path $iniPath)) {
  Write-Error "MySQL config file not found at $iniPath"
  exit 1
}

Start-Process -FilePath $mysqlExe -ArgumentList "--defaults-file=`"$iniPath`"" -WindowStyle Hidden
Write-Host "Started MySQL 8.4 daemon on 127.0.0.1:3306."
