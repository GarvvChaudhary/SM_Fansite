@echo off
rem Opens the site through a small local server so YouTube will play full songs.
cd /d "%~dp0"
start "" http://localhost:5191
python -m http.server 5191
