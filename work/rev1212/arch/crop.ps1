function Get-Grid($f,$pg){ $o="$sp\_bb.html"; & pdftotext -bbox -enc UTF-8 -f $pg -l $pg $f $o 2>$null; $x=[IO.File]::ReadAllText($o,[Text.Encoding]::UTF8)
 $w=[regex]::Matches($x,'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(X1|X2|Y5|Y4)</word>') | %{ [pscustomobject]@{t=$_.Groups[5].Value;x=([double]$_.Groups[1].Value+[double]$_.Groups[3].Value)/2;y=([double]$_.Groups[2].Value+[double]$_.Groups[4].Value)/2} }
 $X1=($w|?{$_.t -eq 'X1'}|sort y|select -First 1).x; $X2=($w|?{$_.t -eq 'X2'}|sort y|select -First 1).x; $Y5=($w|?{$_.t -eq 'Y5'}|sort x|select -First 1).y; $Y4=($w|?{$_.t -eq 'Y4'}|sort x|select -First 1).y
 [pscustomobject]@{X1=$X1;Y5=$Y5;s=($X2-$X1)/15.8;sy=($Y4-$Y5)/15.8} }
function Crop-Plan($f,$pg,$name,[double]$x0,[double]$x1,[double]$y0,[double]$y1,[double]$pxm){ $G=Get-Grid $f $pg; if(-not $G.s){ "NOGRID $name"; return }; $dpi=[math]::Round($pxm*72/$G.s); $k=$dpi/72
 $X=[math]::Round(($G.X1+$x0*$G.s)*$k); $Y=[math]::Round(($G.Y5+(35.55-$y1)*$G.sy)*$k); $W=[math]::Round(($x1-$x0)*$G.s*$k); $H=[math]::Round(($y1-$y0)*$G.sy*$k)
 & pdftoppm -r $dpi -f $pg -l $pg -x $X -y $Y -W $W -H $H -png -singlefile $f "$sp\c_$name" 2>$null; "{0}: s={1:N2} sy={2:N2} dpi={3} {4}x{5}" -f $name,$G.s,$G.sy,$dpi,$W,$H }
