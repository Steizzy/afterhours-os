param([string]$Folder = 'docs/progress/2026-11-29-public-edition')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$diagramFolder = Join-Path (Get-Location) $Folder
$diagrams = Get-Content -LiteralPath (Join-Path $diagramFolder 'diagram-render.json') -Raw | ConvertFrom-Json
foreach ($diagram in $diagrams) {
  $bitmap = [System.Drawing.Bitmap]::new([int]$diagram.width, [int]$diagram.height)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = 'AntiAlias'
  $graphics.TextRenderingHint = 'AntiAliasGridFit'
  $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml($diagram.background))
  foreach ($shape in $diagram.shapes) {
    $color = [System.Drawing.ColorTranslator]::FromHtml($shape.color)
    if ($shape.kind -eq 'line') {
      $pen = [System.Drawing.Pen]::new($color, [single]$shape.width)
      if ($shape.dash) { $pen.DashStyle = 'Dash' }
      $points = [System.Drawing.PointF[]]@($shape.points | ForEach-Object { [System.Drawing.PointF]::new([single]$_[0], [single]$_[1]) })
      $graphics.DrawLines($pen, $points); $pen.Dispose()
    } elseif ($shape.kind -eq 'fill') {
      $brush = [System.Drawing.SolidBrush]::new($color)
      $graphics.FillRectangle($brush, [single]$shape.x, [single]$shape.y, [single]$shape.w, [single]$shape.h); $brush.Dispose()
    } else {
      $font = [System.Drawing.Font]::new('Segoe Print', [single]$shape.size, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
      $brush = [System.Drawing.SolidBrush]::new($color)
      $format = [System.Drawing.StringFormat]::new()
      if ($shape.center) { $format.Alignment = 'Center' }
      $graphics.DrawString($shape.value, $font, $brush, [System.Drawing.PointF]::new([single]$shape.x, [single]($shape.y - $shape.size * 1.18)), $format)
      $format.Dispose(); $brush.Dispose(); $font.Dispose()
    }
  }
  $bitmap.Save((Join-Path $diagramFolder ($diagram.name + '.png')), [System.Drawing.Imaging.ImageFormat]::Png)
  $graphics.Dispose(); $bitmap.Dispose()
}
Write-Output ('Rendered {0} diagram PNG files.' -f @($diagrams).Count)
