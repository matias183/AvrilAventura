Add-Type -AssemblyName System.Drawing

# Genera atlas Spine (regiones rotadas 90 CCW) + skeleton.json para un personaje.
# Rig: torso (cuerpo+brazos), head (gorro+cara), leg-l, leg-r, tail.
# Los parametros se leen de $args: PartsDir, Prefix, OutDir, Name, Scale, TailSide

$argList = @{}
for ($i = 0; $i -lt $args.Count; $i += 2) { $argList[$args[$i]] = $args[$i + 1] }
$PartsDir = $argList["PartsDir"]
$Prefix = $argList["Prefix"]
$OutDir = $argList["OutDir"]
$Name = $argList["Name"]
$Scale = [int]$argList["Scale"]
$TailSide = $argList["TailSide"]

# ---------- helpers ----------
function Get-PngSize([string]$path) {
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $w = [int]$bytes[16] * 16777216 + [int]$bytes[17] * 65536 + [int]$bytes[18] * 256 + [int]$bytes[19]
    $h = [int]$bytes[20] * 16777216 + [int]$bytes[21] * 65536 + [int]$bytes[22] * 256 + [int]$bytes[23]
    return @($w, $h)
}

function Rotate90CCW([System.Drawing.Bitmap]$bmp) {
    $w = $bmp.Width; $h = $bmp.Height
    $out = New-Object System.Drawing.Bitmap($h, $w)
    for ($y = 0; $y -lt $h; $y++) {
        for ($x = 0; $x -lt $w; $x++) {
            $out.SetPixel($y, $w - 1 - $x, $bmp.GetPixel($x, $y))
        }
    }
    return $out
}

# ---------- cargar partes ----------
$partNames = @("torso", "head", "leg-l", "leg-r", "tail")
$sizes = @{}
$bitmaps = @{}
foreach ($n in $partNames) {
    $p = Join-Path $PartsDir "$Prefix-$n.png"
    $wh = Get-PngSize $p
    $sizes[$n] = $wh
    $bitmaps[$n] = (New-Object System.Drawing.Bitmap($p))
}

# ---------- atlas: rotar 90 CCW y empaquetar en una fila ----------
New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
$pad = 2
$x = $pad
$atlasLines = @()
$rotated = @{}
foreach ($n in $partNames) {
    $bmp = $bitmaps[$n]
    $rot = Rotate90CCW $bmp
    $rotated[$n] = $rot
    $rw = $rot.Width; $rh = $rot.Height
    # Con rotate:true, size/orig son las dimensiones SIN rotar.
    $atlasLines += "$Prefix-$n"
    $atlasLines += "  rotate: true"
    $atlasLines += "  xy: $x, $pad"
    $atlasLines += "  size: $rh, $rw"
    $atlasLines += "  orig: $rh, $rw"
    $atlasLines += "  offset: 0, 0"
    $atlasLines += "  index: -1"
    $x += $rw + $pad
}
$atlasW = $x
$maxH = 0
foreach ($n in $partNames) { $maxH = [math]::Max($maxH, $rotated[$n].Height) }
$atlasH = $maxH + 2 * $pad

$pageName = "$Name.png"
$atlas = New-Object System.Drawing.Bitmap($atlasW, $atlasH)
$g = [System.Drawing.Graphics]::FromImage($atlas)
$g.FillRectangle([System.Drawing.Brushes]::Transparent, 0, 0, $atlasW, $atlasH)
$cx = $pad
foreach ($n in $partNames) {
    $rot = $rotated[$n]
    $g.DrawImage($rot, $cx, $pad)
    $cx += $rot.Width + $pad
    $rot.Dispose()
}
$g.Dispose()
$atlas.Save((Join-Path $OutDir $pageName), [System.Drawing.Imaging.ImageFormat]::Png)
$atlas.Dispose()

$atlasText = "`n$pageName`nsize: $atlasW,$atlasH`nformat: RGBA8888`nfilter: Nearest,Nearest`nrepeat: none`n$($atlasLines -join "`n")"
[System.IO.File]::WriteAllText((Join-Path $OutDir "$Name.atlas"), $atlasText)

# ---------- geometria en unidades spine ----------
function U([int]$px) { return ([math]::Round($px / $Scale, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) }

# metadatos con los bounding boxes originales (px en la imagen fuente)
$metaPath = Join-Path $PartsDir "$Prefix-meta.json"
if (-not (Test-Path $metaPath)) { throw "Falta $metaPath" }
$meta = Get-Content $metaPath -Raw | ConvertFrom-Json
$bbox = @{}
foreach ($n in $partNames) {
    $m = $meta.$n
    $bbox[$n] = @{ x = [int]$m.x; y = [int]$m.y; w = [int]$m.w; h = [int]$m.h }
}

$t = $bbox["torso"]; $h = $bbox["head"]; $ll = $bbox["leg-l"]; $lr = $bbox["leg-r"]; $tl = $bbox["tail"]

# --- pivotes (px en imagen fuente) ---
# torso: pivote en el centro-horizontal, a la altura de la cadera (75% de la altura)
$torsoPivot = @{ x = $t.x + $t.w / 2; y = $t.y + $t.h * 0.75 }
# head: pivote en la base del bbox de head (cuello), centrado.
$headPivot = @{ x = $h.x + $h.w / 2; y = $h.y + $h.h }
# legs: pivote en la cadera (extremo superior de la pierna), centrado en x
$legLPivot = @{ x = $ll.x + $ll.w / 2; y = $ll.y }
$legRPivot = @{ x = $lr.x + $lr.w / 2; y = $lr.y }
# tail: pivote en el extremo que se une al cuerpo
if ($TailSide -eq "right") {
    $tailPivot = @{ x = $tl.x + 15; y = $tl.y + $tl.h * 0.4 }
} else {
    $tailPivot = @{ x = $tl.x + $tl.w - 15; y = $tl.y + $tl.h * 0.4 }
}

# --- conversion a unidades spine (origen en los pies, y hacia arriba) ---
# Los pies están en la base de las piernas (no del torso, que se corta antes).
$feetY = [math]::Max($t.y + $t.h, $ll.y + $ll.h)
function SX([double]$px) { return [math]::Round(($px - $torsoPivot.x) / $Scale, 2) }
function SY([double]$px) { return [math]::Round(($feetY - $px) / $Scale, 2) }

# Posiciones ABSOLUTAS de cada hueso (unidades spine). Las posiciones relativas a la
# hueso padre se calculan restando la posición absoluta del padre.
# (Nota: evitar "SY $a - $b" porque PowerShell lo parsea como SY($a) y descarta "- $b".)
$torsoBoneAbsX = SX $torsoPivot.x
$torsoBoneAbsY = SY $torsoPivot.y
$headBoneAbsX = SX $headPivot.x
$headBoneAbsY = SY $headPivot.y
$legLBoneAbsX = SX $legLPivot.x
$legLBoneAbsY = SY $legLPivot.y
$legRBoneAbsX = SX $legRPivot.x
$legRBoneAbsY = SY $legRPivot.y
$tailBoneAbsX = SX $tailPivot.x
$tailBoneAbsY = SY $tailPivot.y

# huesos (rotacion 0; posiciones relativas al hueso padre "bone")
$bones = @()
$bones += '{ "name": "root" }'
$bones += '{ "name": "bone", "parent": "root", "length": ' + (U $t.h) + ', "rotation": 0, "x": ' + $torsoBoneAbsX + ', "y": ' + $torsoBoneAbsY + ' }'
$bones += '{ "name": "' + $Name + '-head", "parent": "bone", "length": ' + (U ($h.h * 0.5)) + ', "rotation": 0, "x": ' + ([math]::Round($headBoneAbsX - $torsoBoneAbsX, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ', "y": ' + ([math]::Round($headBoneAbsY - $torsoBoneAbsY, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ' }'
$bones += '{ "name": "' + $Name + '-leg-left", "parent": "bone", "length": ' + (U ($ll.h * 0.8)) + ', "rotation": 0, "x": ' + ([math]::Round($legLBoneAbsX - $torsoBoneAbsX, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ', "y": ' + ([math]::Round($legLBoneAbsY - $torsoBoneAbsY, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ' }'
$bones += '{ "name": "' + $Name + '-leg-right", "parent": "bone", "length": ' + (U ($lr.h * 0.8)) + ', "rotation": 0, "x": ' + ([math]::Round($legRBoneAbsX - $torsoBoneAbsX, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ', "y": ' + ([math]::Round($legRBoneAbsY - $torsoBoneAbsY, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ' }'
$bones += '{ "name": "' + $Name + '-tail", "parent": "bone", "length": ' + (U ($tl.w * 0.7)) + ', "rotation": 0, "x": ' + ([math]::Round($tailBoneAbsX - $torsoBoneAbsX, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ', "y": ' + ([math]::Round($tailBoneAbsY - $torsoBoneAbsY, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture) + ' }'

# slots (orden = z-order: primero atras, ultimo adelante). Cola y piernas detras del torso.
$slots = @()
$slots += '{ "name": "' + $Name + '-tail", "bone": "' + $Name + '-tail", "attachment": "' + $Name + '-tail" }'
$slots += '{ "name": "' + $Name + '-leg-l", "bone": "' + $Name + '-leg-left", "attachment": "' + $Name + '-leg-l" }'
$slots += '{ "name": "' + $Name + '-leg-r", "bone": "' + $Name + '-leg-right", "attachment": "' + $Name + '-leg-r" }'
$slots += '{ "name": "' + $Name + '-torso", "bone": "bone", "attachment": "' + $Name + '-torso" }'
$slots += '{ "name": "' + $Name + '-head", "bone": "' + $Name + '-head", "attachment": "' + $Name + '-head" }'

# attachments: x,y = offset del centro de la imagen respecto al pivote del hueso (unidades, y invertida)
function Attach([string]$n, [double]$pivotX, [double]$pivotY) {
    $s = $sizes[$n]
    $wU = U $s[0]; $hU = U $s[1]
    $imgCx = $bbox[$n].x + $s[0] / 2
    $imgCy = $bbox[$n].y + $s[1] / 2
    $ax = ([math]::Round(($imgCx - $pivotX) / $Scale, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture)
    $ay = ([math]::Round(($pivotY - $imgCy) / $Scale, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture)
    $slotName = $Prefix + "-" + $n
    return ('"{0}": {{ "{1}": {{ "x": {2}, "y": {3}, "rotation": 0, "width": {4}, "height": {5} }} }}' -f $slotName, $slotName, $ax, $ay, $wU, $hU)
}

$attachments = @()
$attachments += Attach "torso" $torsoPivot.x $torsoPivot.y
$attachments += Attach "head" $headPivot.x $headPivot.y
$attachments += Attach "leg-l" $legLPivot.x $legLPivot.y
$attachments += Attach "leg-r" $legRPivot.x $legRPivot.y
$attachments += Attach "tail" $tailPivot.x $tailPivot.y

# bounds del skeleton
$xs = @([double]$t.x, [double]$h.x, [double]$ll.x, [double]$lr.x, [double]$tl.x)
$maxXs = @(([double]$t.x + [double]$t.w), ([double]$h.x + [double]$h.w), ([double]$ll.x + [double]$ll.w), ([double]$lr.x + [double]$lr.w), ([double]$tl.x + [double]$tl.w))
$ys = @([double]$h.y, [double]$t.y, [double]$ll.y, [double]$lr.y, [double]$tl.y)
$minPx = ($xs | Measure-Object -Minimum).Minimum
$maxPx = ($maxXs | Measure-Object -Maximum).Maximum
$topPx = ($ys | Measure-Object -Minimum).Minimum
$botPx = [double]$t.y + [double]$t.h
$skX = ([math]::Round(($minPx - $torsoPivot.x) / $Scale, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture)
$skY = ([math]::Round(($feetY - $botPx) / $Scale, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture)
$skW = ([math]::Round(($maxPx - $minPx) / $Scale, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture)
$skH = ([math]::Round(($botPx - $topPx) / $Scale, 2)).ToString([System.Globalization.CultureInfo]::InvariantCulture)

# ---------- animaciones ----------
$head = $Name + "-head"
$legL = $Name + "-leg-left"
$legR = $Name + "-leg-right"
$tail = $Name + "-tail"

# Idle: respiracion sutil (cuerpo), cabeceo de cabeza, balanceo de cola.
$animIdleTpl = @'
		"bones": {
			"bone": {
				"rotate": [
					{ "time": 0.5, "angle": 2 },
					{ "time": 1 },
					{ "time": 1.5, "angle": 2 },
					{ "time": 2 }
				],
				"translate": [
					{ "time": 0.5, "y": 1.5 },
					{ "time": 1 },
					{ "time": 1.5, "y": 1.5 },
					{ "time": 2 }
				]
			},
			"@@HEAD@@": {
				"rotate": [
					{ "time": 0.5, "angle": -3 },
					{ "time": 1 },
					{ "time": 1.5, "angle": -1 },
					{ "time": 2 }
				]
			},
			"@@TAIL@@": {
				"rotate": [
					{ "time": 0.5, "angle": 8 },
					{ "time": 1 },
					{ "time": 1.5, "angle": -5 },
					{ "time": 2 }
				]
			}
		}
'@

# Walk: piernas alternadas, cuerpo con rebote, cabeza y cola.
$animWalkTpl = @'
		"bones": {
			"bone": {
				"translate": [
					{ "time": 0, "y": 0 },
					{ "time": 0.15, "y": 2.5 },
					{ "time": 0.3, "y": 0 },
					{ "time": 0.45, "y": 2.5 },
					{ "time": 0.6, "y": 0 },
					{ "time": 0.75, "y": 2.5 },
					{ "time": 1, "y": 0 }
				],
				"rotate": [
					{ "time": 0, "angle": -2 },
					{ "time": 0.5, "angle": 2 },
					{ "time": 1, "angle": -2 }
				]
			},
			"@@HEAD@@": {
				"rotate": [
					{ "time": 0, "angle": 2 },
					{ "time": 0.5, "angle": -2 },
					{ "time": 1, "angle": 2 }
				]
			},
			"@@LEGL@@": {
				"rotate": [
					{ "time": 0, "angle": 25 },
					{ "time": 0.5, "angle": -25 },
					{ "time": 1, "angle": 25 }
				]
			},
			"@@LEGR@@": {
				"rotate": [
					{ "time": 0, "angle": -25 },
					{ "time": 0.5, "angle": 25 },
					{ "time": 1, "angle": -25 }
				]
			},
			"@@TAIL@@": {
				"rotate": [
					{ "time": 0, "angle": 12 },
					{ "time": 0.25, "angle": -8 },
					{ "time": 0.5, "angle": 12 },
					{ "time": 0.75, "angle": -8 },
					{ "time": 1, "angle": 12 }
				]
			}
		}
'@

# Jump: estirar al saltar, recoger piernas al caer.
$animJumpTpl = @'
		"bones": {
			"bone": {
				"translate": [
					{ "time": 0, "y": 0 },
					{ "time": 0.15, "y": -5 },
					{ "time": 0.35, "y": 6 },
					{ "time": 0.5, "y": 0 },
					{ "time": 1, "y": 0 }
				],
				"rotate": [
					{ "time": 0, "angle": 0 },
					{ "time": 0.15, "angle": -5 },
					{ "time": 0.35, "angle": 5 },
					{ "time": 0.5, "angle": 0 },
					{ "time": 1, "angle": 0 }
				]
			},
			"@@HEAD@@": {
				"rotate": [
					{ "time": 0, "angle": 0 },
					{ "time": 0.15, "angle": -7 },
					{ "time": 0.35, "angle": 7 },
					{ "time": 0.5, "angle": 0 },
					{ "time": 1, "angle": 0 }
				]
			},
			"@@LEGL@@": {
				"rotate": [
					{ "time": 0, "angle": 0 },
					{ "time": 0.15, "angle": -30 },
					{ "time": 0.35, "angle": 15 },
					{ "time": 0.5, "angle": 0 },
					{ "time": 1, "angle": 0 }
				]
			},
			"@@LEGR@@": {
				"rotate": [
					{ "time": 0, "angle": 0 },
					{ "time": 0.15, "angle": 30 },
					{ "time": 0.35, "angle": -15 },
					{ "time": 0.5, "angle": 0 },
					{ "time": 1, "angle": 0 }
				]
			},
			"@@TAIL@@": {
				"rotate": [
					{ "time": 0, "angle": 0 },
					{ "time": 0.15, "angle": 20 },
					{ "time": 0.35, "angle": -20 },
					{ "time": 0.5, "angle": 0 },
					{ "time": 1, "angle": 0 }
				]
			}
		}
'@

function Fill-Anim([string]$tpl) {
    return $tpl.Replace("@@HEAD@@", $head).Replace("@@LEGL@@", $legL).Replace("@@LEGR@@", $legR).Replace("@@TAIL@@", $tail)
}
$animIdle = Fill-Anim $animIdleTpl
$animWalk = Fill-Anim $animWalkTpl
$animJump = Fill-Anim $animJumpTpl

# ---------- skeleton.json ----------
$json = @"
{
"skeleton": {
	"hash": "auto",
	"spine": "3.8.75",
	"x": $skX,
	"y": $skY,
	"width": $skW,
	"height": $skH,
	"images": "",
	"audio": ""
},
"bones": [
	$($bones -join ",`n	")
],
"slots": [
	$($slots -join ",`n	")
],
"skins": [
	{
		"name": "default",
		"attachments": {
			$($attachments -join ",`n			")
		}
	}
],
"animations": {
	"Idle": {
$animIdle
	},
	"Walk": {
$animWalk
	},
	"Jump": {
$animJump
	}
}
}
"@

[System.IO.File]::WriteAllText((Join-Path $OutDir "skeleton.json"), $json)
Write-Host "Generado: $OutDir ($Name.atlas, $pageName, skeleton.json)"