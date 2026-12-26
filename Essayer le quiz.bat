@echo off
rem Ouvre la repetition generale dans le navigateur. Fermer cette fenetre arrete le quiz.
cd /d "%~dp0"
python outils\serveur.py 8643 ouvrir labo.html
pause
