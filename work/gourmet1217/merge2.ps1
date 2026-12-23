. "$PSScriptRoot\patchlib.ps1"
$f="$PSScriptRoot\fix"; $b=[Pt]::Load("$f\c1e.png")
[Pt]::Merge($b,"$f\WR.png",1910,640,576,324,[float[]](1918,648,2478,648,2478,956,1918,956),3)
[Pt]::Merge($b,"$f\WL.png",0,744,768,432,[float[]](-20,752,700,752,700,1168,-20,1168),3)
# 바 오른쪽 끝 검은 틈: 위아래 스틸 색으로 세로 보간
for($x=1881;$x -le 1930;$x++){ $A=$b.GetPixel($x,829); $B2=$b.GetPixel($x,843); for($y=830;$y -le 842;$y++){ $k=($y-829)/14.0; $b.SetPixel($x,$y,[Drawing.Color]::FromArgb(255,[int]($A.R*(1-$k)+$B2.R*$k),[int]($A.G*(1-$k)+$B2.G*$k),[int]($A.B*(1-$k)+$B2.B*$k))) } }
$b.Save("$f\c1f.png"); $b.Dispose()
Save-Zoom "$f\c1f.png" "$f\c1f_z2.png" 1840 780 140 100 8
Save-Zoom "$f\c1f.png" "$f\WS_in.png" 2080 392 640 1138 2
