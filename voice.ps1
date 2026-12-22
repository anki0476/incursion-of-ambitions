# Rebuild the included English announcement with the offline Windows speech engine.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$voice = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
  $voice.SelectVoice('Microsoft Zira Desktop')
  $voice.Rate=1
  $fmt=[System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(16000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
  $destination=Join-Path $PSScriptRoot 'radio'
  [void][System.IO.Directory]::CreateDirectory($destination)
  $lines=[ordered]@{
    alert='Incursion warning.'
    orbit='Two realities are merging.'
    failure='Containment failed.'
    closing='Rift closing.'
    final='Ten seconds to incursion.'
  }
  foreach($item in $lines.GetEnumerator()){
    $path=Join-Path $destination ($item.Key+'.wav')
    $voice.SetOutputToWaveFile($path,$fmt)
    $voice.Speak($item.Value)
    $voice.SetOutputToNull()
    Write-Output ($item.Key+' '+[math]::Round((Get-Item -LiteralPath $path).Length/32000,2))
  }
} finally { $voice.Dispose() }
