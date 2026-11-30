# usage: python3 install.py <dir with generated images named <basename>.png|jpg|webp>
# resizes/center-crops to manifest size and writes into game assets (faces: jpg q85; art: png). Scene art keeps same name; app references art/<name>.svg so edit refs after (see README).
import json,sys,os
from PIL import Image
src=sys.argv[1];G='/home/sandbox/game/android/assets/';n=0
for p in json.load(open('/downloads/artpipe/manifest.json')):
    b=os.path.splitext(os.path.basename(p['file']))[0]
    for e in('png','jpg','jpeg','webp'):
        f=os.path.join(src,b+'.'+e)
        if os.path.exists(f):
            im=Image.open(f).convert('RGB');w,h=p['size'];r=max(w/im.width,h/im.height)
            im=im.resize((int(im.width*r)+1,int(im.height*r)+1));l=(im.width-w)//2;t=(im.height-h)//2
            im=im.crop((l,t,l+w,t+h));o=G+p['file'][7:]
            im.save(o,quality=85) if o.endswith('jpg') else im.save(o);n+=1;break
print('installed',n)
