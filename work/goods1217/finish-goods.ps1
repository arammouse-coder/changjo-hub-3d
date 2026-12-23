param([Parameter(Mandatory)][string]$Xlsx,[Parameter(Mandatory)][string]$Pdf)
$x=New-Object -ComObject Excel.Application; $x.Visible=$false; $x.DisplayAlerts=$false
try { $wb=$x.Workbooks.Open($Xlsx); $x.CalculateFullRebuild()
  foreach($ws in $wb.Worksheets){ $q=$ws.UsedRange; if($ws.Name -ne '총괄표'){ $q.Rows.AutoFit()|Out-Null }; $last=$q.Row+$q.Rows.Count-1; for($i=3;$i -le $last;$i++){ $r=$ws.Rows.Item($i); if($r.RowHeight -lt 18){$r.RowHeight=18}elseif($ws.Name -ne '총괄표'){$r.RowHeight=[Math]::Min(400,$r.RowHeight+4)} } }
  $s=$wb.Worksheets.Item('총괄표'); foreach($i in 5..30){ if($s.Range("C$i").Text.Length -gt 46){ $s.Rows.Item($i).RowHeight=27 } }
  $n=0;$bad=0; foreach($ws in $wb.Worksheets){ foreach($c in $ws.UsedRange.Cells){ if($c.HasFormula){ $n++; if($c.Text -match '^#'){ $bad++; "$($ws.Name)!$($c.Address($false,$false)) $($c.Text)" } } } }; "수식 $n 개, 오류 $bad 개"
  $show={ param($t) "{0}: 공급가액 {1:N0} / 부가세 포함 {2:N0} / 여유 {3:N0} {4}" -f $t,$s.Range('F27').Value2,$s.Range('F29').Value2,$s.Range('F30').Value2,$s.Range('G30').Text }
  & $show '기본'; foreach($i in 5..30){ "{0} | {1} | {2:N0} | {3:N0}" -f $s.Range("A$i").Text,$s.Range("B$i").Text,$s.Range("D$i").Value2,$s.Range("F$i").Value2 }
  $k=$wb.Worksheets.Item('원가계산서'); foreach($i in 4..29){ "{0} | {1:N0} | {2:N4} {3:N4} {4:N4}" -f $k.Range("A$i").Text,$k.Range("D$i").Value2,$k.Range("F$i").Value2,$k.Range("G$i").Value2,$k.Range("H$i").Value2 }
  foreach($t in @(@(0,0,'2순위 제외'),@(1,1,'철거 포함'),@(0,1,'철거 포함 · 2순위 제외'))){ $s.Range('F33').Value2=[double]$t[0]; $s.Range('F34').Value2=[double]$t[1]; $x.Calculate(); & $show $t[2] }
  $s.Range('F33').Value2=[double]1; $s.Range('F34').Value2=[double]0; $x.Calculate(); & $show '되돌림'
  $s.Activate(); $s.Range('A1').Select()|Out-Null; $wb.Save(); $wb.ExportAsFixedFormat(0,$Pdf); $wb.Close($false)
} finally { $x.Quit(); [Runtime.InteropServices.Marshal]::ReleaseComObject($x)|Out-Null }