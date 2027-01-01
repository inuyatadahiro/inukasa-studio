"""Render the actual shared psychic rank GLSL to portable transparent assets.
Requires Mesa EGL/OpenGL ES 3, Pillow and numpy. No replacement eye/limb artwork.
Run from the repository root: python3 scripts/build/render-psychic-rank-fallback.py
"""
import ctypes as C, json, re, os
from pathlib import Path
import numpy as np
from PIL import Image

os.environ.setdefault("EGL_PLATFORM","surfaceless")
os.environ.setdefault("MESA_SHADER_CACHE_DIR","/tmp/mesa-psychic-cache")
E=C.CDLL("libEGL.so.1"); G=C.CDLL("libGLESv2.so.2")
I=C.c_int; U=C.c_uint; P=C.c_void_p; F=C.c_float; B=C.c_ubyte
def bind(lib,name,ret,*args):
 f=getattr(lib,name);f.restype=ret;f.argtypes=list(args);return f
def e(n,ret,*a):return bind(E,'egl'+n,ret,*a)
def g(n,ret,*a):return bind(G,'gl'+n,ret,*a)
display=e('GetPlatformDisplay',P,U,P,C.POINTER(I))(0x31DD,None,None)
major=I();minor=I()
assert e('Initialize',U,P,C.POINTER(I),C.POINTER(I))(display,C.byref(major),C.byref(minor)), "EGL init failed"
assert e('BindAPI',U,U)(0x30A0)
config=P();num=I()
attrs=(I*15)(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3038,0x3038,0x3038)
assert e('ChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I))(display,attrs,C.byref(config),1,C.byref(num)) and num.value
# Render at DPR 2: frame 96 × 32 plus standard shader canvas bleed (64 each side).
W,H=448,320
surf=e('CreatePbufferSurface',P,P,P,C.POINTER(I))(display,config,(I*5)(0x3057,W,0x3056,H,0x3038))
ctx=e('CreateContext',P,P,P,P,C.POINTER(I))(display,config,None,(I*3)(0x3098,3,0x3038))
assert surf and ctx and e('MakeCurrent',U,P,P,P,P)(display,surf,surf,ctx), "EGL context unavailable"
src=Path('src/data/codex-character-shaders.ts').read_text()
def source(name):
 return json.loads(re.search(r'export const '+name+r' = ("(?:\\.|[^"\\])*")',src).group(1)).encode()
def shader(kind,code):
 sh=g('CreateShader',U,U)(kind)
 buf=C.c_char_p(code)
 g('ShaderSource',None,U,I,C.POINTER(C.c_char_p),C.POINTER(I))(sh,1,C.byref(buf),None)
 g('CompileShader',None,U)(sh)
 status=I();g('GetShaderiv',None,U,U,C.POINTER(I))(sh,0x8B81,C.byref(status))
 if not status.value:
  log=C.create_string_buffer(10000);g('GetShaderInfoLog',None,U,I,C.POINTER(I),P)(sh,10000,None,log)
  raise RuntimeError(log.value.decode())
 return sh
program=g('CreateProgram',U)()
for kind,name in [(0x8B31,'vertexSource'),(0x8B30,'fragmentSource')]:
 g('AttachShader',None,U,U)(program,shader(kind,source(name)))
g('LinkProgram',None,U)(program);ok=I();g('GetProgramiv',None,U,U,C.POINTER(I))(program,0x8B82,C.byref(ok));assert ok.value
g('UseProgram',None,U)(program)
vbo=U();g('GenBuffers',None,I,C.POINTER(U))(1,C.byref(vbo));g('BindBuffer',None,U,U)(0x8892,vbo.value)
verts=(F*8)(-1,-1,1,-1,-1,1,1,1)
g('BufferData',None,U,C.c_ssize_t,P,U)(0x8892,C.sizeof(verts),C.cast(verts,P),0x88E4)
loc=g('GetAttribLocation',I,U,C.c_char_p)(program,b'a_pos')
g('EnableVertexAttribArray',None,U)(loc);g('VertexAttribPointer',None,U,I,U,B,I,P)(loc,2,0x1406,0,0,None)
uniform=lambda n:g('GetUniformLocation',I,U,C.c_char_p)(program,n.encode())
u1=g('Uniform1f',None,I,F);u2=g('Uniform2f',None,I,F,F)
u2(uniform('u_res'),W,H);u2(uniform('u_light'),.2,.18)
u1(uniform('u_dark'),0);u1(uniform('u_mode'),11.25);u1(uniform('u_dpr'),2);u1(uniform('u_form'),0)
g('Viewport',None,I,I,I,I)(0,0,W,H)
draw=g('DrawArrays',None,U,I,I);read=g('ReadPixels',None,I,I,I,I,U,U,P)
pos=uniform('u_time')
frames=[]; count=40
for i in range(count):
 u1(pos,i/10);draw(0x0005,0,4)
 raw=np.empty((H,W,4),dtype=np.uint8)
 read(0,0,W,H,0x1908,0x1401,raw.ctypes.data_as(P))
 # Crop the redundant outer canvas area, retaining the actual shader's full 31px rank bleed.
 px=raw[::-1][66:H-66,66:W-66].copy()
 # Shader returns premultiplied RGBA; transparent PNG/WebP use straight alpha.
 alpha=px[:,:,3:4].astype(np.float32)
 px[:,:,:3]=np.clip(px[:,:,:3].astype(np.float32)*255/np.maximum(alpha,1),0,255).astype(np.uint8)
 px[alpha[:,:,0]==0,:3]=0
 frames.append(Image.fromarray(px,'RGBA'))
 if i%10==0: print('frame',i,'alpha',int(alpha.max()),flush=True)
assert any(np.asarray(x)[:,:,3].max()>150 for x in frames)
target=Path('public/codex/rank-fx');target.mkdir(parents=True,exist_ok=True)
# Choose a real frame with prominent eye and limb pixels. Keep full animation for CSS fallback.
best=max(range(len(frames)),key=lambda i:np.count_nonzero((np.asarray(frames[i])[:,:,3]>150)&(np.asarray(frames[i])[:,:,1]>120)))
frames[best].save(target/'psychic-rank-static.png')
# Alternate forward/backward for a seamless fallback without an abrupt wrap.
sequence=frames+frames[-2:0:-1]
sequence[0].save(target/'psychic-rank.webp',save_all=True,append_images=sequence[1:],duration=100,loop=0,lossless=False,quality=80,method=4)
print('saved',len(sequence),'frames; poster',best,'size',frames[0].size)
