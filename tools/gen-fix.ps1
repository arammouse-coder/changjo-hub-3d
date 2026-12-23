# 수정 회차 생성: 작업 목록(json: id, images[], prompt) → <id>_nano-banana-3_<Round>.png + 모델 이름 표시
# 사용: & .\tools\gen-fix.ps1 -Jobs work\rev1212\fix-r2.json -Round r2 [-Ids a,b]
param([Parameter(Mandatory)][string]$Jobs, [string]$Round = 'r2', [string[]]$Ids, [string]$Model = 'google/gemini-nano-banana-3', [string]$Tag = 'nano-banana-3')
$root = Split-Path $PSScriptRoot -Parent
$list = Get-Content -LiteralPath (Join-Path $root $Jobs) -Raw -Encoding UTF8 | ConvertFrom-Json
if ($Ids) { $list = $list | Where-Object { $Ids -contains $_.id } }
$common = @'
Render it as a real architectural interior photograph of a built space - straight verticals, natural wide lens - not a CGI render and not an AI illustration. Neutral to slightly warm white light, soft daylight, smooth falloff, soft contact shadows, no blown highlights, no crushed blacks, no bloom halos. Real micro-texture on wood grain, matte plaster, felt and fabric, brushed steel and real books. Crisp physically accurate edges with tiny highlights on rounded corners. No people. No Korean text, no logos.
'@
$H = @{ Authorization = "Bearer $([Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY','User'))" }
$u0 = (Invoke-RestMethod -Uri 'https://openrouter.ai/api/v1/key' -Headers $H).data.usage
$jobsRun = foreach ($j in $list) {
  $imgs = @($j.images | ForEach-Object { Join-Path $root $_ })
  $out = "$root\generated\rev1212\img\$($j.id)_${Tag}_$Round.png"
  $p = if ($j.raw) { $j.prompt } else { "$($j.prompt)`n$common" }
  Start-Job -ArgumentList $p, $out, $Model, $imgs -ScriptBlock {
    param($p, $o, $m, $im)
    $env:OPENROUTER_API_KEY = [Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY','User')
    & "$env:USERPROFILE\.claude\tools\openrouter-gen.ps1" -Kind image -Prompt $p -Out $o -Model $m -AspectRatio 16:9 -Resolution 2K -Images $im
  }
}
$jobsRun | Wait-Job | Receive-Job
$jobsRun | Remove-Job
foreach ($j in $list) {
  $f = "$root\generated\rev1212\img\$($j.id)_${Tag}_$Round.png"
  if (Test-Path $f) { & "$PSScriptRoot\label-model.ps1" -In $f -Out "$root\generated\rev1212\img\$($j.id)_${Tag}_${Round}_label.png" -Text $Model } else { "MISSING $($j.id)" }
}
Start-Sleep -Seconds 8
$u1 = (Invoke-RestMethod -Uri 'https://openrouter.ai/api/v1/key' -Headers $H).data.usage
"cost this batch: $([math]::Round($u1 - $u0, 4)) USD for $(@($list).Count) images"
