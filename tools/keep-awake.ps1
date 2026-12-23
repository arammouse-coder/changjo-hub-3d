# Keeps the display and system awake while this process lives (no powercfg changes; ends = back to normal).
# Logs charger / battery / free memory so an unexpected shutdown can be traced afterwards.
param([double]$Hours = 8, [string]$Log = "$PSScriptRoot\..\work\rev1212\power.log")
Add-Type -Name P -Namespace W -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
$end = (Get-Date).AddHours($Hours); $last = ''
while ((Get-Date) -lt $end) {
  # ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED
  [void][W.P]::SetThreadExecutionState([uint32]2147483651)
  $b = Get-CimInstance Win32_Battery; $o = Get-CimInstance Win32_OperatingSystem
  $now = "st=$($b.BatteryStatus)"
  if ($now -ne $last -or (Get-Date).Minute % 5 -eq 0) {
    Add-Content $Log ("{0} {1} bat={2}% free={3}GB" -f (Get-Date -f 'MM-dd HH:mm:ss'), $now, $b.EstimatedChargeRemaining, [math]::Round($o.FreePhysicalMemory / 1MB, 1))
  }
  $last = $now
  Start-Sleep 50
}
[void][W.P]::SetThreadExecutionState([uint32]2147483648)
