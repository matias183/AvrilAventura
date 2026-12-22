Add-Type -AssemblyName System.Drawing

# Genera las partes recortadas (transparentes) para los skeletons Spine.
# Cada parte se recorta a su bounding box real y guarda un JSON de metadatos.

function Crop-Region {
    param(
        [System.Drawing.Bitmap]$bmp,
        [int]$rx, [int]$ry, [int]$rw, [int]$rh,
        [string]$dst
    )
    $minX = $rx + $rw; $maxX = $rx - 1; $minY = $ry + $rh; $maxY = $ry - 1
    for ($y = $ry; $y -lt ($ry + $rh); $y++) {
        for ($x = $rx; $x -lt ($rx + $rw); $x++) {
            $c = $bmp.GetPixel($x, $y)
            if ($c.A -lt 128) { continue }
            if ($c.R -gt 245 -and $c.G -gt 245 -and $c.B -gt 240) { continue }
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
    if ($maxX -lt $minX) { Write-Host "  VACIO: $dst"; return $null }

    $cw = $maxX - $minX + 1
    $ch = $maxY - $minY + 1
    $out = New-Object System.Drawing.Bitmap($cw, $ch)
    for ($y = 0; $y -lt $ch; $y++) {
        for ($x = 0; $x -lt $cw; $x++) {
            $c = $bmp.GetPixel($minX + $x, $minY + $y)
            if ($c.R -gt 245 -and $c.G -gt 245 -and $c.B -gt 240) { $c = [System.Drawing.Color]::Transparent }
            $out.SetPixel($x, $y, $c)
        }
    }
    $out.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Host ("  {0}: {1}x{2} en ({3},{4})" -f (Split-Path $dst -Leaf), $cw, $ch, $minX, $minY)
    $out.Dispose()
    return @{ x = $minX; y = $minY; w = $cw; h = $ch }
}

function Build-Parts {
    param(
        [string]$src,
        [string]$outDir,
        [string]$prefix,
        [hashtable]$regions
    )
    New-Item -ItemType Directory -Path $outDir -Force | Out-Null
    $bmp = New-Object System.Drawing.Bitmap($src)
    Write-Host "=== $src ==="
    $meta = @{}
    foreach ($name in $regions.Keys) {
        $r = $regions[$name]
        $dst = Join-Path $outDir "$prefix-$name.png"
        $res = Crop-Region -bmp $bmp -rx $r[0] -ry $r[1] -rw $r[2] -rh $r[3] -dst $dst
        if ($res) { $meta[$name] = $res }
    }
    $bmp.Dispose()
    $meta | ConvertTo-Json -Depth 5 | Set-Content (Join-Path $outDir "$prefix-meta.json")
}

# --- AVRIL (864x1152, escala 12 -> 72x96) ---
# Rig: torso (cuerpo+brazos como una pieza), head (gorro+cara), leg-l, leg-r, tail.
# Los brazos NO se separan del torso porque en el arte son continuos.
$avrilRegions = @{
    "torso"  = @(144, 540, 640, 460)
    "head"   = @(144, 150, 640, 420)
    "leg-l"  = @(296, 985, 130, 115)
    "leg-r"  = @(440, 985, 130, 115)
    "tail"   = @(585, 890, 195, 135)
}
Build-Parts "E:\Programacion\Avril\Proyecto1\Img\Misc\Avril.png" "E:\Programacion\Avril\Proyecto1\public\SpineAvril2" "avril2" $avrilRegions

# --- RUBIO (864x1152) ---
$rubioRegions = @{
    "torso"  = @(89, 560, 690, 440)
    "head"   = @(89, 200, 690, 380)
    "leg-l"  = @(296, 985, 130, 115)
    "leg-r"  = @(440, 985, 130, 115)
    "tail"   = @(115, 875, 165, 150)
}
Build-Parts "E:\Programacion\Avril\Proyecto1\Img\Misc\rubio.png" "E:\Programacion\Avril\Proyecto1\public\SpineRubio" "rubio" $rubioRegions