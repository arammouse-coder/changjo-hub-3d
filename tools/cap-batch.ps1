param([string[]]$Batches, [string]$W='1280', [string]$H='720', [string]$Suffix='')
# 묶음마다 새 브라우저로 — 메모리가 모자라면 기다렸다가, 끊긴 묶음은 다시
$env:CAP_W=$W; $env:CAP_H=$H; $env:CAP_SUFFIX=$Suffix; $env:CAP_LIMIT_MIN='12'
foreach($b in $Batches){ for($i=0;$i -lt 120;$i++){
  $r = (cmd /c "start /b /wait /belownormal /affinity FFFF node tools\cap1212.mjs http://localhost:5212 $b") -join "`n"
  $left = @($b.Split(',') | Where-Object { $r -notmatch "\\$_$Suffix\.png" }); "$((Get-Date).ToString('HH:mm')) done=$(@($b.Split(',')).Count-$left.Count) left=$($left -join ',') $(($r | Select-String 'pageerror.*' -AllMatches).Matches.Value -join ';')"
  if(-not $left.Count){ break }; $b = $left -join ','; Start-Sleep 20 } }
'ALL DONE'
