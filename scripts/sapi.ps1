# Local fallback voice (Windows only): System.Speech (SAPI) -> WAV.  Drafts only: it sounds robotic.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File sapi.ps1 -Text "Hello there" -OutFile out.wav [-Voice "Microsoft Zira Desktop"] [-Rate 0] [-List]
# NOTE: SAPI's SpeakProgress word events were measured on this PC to run ~0.66 s ahead of the real audio, so they are NOT used.
#       voice.mjs estimates word timings from the measured speech length instead.
param([string]$Text = '', [string]$OutFile = '', [string]$Voice = '', [int]$Rate = 0, [switch]$List)
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
if ($List) { $s.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name + '|' + $_.VoiceInfo.Culture + '|' + $_.VoiceInfo.Gender }; exit 0 }
if (-not $Text -or -not $OutFile) { [Console]::Error.WriteLine('need -Text and -OutFile'); exit 2 }
if ($Voice) { $s.SelectVoice($Voice) }
$s.Rate = $Rate
$s.SetOutputToWaveFile($OutFile)
$s.Speak($Text)
$s.SetOutputToNull(); $s.Dispose()
