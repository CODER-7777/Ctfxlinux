const fs = require('fs');
const path = require('path');

const moveSafe = (src, dest) => {
  if (fs.existsSync(src)) {
    fs.renameSync(src, dest);
  }
};

const copySafe = (src, dest) => {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
};

const dirs = ['frontend', 'backend'];
dirs.forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d);
});

moveSafe('src', 'frontend/src');
moveSafe('dist', 'frontend/dist');
moveSafe('index.html', 'frontend/index.html');
moveSafe('vite.config.ts', 'frontend/vite.config.ts');
moveSafe('tsconfig.json', 'frontend/tsconfig.json');
moveSafe('firebase-applet-config.json', 'frontend/firebase-applet-config.json');

moveSafe('server.ts', 'backend/index.ts');
moveSafe('.env', 'backend/.env');
moveSafe('.env.example', 'backend/.env.example');

copySafe('package.json', 'frontend/package.json');
moveSafe('package.json', 'backend/package.json');

copySafe('package-lock.json', 'frontend/package-lock.json');
moveSafe('package-lock.json', 'backend/package-lock.json');

console.log("Refactoring complete! Files moved to frontend/ and backend/");
