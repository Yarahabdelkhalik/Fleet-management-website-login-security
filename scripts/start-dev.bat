@echo off
cd /d "%~dp0.."
title AWA Fleet Guards - dev server
if not exist node_modules call npm install
call npm run dev
pause
