#!/usr/bin/env python3
"""Subset Noto CJK SC activity-only supplemental glyphs. Run with Python fontTools + Brotli and
NotoSansCJK-{Regular,Bold}.ttc, NotoSerifCJK-{Regular,Bold}.ttc.
The page uses a small, complete UI subset; common characters are lazy-loaded
from a disjoint secondary subset when a new label or a display name needs them.
No reader font or other page font files are modified.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
import argparse, re
parser=argparse.ArgumentParser()
parser.add_argument('--font-dir',default='/usr/share/fonts/opentype/noto')
args=parser.parse_args()
root=Path(__file__).resolve().parents[2]; out=root/'public/fonts/home';out.mkdir(parents=True,exist_ok=True)
# Activity detail and shared TopBar. Subset only the codepoints absent from the core.
paths=[root/'src/pages/event/s1.astro',root/'src/components/TopBar.astro']
raw='\n'.join(p.read_text(errors='ignore') for p in paths)
text=re.sub(r'<!--.*?-->|/\*.*?\*/|^\s*//[^\n]*','',raw,flags=re.S|re.M)
ui={ord(c) for c in text if 0x20<=ord(c)<=0x7e or 0xa0<=ord(c)<=0x100 or 0x2000<=ord(c)<=0x206f or 0x2e80<=ord(c)<=0xffff or 0x20000<=ord(c)<=0x3134f}
def ranges(cps):
 a=sorted(cps);g=[]
 if not a:return ''
 st=pr=a[0]
 for cp in a[1:]:
  if cp==pr+1:pr=cp;continue
  g.append(f'U+{st:X}' if st==pr else f'U+{st:X}-{pr:X}');st=pr=cp
 g.append(f'U+{st:X}' if st==pr else f'U+{st:X}-{pr:X}')
 return ','.join(g)
css=['/* Activity-only fallback-free additive subsets; Noto CJK SC, OFL 1.1. */']
for typ in ['Sans','Serif']:
 for weight,style in [(400,'Regular'),(700,'Bold')]:
  core=TTFont(out/f'home-{typ.lower()}-sc-{weight}-ui-v1.woff2').getBestCmap()
  for chunk,cps in [('activity',ui-set(core))]:
   p=Path(args.font_dir)/f'Noto{typ}CJK-{style}.ttc'; font=TTFont(p,fontNumber=2)
   assert font['name'].getDebugName(1)==f'Noto {typ} CJK SC',str(p)
   provided=set(font.getBestCmap()); actual=cps&provided
   opts=subset.Options();opts.flavor='woff2';opts.name_IDs=['*'];opts.name_legacy=True;opts.name_languages=['*'];opts.layout_features=['locl','vert','vrt2','kern','liga','palt','vpal','ccmp','mark','mkmk']
   sub=subset.Subsetter(options=opts);sub.populate(unicodes=actual);sub.subset(font)
   family=f'Inukasa Home {typ} SC';ps=f'InukasaHome{typ}SC-{style}-{chunk}'
   for rec in font['name'].names:
    val={1:family,2:style,3:ps,4:f'{family} {style} {chunk}',6:ps,16:family,17:style,21:family,22:style}.get(rec.nameID)
    if val:
     rec.string=val.encode(rec.getEncoding(),errors='replace')
   if 'CFF ' in font:
    cff=font['CFF '].cff;cff.fontNames[0]=ps
    top=cff.topDictIndex[0];top.FamilyName=family;top.FullName=f'{family} {style} {chunk}'
   font.flavor='woff2';filename=f'home-{typ.lower()}-sc-{weight}-{chunk}-v1.woff2';dest=out/filename
   font.save(dest)
   loaded=TTFont(dest);covered=set(loaded.getBestCmap());assert actual<=covered
   css.append(f"@font-face{{font-family:'{family}';font-style:normal;font-weight:{weight};font-display:swap;src:url('/fonts/home/{filename}') format('woff2');unicode-range:{ranges(covered)};}}")
   print(filename, len(covered), dest.stat().st_size)
   if chunk=='activity':
    # Warn only if literal CJK ideographs in current home sources are absent.
    cjk={ord(c) for c in text if 0x3400<=ord(c)<=0x9fff}
    assert cjk<=covered|set(core), ''.join(chr(c) for c in sorted(cjk-covered-set(core)))
(root/'src/styles/activity-font-faces.css').write_text('\n'.join(css)+'\n')
