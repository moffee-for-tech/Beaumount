const fs = require('node:fs');
const path = require('node:path');

for (const file of fs.readdirSync('.', {recursive:true})) {
  if (!/^(?:[\w-]+[\\/])?[\w.-]+\.html$|^(?:js|css|fonts)[\\/][\w.-]+$/.test(file)) continue;
  if (file.startsWith('public/') || file.startsWith('public\\')) continue;
  const output = path.join('public',file);
  fs.mkdirSync(path.dirname(output),{recursive:true});
  if (file === path.join('js','main.js')) {
    const script = fs.readFileSync(file,'utf8').replace('const emailOnly = false;', 'const emailOnly = true;');
    fs.writeFileSync(output,script);
  } else fs.copyFileSync(file,output);
}
