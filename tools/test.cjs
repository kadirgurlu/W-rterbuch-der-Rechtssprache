const vm=require('node:vm'),fs=require('node:fs')
vm.runInNewContext(['terms.js','search.js','tools/check.js'].map(path=>fs.readFileSync(path,'utf8')).join('\n;'),{require,console})
