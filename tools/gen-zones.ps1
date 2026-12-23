# 공간별 실사 생성 (나노바나나 3) — 3D 컷(구도 고정) + 이전 재설정 컷(디자인 참고) → 모델 이름 표시
# 사용: powershell -File tools/gen-zones.ps1 -Ids b1_hall,b1_hidden
param([Parameter(Mandatory)][string[]]$Ids, [string]$Model = 'google/gemini-nano-banana-3', [string]$Tag = 'nano-banana-3')
$root = Split-Path $PSScriptRoot -Parent
$zones = Get-Content -LiteralPath "$root\work\rev1212\zones.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$common = @'
Render it as a real architectural interior photograph of a built space - eye-level camera, straight verticals, natural wide lens - not a CGI render and not an AI illustration.
Lighting: neutral to slightly warm white light (about 3500-4000 K), soft daylight plus the interior light sources glowing softly (LED lines under shelves, opal globe lamps, lightboxes, backlit bands). Smooth falloff and gentle gradients on walls, soft contact shadows under every object, no blown-out highlights, no crushed black shadows, no bloom halos.
Materials with real micro-texture: oak and walnut grain, matte plaster with subtle tonal variation, woven fabric and felt, brushed stainless steel, real books with varied spines and covers, clear glass with faint reflections, floors with soft blurred reflections. Saturated colors (cobalt, vermilion, yellow-green, yellow, tomato red, pink) stay exactly where they are.
Edges: crisp, physically accurate edges with tiny highlights on slightly rounded corners, thin shadow gaps between panels. No painterly strokes, no warped geometry, no plastic sheen.
'@
$H = @{ Authorization = "Bearer $([Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY','User'))" }
$u0 = (Invoke-RestMethod -Uri 'https://openrouter.ai/api/v1/key' -Headers $H).data.usage
$jobs = foreach ($id in $Ids) {
  $z = $zones | Where-Object id -eq $id
  $text = if ($z.text -eq 'menu') { 'Short English signage only where Image 2 shows it (menu band words such as Starters, Mains, Sides, Desserts, Specials, To Go; Today''s Special; Reserved; Order Here). No Korean text, no logos, no people.' } else { 'No text, letters, numbers, signs, logos or people anywhere.' }
  $prompt = "Image 1 is the camera view and layout to keep: keep exactly its camera position, angle and lens, the architecture (walls, columns, windows, ceiling, stairs) and the position, size, outline and main color of every object. Do not add, remove or move objects. Image 1 is only a simple 3D massing model, so turn every block into the real, finely made piece it stands for (real books on shelves, upholstery, wood joinery, metal details) while keeping its footprint and color.`nImage 2 is a design reference only: borrow its furniture detailing, material quality, lighting mood and photographic realism, but not its layout or camera.`nThe space: $($z.desc).`n$common`n$text"
  $base = "$root\generated\rev1212\3d\$id.png"; $ref = "$root\generated\rev1212\sheet\$($z.ref)"; $out = "$root\generated\rev1212\img\${id}_$Tag.png"
  Start-Job -ArgumentList $prompt, $out, $Model, $base, $ref -ScriptBlock {
    param($p, $o, $m, $b, $r)
    $env:OPENROUTER_API_KEY = [Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY','User')
    & "$env:USERPROFILE\.claude\tools\openrouter-gen.ps1" -Kind image -Prompt $p -Out $o -Model $m -AspectRatio 16:9 -Resolution 2K -Images @($b, $r)
  }
}
$jobs | Wait-Job | Receive-Job
$jobs | Remove-Job
foreach ($id in $Ids) {
  $f = "$root\generated\rev1212\img\${id}_$Tag.png"
  if (Test-Path $f) { & "$PSScriptRoot\label-model.ps1" -In $f -Out "$root\generated\rev1212\img\${id}_${Tag}_label.png" -Text $Model } else { "MISSING $id" }
}
Start-Sleep -Seconds 5
$u1 = (Invoke-RestMethod -Uri 'https://openrouter.ai/api/v1/key' -Headers $H).data.usage
"cost this batch: $([math]::Round($u1 - $u0, 4)) USD for $($Ids.Count) images"
