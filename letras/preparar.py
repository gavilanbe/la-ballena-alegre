# Letra de los carteles, del texto y de Anahí: recorta a latín y deja las
# cifras de caja alta por defecto (el lienzo 2D no permite pedirlas aparte).
# python3 letras/preparar.py   ·   necesita fonttools y brotli
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
raiz=Path(__file__).resolve().parent.parent
fuentes=[('rotulo','alegreya-sans',(800,900)),('letra','cabin',(500,700)),('mano','playwrite-es',(400,))]
unicodes=[*range(0x20,0x7f),*range(0xa0,0x100),0x131,0x13f,0x140,0x152,0x153,0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2022,0x2026,0x20ac,0x2190,0x2191,0x2192,0x2193,0x2212]
for salida,origen,pesos in fuentes:
    base=raiz/'node_modules/@fontsource'/origen
    for peso in pesos:
        f=TTFont(base/'files'/f'{origen}-latin-{peso}-normal.woff2')
        if 'GSUB' in f:
            tabla=f['GSUB'].table;cambio={}
            for r in tabla.FeatureList.FeatureRecord:
                if r.FeatureTag!='lnum':continue
                for i in r.Feature.LookupListIndex:
                    for s in tabla.LookupList.Lookup[i].SubTable:
                        s=getattr(s,'ExtSubTable',s);cambio.update(getattr(s,'mapping',{}))
            for c in f['cmap'].tables:
                for k,v in list(c.cmap.items()):
                    if v in cambio:c.cmap[k]=cambio[v]
        o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga','calt','mark','mkmk','ccmp','locl','cswh','init','medi','fina'];o.name_IDs=[1,2,13,14];o.hinting=False;o.desubroutinize=True
        s=subset.Subsetter(o);s.populate(unicodes=unicodes);s.subset(f)
        for n in f['name'].names:
            if n.nameID in (1,16):n.string=f'Ballena {salida.capitalize()}'
        f.flavor='woff2';destino=raiz/'letras'/f'{salida}-{peso}.woff2';f.save(destino);print(destino.name,destino.stat().st_size)
    (raiz/'letras'/f'OFL-{salida}.txt').write_text((base/'LICENSE').read_text())
