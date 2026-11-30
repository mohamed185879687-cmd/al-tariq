import os
OUT='/home/sandbox/game/android/assets/avatars'
def av(name, skin, hair, cloth, bg1, bg2, headscarf=None, beard=None, glasses=False, cap=None, female=False, old=False, moustache=False):
    s=[]
    s.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">')
    s.append(f'<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></linearGradient></defs>')
    s.append('<rect width="200" height="200" fill="url(#g)"/>')
    # shoulders
    s.append(f'<path d="M20 200 C24 158 58 140 100 140 C142 140 176 158 180 200 Z" fill="{cloth}"/>')
    # neck
    s.append(f'<rect x="86" y="118" width="28" height="30" rx="12" fill="{skin}"/>')
    # head
    s.append(f'<ellipse cx="100" cy="88" rx="42" ry="47" fill="{skin}"/>')
    # ears
    s.append(f'<ellipse cx="58" cy="90" rx="7" ry="11" fill="{skin}"/><ellipse cx="142" cy="90" rx="7" ry="11" fill="{skin}"/>')
    if headscarf:
        s.append(f'<path d="M52 96 C48 44 76 30 100 30 C124 30 152 44 148 96 C148 70 132 58 100 58 C68 58 52 70 52 96 Z" fill="{headscarf}"/>')
        s.append(f'<path d="M52 96 C50 120 56 134 66 142 C58 120 58 104 58 96 Z" fill="{headscarf}"/>')
        s.append(f'<path d="M148 96 C150 120 144 134 134 142 C142 120 142 104 142 96 Z" fill="{headscarf}"/>')
    else:
        s.append(f'<path d="M56 80 C58 44 78 32 100 32 C122 32 142 44 144 80 C138 62 124 54 100 54 C76 54 62 62 56 80 Z" fill="{hair}"/>')
    if cap:
        s.append(f'<path d="M54 66 C58 34 78 24 100 24 C122 24 142 34 146 66 Z" fill="{cap}"/>')
        s.append(f'<rect x="46" y="62" width="108" height="10" rx="5" fill="{cap}" opacity="0.85"/>')
    # brows
    s.append(f'<rect x="72" y="82" width="20" height="4" rx="2" fill="#2b2018" opacity="0.85"/><rect x="108" y="82" width="20" height="4" rx="2" fill="#2b2018" opacity="0.85"/>')
    # eyes
    s.append(f'<ellipse cx="82" cy="94" rx="6.5" ry="5" fill="#20160f"/><ellipse cx="118" cy="94" rx="6.5" ry="5" fill="#20160f"/>')
    s.append(f'<circle cx="84" cy="92" r="1.8" fill="#fff" opacity="0.8"/><circle cx="120" cy="92" r="1.8" fill="#fff" opacity="0.8"/>')
    # nose
    s.append(f'<path d="M100 96 L96 112 C96 115 104 115 104 112 Z" fill="#000" opacity="0.10"/>')
    if glasses:
        s.append(f'<g fill="none" stroke="#2b2018" stroke-width="3" opacity="0.85"><rect x="66" y="84" width="30" height="22" rx="8"/><rect x="104" y="84" width="30" height="22" rx="8"/><path d="M96 95 L104 95"/></g>')
    # mouth
    if old:
        s.append(f'<path d="M88 122 Q100 130 112 122" stroke="#7a4a3a" stroke-width="3" fill="none" stroke-linecap="round"/>')
    else:
        s.append(f'<path d="M88 121 Q100 130 112 121" stroke="#8c4a3c" stroke-width="3.4" fill="none" stroke-linecap="round"/>')
    if moustache:
        s.append(f'<path d="M84 114 Q100 108 116 114 Q100 118 84 114 Z" fill="{hair}"/>')
    if beard:
        s.append(f'<path d="M60 100 C62 140 78 156 100 156 C122 156 138 140 140 100 C140 132 122 142 100 142 C78 142 60 132 60 100 Z" fill="{beard}" opacity="0.92"/>')
    if old:
        s.append(f'<path d="M62 108 q6 4 12 0 M126 108 q6 4 12 0" stroke="#00000022" stroke-width="2" fill="none"/>')
    s.append('</svg>')
    open(os.path.join(OUT, name+'.svg'),'w').write(''.join(s))

av('ta7a',   '#C98A5B', '#2b1d16', '#2F5D62', '#1F4B4F', '#0E2B2E')
av('am',     '#D9A176', '#3a2a20', '#7A4E3B', '#3A2C3C', '#1B1418', headscarf='#C8A24A')
av('sayed',  '#C08052', '#1e1410', '#8C3B2E', '#254B57', '#0F2A31')
av('ragab',  '#C9976C', '#E8E2D6', '#3E4C4A', '#2A3B39', '#141F1E', cap='#EDE6D6', moustache=True, old=True)
av('nour',   '#E0B08A', '#2a1a14', '#4E6B5A', '#4A3A48', '#241B24', headscarf='#E7D9BE')
av('fat7i',  '#C58A5E', '#241812', '#37414F', '#2B3644', '#141A22', glasses=True, moustache=True)
av('khaled', '#CE9163', '#1c1310', '#6B3A55', '#3A2430', '#1B1016', beard='#1c1310')
print('ok', os.listdir(OUT))
