const fs=require('fs'),esbuild=require('esbuild')
const js=esbuild.buildSync({entryPoints:['plano.js'],bundle:true,minify:true,write:false,target:'es2020'}).outputFiles[0].text
const font=(f,w)=>'data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-normal.woff2','base64')
const s=fs.readFileSync('plano.html','utf8').replace('FONT1',font('lilita-one',400)).replace('FONT2',font('nunito',800)).replace('/*PLANO*/',()=>js).replace('%%FULL%%',()=>('data:image/jpeg;base64,'+fs.readFileSync('vueloCompleto.jpg','base64')))
fs.mkdirSync('out',{recursive:true})
fs.writeFileSync('out/Plano de calles y parcelas.html',s)
