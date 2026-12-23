# 생성 이미지 왼쪽 아래에 사용 모델 이름을 찍는다 (원본은 그대로 두고 새 파일로 저장)
# 사용: powershell -File tools/label-model.ps1 -In a.png -Out a_labeled.png -Text "google/gemini-nano-banana-3"
param([Parameter(Mandatory)][string]$In, [Parameter(Mandatory)][string]$Out, [Parameter(Mandatory)][string]$Text)
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile((Resolve-Path -LiteralPath $In))
$bmp = New-Object System.Drawing.Bitmap $img.Width, $img.Height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.DrawImage($img, 0, 0, $img.Width, $img.Height); $img.Dispose()
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
$fs = [math]::Max(14, [int]($bmp.Width / 85))
$font = New-Object System.Drawing.Font('Segoe UI', $fs, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$label = "MODEL  $Text"
$sz = $g.MeasureString($label, $font); $pad = [int]($fs * 0.6)
$x = $pad * 2; $y = $bmp.Height - $sz.Height - $pad * 3
$g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(210, 16, 16, 18))), $x, $y, $sz.Width + $pad * 2, $sz.Height + $pad)
$g.DrawString($label, $font, [System.Drawing.Brushes]::White, $x + $pad, $y + $pad / 2)
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
"labeled $Out"
