param(
  [string]$ImagesDir = "5fzmlxy5_files\OEBPS\images",
  [string]$ManifestPath = "local-book-data\raster-assets.json",
  [string]$OutJson = "local-book-data\raster-ocr-raw.json",
  [int]$MaxFiles = 0
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Media, ContentType = WindowsRuntime] | Out-Null
[Windows.Globalization.Language, Windows.Globalization, ContentType = WindowsRuntime] | Out-Null

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and
  $_.GetParameters().Count -eq 1 -and
  $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await-WinRt($WinRtTask, $ResultType) {
  $netTask = $asTaskGeneric.MakeGenericMethod($ResultType).Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  return $netTask.Result
}

$engineDe = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new("de-DE"))
if (-not $engineDe) {
  throw "de-DE Windows OCR language pack not available."
}

$manifest = Get-Content -Raw -Encoding UTF8 $ManifestPath | ConvertFrom-Json
$seen = @{}
$results = @()
$count = 0

foreach ($asset in $manifest.assets) {
  $fileName = $asset.fileName
  if ($seen.ContainsKey($fileName)) { continue }
  $seen[$fileName] = $true

  if ($MaxFiles -gt 0 -and $count -ge $MaxFiles) { break }

  $fullPath = (Resolve-Path (Join-Path $ImagesDir $fileName)).Path
  $storageFile = Await-WinRt ([Windows.Storage.StorageFile]::GetFileFromPathAsync($fullPath)) ([Windows.Storage.StorageFile])
  $stream = Await-WinRt ($storageFile.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = Await-WinRt ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap = Await-WinRt ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $ocrRes = Await-WinRt ($engineDe.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])

  $lines = @()
  foreach ($line in $ocrRes.Lines) {
    $t = $line.Text.Trim()
    if ($t.Length -gt 0) { $lines += $t }
  }

  $results += [PSCustomObject]@{
    fileName = $fileName
    text = ($lines -join "`n")
    lines = $lines
  }

  $stream.Dispose()
  $bitmap.Dispose()
  $count++
}

$payload = [PSCustomObject]@{
  engine = "Windows.Media.Ocr (de-DE)"
  count = $results.Count
  items = $results
}

$payload | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 $OutJson
Write-Output "OCR processed $count unique raster images -> $OutJson"
