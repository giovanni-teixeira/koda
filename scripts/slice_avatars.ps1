Add-Type -AssemblyName System.Drawing

$sourceDir = 'C:\Users\giova\Downloads\Temp\koda-avatares'
$outDir = 'C:\Users\giova\Documents\Fatec\coditech\assets\images\avatars'

if (-not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}

$colorPatterns = @(
    @{ pattern = '*Verde*.png'; color = 'green' },
    @{ pattern = '*Azul*.png';  color = 'blue' },
    @{ pattern = '*Coral*.png'; color = 'coral' },
    @{ pattern = '*Lil*.png';   color = 'purple' }
)

$colXs = @(56, 320, 584, 848)
$rowYs = @(178, 480, 782, 1084)

$backgrounds = @('mint', 'sky', 'peach', 'lilac')
$accessories = @('none', 'glasses', 'headphones', 'graduation')

function CropRounded($srcBmp, $rect, $radius) {
    $tile = New-Object System.Drawing.Bitmap($rect.Width, $rect.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($tile)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $diameter = $radius * 2
    $bounds = New-Object System.Drawing.Rectangle(0, 0, $rect.Width, $rect.Height)

    $path.AddArc($bounds.X, $bounds.Y, $diameter, $diameter, 180, 90)
    $path.AddArc($bounds.Right - $diameter, $bounds.Y, $diameter, $diameter, 270, 90)
    $path.AddArc($bounds.Right - $diameter, $bounds.Bottom - $diameter, $diameter, $diameter, 0, 90)
    $path.AddArc($bounds.X, $bounds.Bottom - $diameter, $diameter, $diameter, 90, 90)
    $path.CloseFigure()

    $g.SetClip($path)
    $g.DrawImage($srcBmp, (New-Object System.Drawing.Rectangle(0, 0, $rect.Width, $rect.Height)), $rect, [System.Drawing.GraphicsUnit]::Pixel)

    $g.Dispose()
    $path.Dispose()
    return $tile
}

$count = 0
foreach ($item in $colorPatterns) {
    $file = Get-ChildItem -Path $sourceDir -Filter $item.pattern | Select-Object -First 1
    if (-not $file) {
        Write-Error "Could not find file matching $($item.pattern) in $sourceDir"
        continue
    }

    Write-Output "Processing $($file.Name) as $($item.color)..."
    $bmp = New-Object System.Drawing.Bitmap($file.FullName)

    for ($r = 0; $r -lt 4; $r++) {
        $bg = $backgrounds[$r]
        $y = $rowYs[$r]

        for ($c = 0; $c -lt 4; $c++) {
            $acc = $accessories[$c]
            $x = $colXs[$c]

            $rect = New-Object System.Drawing.Rectangle($x, $y, 240, 240)
            $tile = CropRounded $bmp $rect 20

            $fileName = "koda_$($item.color)_$($bg)_$($acc).png"
            $destPath = Join-Path $outDir $fileName
            $tile.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
            $tile.Dispose()
            $count++
        }
    }

    $bmp.Dispose()
}

Write-Output "Successfully generated $count avatar images in $outDir!"
