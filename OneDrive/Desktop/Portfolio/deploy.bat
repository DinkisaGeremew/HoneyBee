@echo off
echo Copying files...
copy /Y portfolio\index.html portfolio-deploy\index.html
copy /Y portfolio\script.js portfolio-deploy\script.js
copy /Y portfolio\style.css portfolio-deploy\style.css
copy /Y portfolio\backend\server.js portfolio-deploy\server.js
copy /Y portfolio\backend\package.json portfolio-deploy\package.json
echo Pushing to GitHub...
cd portfolio-deploy
git add .
git commit -m "update portfolio"
git push
cd ..
echo Done! Render will auto-deploy in 2 minutes.
pause
