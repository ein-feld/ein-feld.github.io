@echo off
chcp 65001 >nul
title Ein Feld - Handytest
cd /d "%~dp0"
node handy.mjs
pause
