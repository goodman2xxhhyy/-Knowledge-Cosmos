const fs = require('node:fs')
const read = file => fs.readFileSync(file, 'utf8')
const lib = '/*' + read('vendor/three-LICENSE.txt') + '*/' + read('vendor/three.min.js')
const app = ['maps', 'data', 'main', 'scene', 'lesson', 'end']
  .map(name => read('src/' + name + '.js')).join('\n')
const page = read('src/template.html')
  .replace('/*LIB*/', () => lib)
  .replace('/*APP*/', () => app)
fs.writeFileSync('index.html', page)
