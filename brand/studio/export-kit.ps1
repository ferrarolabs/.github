# Screenshots every page listed by build-kit.js with headless Edge.
# Usage: powershell -File brand/studio/export-kit.ps1 <scratch folder>
param([string]$Scratch)
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$renders = Get-Content (Join-Path $Scratch 'renders.json') -Raw | ConvertFrom-Json
$prof = Join-Path $Scratch 'edge-prof'
foreach ($r in $renders) {
  $bg = if ($r.transparent) { '--default-background-color=00000000' } else { '--default-background-color=FFFFFFFF' }
  $url = 'file:///' + $r.html.Replace([char]92, [char]47)
  & $edge --headless=new --disable-gpu --hide-scrollbars $bg "--force-device-scale-factor=$($r.dsf)" "--window-size=$($r.win[0]),$($r.win[1])" "--user-data-dir=$prof" "--screenshot=$($r.out)" $url 2>$null | Out-Null
}
"$($renders.Count) immagini"
