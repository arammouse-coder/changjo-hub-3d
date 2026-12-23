# B1 12-16 재구성 컷 — 3D 밑그림(<Tag>_b1_<Name>.png) + 공통/개별 프롬프트(<Set>-common.txt + <Set>-<Name>.txt)로 생성. 502 면 다음 모델로 넘어간다.
param([Parameter(Mandatory)][string]$Name, [string]$Tag = 'm25', [string]$Set = 'b1r')
$root = Split-Path (Split-Path (Split-Path $PSScriptRoot))
$env:OPENROUTER_API_KEY = [Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY', 'User')
$g = "$env:USERPROFILE\.claude\tools\openrouter-gen.ps1"
$p = (Get-Content -Raw -Encoding UTF8 "$PSScriptRoot\$Set-common.txt") + (Get-Content -Raw -Encoding UTF8 "$PSScriptRoot\$Set-$Name.txt")
$base = "$root\generated\rev1212\3d\$($Tag)_b1_$Name.png"
foreach ($m in @(@('openai/gpt-image-2.6-sunburst', 'gpt26'), @('google/gemini-nano-banana-3', 'nb3'), @('openai/gpt-image-2.6-sunburst', 'gpt26'), @('google/gemini-3-pro-image', 'g3pro'))) {   # 12-15 밤 구글 계열 502 — GPT 먼저
  try { & $g -Kind image -Prompt $p -Images $base -Out "$root\generated\rev1212\img\$($Tag)_b1_$($Name)_$($m[1]).png" -Model $m[0] -AspectRatio 16:9 -Resolution 2K -ErrorAction Stop; exit 0 }
  catch { "FAIL $($m[0]): $($_.Exception.Message)" }
}
exit 1
