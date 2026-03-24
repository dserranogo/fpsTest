Invoke-WebRequest -Uri 'https://upload.wikimedia.org/wikipedia/commons/d/dd/Muybridge_race_horse_animated.gif' -OutFile 'e:\dserrano\documentos\Proyectos\fpsTest\horse.gif'
Add-Type -AssemblyName System.Drawing
$gifPath = 'e:\dserrano\documentos\Proyectos\fpsTest\horse.gif'
$gif = [System.Drawing.Image]::FromFile($gifPath)
$fd = New-Object System.Drawing.Imaging.FrameDimension($gif.FrameDimensionsList[0])
$count = $gif.GetFrameCount($fd)
Write-Output "Found $count frames."
for ($i = 0; $i -lt $count; $i++) {
    $gif.SelectActiveFrame($fd, $i)
    $outPath = "e:\dserrano\documentos\Proyectos\fpsTest\frame_${i}.png"
    $gif.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
}
$gif.Dispose()
Write-Output "Done extracting."
