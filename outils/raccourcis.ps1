# Crée l'icône « Kwizz en piste » dans le dossier du jeu et sur le Bureau.
# À relancer (clic droit, « Exécuter avec PowerShell ») si le dossier du jeu change de place. Aucun droit d’administrateur n’est nécessaire.
$jeu = Split-Path -Parent $PSScriptRoot
$python = (Get-Command pythonw.exe -ErrorAction SilentlyContinue | Where-Object { $_.Source -notlike '*WindowsApps*' } | Select-Object -First 1).Source
if (-not $python) { Write-Host "Python est introuvable sur cet ordinateur : installe-le depuis python.org, puis relance ce fichier."; exit 1 }
$shell = New-Object -ComObject WScript.Shell
foreach ($lieu in $jeu, [Environment]::GetFolderPath('Desktop')) {
  $r = $shell.CreateShortcut((Join-Path $lieu 'Kwizz en piste.lnk'))
  $r.TargetPath = $python
  $r.Arguments = '"' + (Join-Path $PSScriptRoot 'serveur.py') + '" 8643 ouvrir index.html discret'
  $r.WorkingDirectory = $jeu
  $r.IconLocation = (Join-Path $PSScriptRoot 'icone.ico') + ',0'
  $r.Description = 'Le quiz de classe : grand ecran et GSM'
  $r.Save()
  Write-Host "Icone creee : $($r.FullName)"
}
