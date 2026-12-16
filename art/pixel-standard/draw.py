"""Original indexed-style pixel drawing for the Valdara Web DEV prototype."""
from pathlib import Path

from PIL import Image, ImageDraw

SIZE = (48, 56)
INK = "#26232d"
SKIN = ("#815044", "#c17d59", "#f0bb87")
BOOT = ("#352932", "#65443c", "#986952")
STEEL = ("#404354", "#747e8b", "#c2cbbe")
GOLD = ("#735042", "#b78348", "#ebc36f")
CLOTH = {
    "cael": ("#263548", "#3d5971", "#728d98"),
    "elara": ("#30392d", "#4d6041", "#87935a"),
    "maela": ("#293831", "#486451", "#829477"),
    "ordan": ("#473431", "#765341", "#aa7954"),
    "nilo": ("#4b2f37", "#8a4945", "#c37055"),
}
HAIR = {
    "cael": ("#392c32", "#69463e", "#a26d53"),
    "elara": ("#542d32", "#a94d31", "#e87c3d"),
    "maela": ("#473638", "#79604c", "#ad8b65"),
    "ordan": ("#777778", "#b6b7ac", "#eae3ca"),
    "nilo": ("#61433a", "#ac8250", "#e2b96b"),
}
# Contact, recoil, passing, opposite contact, recoil, passing.
FEET = ((-4, 4, 0, 0), (-2, 3, 0, -2), (1, -1, 0, -4),
        (4, -4, 0, 0), (3, -2, -2, 0), (-1, 1, -4, 0))


EXTRA = {
    # head, hips, shoulder radius, cloth, hair, fringe
    'eiren': (5,36,8,('#203b3c','#356565','#76a587'),('#66412c','#b68755','#f9d59c'),[(-7,8),(-8,3),(-4,0),(3,-1),(8,3),(6,9),(3,4),(-3,7)]),
    'soren': (6,37,11,('#343047','#5e5175','#9884a5'),('#282433','#554b60','#978795'),[(-7,7),(-7,2),(-3,0),(-2,-3),(2,-3),(4,1),(7,3),(7,7),(2,4),(-2,4)]),
    'kaira': (6,37,12,('#542c2d','#994438','#d78252'),('#492931','#833642','#d66a51'),[(-8,6),(-5,1),(-4,-3),(-1,-2),(3,-4),(5,0),(8,4),(7,8),(3,5),(-4,6)]),
    'vesper': (14,40,8,('#1b3036','#315360','#689494'),('#272338','#473754','#94638a'),[(-8,7),(-7,2),(-3,-2),(3,0),(6,4),(8,10),(4,7),(3,4),(-5,10)]),
    'nimra': (15,40,7,('#433054','#734984','#b07fb4'),('#514365','#ada2c0','#f1e3db'),[(-8,8),(-9,4),(-5,0),(0,-3),(5,0),(8,5),(6,10),(3,4),(1,7),(-4,5)])
}
for key,(_,_,_,cloth,hair,_) in EXTRA.items():
    CLOTH[key],HAIR[key]=cloth,hair


def draw_actor(name, row, frame, action=None):
    skin=('#354434','#789057','#bec986') if name in ('soren','kaira') else SKIN
    im = Image.new("RGBA", SIZE)
    d = ImageDraw.Draw(im)
    side = (-1 if row == 1 else 1) if row in (1, 2) else 0
    back = row == 3
    a, b, lift_a, lift_b = FEET[frame - 2] if frame >= 2 else (0, 0, 0, 0)
    rise = (0, 1, -1, 0, 1, -1)[frame - 2] if frame >= 2 else -frame
    if name in EXTRA:
        head,hip,width=EXTRA[name][:3]
        head+=rise
        hip+=rise
    else:
        head = {"cael": 6, "elara": 8, "maela": 10, "ordan": 9, "nilo": 11}[name] + rise
        hip = {"cael": 37, "elara": 36, "maela": 39, "ordan": 39, "nilo": 38}[name] + rise
        width = {"cael": 10, "elara": 8, "maela": 9, "ordan": 11, "nilo": 7}[name]
    u=(0,1,3,5,6,4,2,0)[frame] if action else 0
    if action=='defeat':
        u=(0,1,2,3,4,5,6,6)[frame]
        hip+=u
        head+=2*u
    if action in ('guard','hurt'):
        head+=u//2
        hip+=u//2
    top = head + 15
    if side:
        width -= 3
    cloth, hair = CLOTH[name], HAIR[name]
    x = 24 + (-u//2 if action=="hurt" else u//3)

    def poly(points, color, outline=None):
        d.polygon(points, fill=color, outline=outline)

    def rect(x1, y1, x2, y2, color):
        d.rectangle((x1, y1, x2, y2), fill=color)

    def boot(offset, travel, lift, outside):
        start = x + offset
        foot = start + (travel * side if side else travel // 3)
        y = 51 + lift + (0 if side else travel // 2)
        toe = side * 3
        poly([(start-3, hip-2), (start+3, hip-2), (foot+2, y-7),
              (foot+3+max(0, toe), y-1), (foot+2+max(0, toe), y),
              (foot-3+min(0, toe), y), (foot-4+min(0, toe), y-2),
              (foot-3, y-7)], BOOT[1 if outside else 0], INK)
        poly([(start-2, hip), (start+2, hip), (foot+2, y-7), (foot-2, y-6)],
             cloth[0] if name in ("cael", "elara") else "#594a3f")
        d.line((foot-2, y-5, foot-2, y-2), fill=BOOT[2 if outside else 1])
        d.line((foot-2, y-1, foot+max(0, toe)+1, y-1), fill=BOOT[1])

    # The near boot is drawn after the far boot in profile. A shared world
    # anchor remains at (24, 52); foot lift is part of the drawn cell.
    boots = [(-4 if not side else -2, a, lift_a, True),
             (4 if not side else 2, b, lift_b, False)]
    if (side == -1) or (not side and a < b):
        boots.reverse()
    if action:
        boots=[(-4,-4,0,True),(4,3,0,False)]
    for boot_pose in boots:
        boot(*boot_pose)

    sway = (a - b) // 3
    if name in ("cael", "elara"):
        cx = x - side * 4
        hem = hip + (8 if name == "cael" else 5)
        tail = -side * 5 + sway
        poly([(cx-6,top), (cx+6,top), (cx+8,hem-2), (cx+tail+4,hem),
              (cx+tail-8,hem-1), (cx-9,hem-4)], cloth[0], INK)
        poly([(cx-5,top+2), (cx+2,top+3), (cx+tail+3,hem-3),
              (cx+tail-6,hem-2)], cloth[1])
        d.line((cx-5,top+5,cx+tail-6,hem-3), fill=cloth[2])

    body = [(x-width+4,top), (x+width-3,top), (x+width,top+4),
            (x+width-2,hip-3), (x+width-1,hip), (x-width+1,hip),
            (x-width+2,hip-5), (x-width,top+5)]
    poly(body, cloth[1], INK)
    poly([(x-width+3,top+3), (x-2,top+3), (x-1,hip-3),
          (x-width+3,hip-4)], cloth[2])
    poly([(x+3,top+4), (x+width-2,top+4), (x+width-3,hip-2),
          (x+4,hip-2)], cloth[0])

    if name == "cael":
        if not back:
            poly([(x-width+3,top+3),(x+width-3,top+3),(x+width-4,top+10),
                  (x,top+13),(x-width+4,top+10)], STEEL[1], STEEL[0])
            d.line((x-width+5,top+5,x+1,top+8,x+width-4,top+5), fill=STEEL[2])
            rect(x-1, top+1, x+1, top+3, GOLD[2])
        else:
            d.line((x-4,top+1,x-6,hip-1), fill=cloth[2], width=2)
    elif name == "elara":
        d.line((x-3,top+3,x+4,hip-2), fill=BOOT[0], width=2)
        d.line((x-4,top+3,x+3,hip-2), fill=GOLD[0])
    elif name in ('eiren','vesper'):
        poly([(x-width,top),(x+width,top),(x+3,top+9),(x-width,top+5)],cloth[0],INK)
        d.line((x-width+2,top,x+5,hip),fill=BOOT[2],width=2)
        if name=='eiren':
            for offset in (0,3,6):
                d.line((x-6,top+9,x-13+offset,head+4),fill=GOLD[1])
                rect(x-14+offset,head+3,x-13+offset,head+6,'#c9e1d1')
    elif name in ('nimra','soren'):
        poly([(x-width+2,hip-6),(x+width-2,hip-6),(x+width+2,48),(x,45),(x-width-2,48)],cloth[1],INK)
        d.line((x,top,x,45),fill=GOLD[2],width=2)
        d.line((x-width,top,x,top+6,x+width,top),fill=GOLD[1],width=2)
    elif name=='kaira':
        poly([(x-13,top+3),(x-10,top-3),(x-4,top),(x-5,top+6),(x-14,top+8)],STEEL[1],INK)
        d.line((x-11,top+1,x-6,top+1),fill=STEEL[2],width=2)
    elif name == "maela":
        # Green dress, cream apron and burgundy herb seller's shawl.
        poly([(x-width+2,hip-5),(x+width-2,hip-5),(x+width+2,hip+8),
              (x+width-1,hip+10),(x-width,hip+9),(x-width-2,hip+6)], cloth[1], INK)
        d.line((x-width+2,hip+7,x+width-1,hip+8), fill="#c5bb91")
        poly([(x-width+2,top+1),(x+width-2,top+1),(x+width,top+5),
              (x+side*3,top+11),(x-width+1,top+6)], "#824554", "#502e3f")
        d.line((x-width+3,top+2,x+2,top+3), fill="#bb6e73")
        if not back:
            z = x + side*4
            poly([(z-5,hip-5),(z+4,hip-5),(z+5,hip+6),(z-5,hip+6)],
                 "#c5b696", "#756c57")
            rect(z-4,hip-3,z-1,hip+4,"#ebd8ae")
            for i in range(3):
                d.point((z-3+i*3,hip+3+i%2),fill="#777955")
    elif name == "ordan":
        poly([(x-width+1,top+1),(x+width-1,top+2),(x+width,top+8),
              (x+3,top+10),(x-width+1,top+7)], "#af9c79", "#55443b")
        d.line((x-width+3,top+3,x+1,top+4), fill="#ded0aa")
        poly([(x-6,top+8),(x+5,top+8),(x+6,hip+6),(x-5,hip+7)],
             "#76503c", "#4c342f")
        rect(x-4,top+10,x-2,hip+3,"#a67753")
        d.line((x-5,hip+4,x+4,hip+4),fill="#be9063")
    else:
        d.line((x-width+2,top+3,x-1,top+13), fill="#e0c4a0", width=2)
        d.line((x+width-2,top+3,x+1,top+13), fill="#ad937a", width=2)
        d.line((x-5,top+2,x+6,hip), fill="#493531", width=3)
        d.line((x-5,top+2,x+6,hip), fill="#9c7951")

    if name != "maela":
        rect(x-width+2, hip-3, x+width-2, hip-2, BOOT[0])
        if not back:
            rect(x-1+side, hip-3, x+1+side, hip-2, GOLD[1])

    def arm(sign, phase):
        shoulder = x + width * sign
        y = top + 6
        wrist = shoulder + sign * (2 if not side else 1) + (phase // 2 if side else 0)
        hand = y + 11 + (phase // 2 if not side else -abs(phase)//3)
        if action:
            dx,dy={'strike':(6,-10),'cast':(3,-17),'guard':(-6,-12),'hurt':(1,-6),'defeat':(2,-4),'combo':(4,-15)}[action]
            reach=u if sign==1 or action!='strike' else u//3
            wrist+=sign*dx*reach//6
            hand+=dy*reach//6
            if action in ('cast','combo') and u>1:
                d.ellipse((wrist-3,hand-6,wrist+3,hand),fill='#5ba7b6',outline='#daffe9')
                d.line((wrist,hand-4,wrist,hand-u-4),fill='#fff9ca')
        sleeve = STEEL if name == "cael" else (
            ("#756353","#b59f80","#e9d0a9") if name in ("ordan","nilo") else cloth)
        poly([(shoulder-sign,y-3),(shoulder+sign*3,y-2),(wrist+sign*2,hand-3),
              (wrist+sign,hand),(wrist-sign*2,hand),(shoulder-sign,y+4)], sleeve[1], INK)
        d.line((shoulder-sign,y,wrist-sign,hand-4),fill=sleeve[2],width=2)
        rect(wrist-1,hand-3,wrist+1,hand-2,BOOT[0])
        rect(wrist-1,hand-1,wrist+1,hand,skin[1])
        return wrist, hand

    left = arm(-1, a)
    right = arm(1, b)
    if name == "cael":
        shield_x, shield_y = right if not back else left
        shield_x = (x + 5 * side) if side else shield_x
        shield_y -= 3
        poly([(shield_x-5,shield_y-9),(shield_x,shield_y-11),(shield_x+6,shield_y-8),
              (shield_x+5,shield_y+2),(shield_x,shield_y+8),(shield_x-5,shield_y+1)],
             GOLD[1],INK)
        poly([(shield_x-4,shield_y-8),(shield_x,shield_y-9),(shield_x+4,shield_y-7),
              (shield_x+3,shield_y+1),(shield_x,shield_y+5),(shield_x-3,shield_y)],
             cloth[1],GOLD[0])
        d.line((shield_x,shield_y-6,shield_x,shield_y+1),fill=GOLD[2])
        d.line((shield_x-2,shield_y-4,shield_x+2,shield_y-4),fill=GOLD[2])
        lx, ly = left
        d.line((lx-1,ly+1,lx-5,ly+8), fill=INK,width=3)
        d.line((lx-1,ly+1,lx-5,ly+8), fill=STEEL[2])
    elif name == "elara":
        lx, ly = left
        d.line((lx,ly,lx-3,ly+8),fill=INK,width=3)
        d.line((lx,ly+2,lx-3,ly+8),fill=STEEL[2])
        d.line((lx-2,ly+1,lx+2,ly+2),fill=GOLD[2])
    elif name == "maela":
        wx, wy = right
        d.line((wx,wy+1,wx+3,wy-6),fill="#647048",width=2)
        for ox, oy in ((0,-5),(3,-7),(4,-4),(1,-3)):
            rect(wx+ox,wy+oy,wx+ox+1,wy+oy+1,"#a7a461")
        rect(wx-2,wy-1,wx+2,wy+2,BOOT[1])
    elif name == "ordan":
        wx, wy = right
        d.line((wx,wy-1,wx+1,wy+7),fill=BOOT[0],width=2)
        d.line((wx-2,wy-2,wx+3,wy-3),fill=STEEL[1],width=2)
    else:
        wx = x + width
        poly([(wx-3,hip-2),(wx+3,hip-3),(wx+4,hip+3),(wx+2,hip+6),
              (wx-3,hip+5)], BOOT[1], INK)
        d.line((wx-2,hip,wx+2,hip-1), fill=GOLD[1])

    face = x + side*2
    # A silhouette unique to each actor, before the face and hair clusters.
    if name in ("elara", "maela"):
        px = x - side*5 + (-4 if back else 4)
        py = head + (-2 if name == "elara" else 1)
        poly([(px-4,py+3),(px-2,py),(px+2,py),(px+5,py+4),
              (px+4+sway,py+13),(px+sway,py+14),(px-3,py+9)],hair[1],INK)
        d.line((px-1,py+2,px+1,py+6,px+sway+1,py+10),fill=hair[2],width=2)
        if name == "elara":
            d.line((px-2,py+4,px+2,py+4),fill=GOLD[0],width=2)
    hw = 7 if name in ("cael", "ordan") else 6
    face_shape = [(face-hw+2,head+4),(face+hw-2,head+3),(face+hw,head+7),
                  (face+hw+max(0,side*2),head+11),(face+hw-2,head+15),
                  (face+side,head+17),(face-hw+2,head+15),
                  (face-hw+min(0,side*2),head+10)]
    poly(face_shape, hair[1] if back else skin[1], INK)
    if back:
        d.line((face-4,head+7,face-5,head+13),fill=hair[2],width=2)
        d.line((face+3,head+8,face+2,head+15),fill=hair[0],width=2)
    else:
        poly([(face-hw+2,head+8),(face+2,head+7),(face+3,head+12),
              (face,head+15),(face-hw+3,head+13)],skin[2])
        eyes = [face + side*3] if side else [face-3,face+3]
        for eye in eyes:
            if frame != 1:
                rect(eye,head+10,eye+1,head+11,INK)
            else:
                d.line((eye,head+11,eye+1,head+11),fill=skin[0])
        d.point((face+side*4,head+13),fill=skin[0])
        if name == "ordan":
            poly([(face-5,head+12),(face+4,head+11),(face+6,head+14),
                  (face+2+side,head+21),(face-3,head+19)],hair[1],hair[0])
            d.line((face-3,head+14,face-2,head+18),fill=hair[2],width=2)

    crests = {
        "cael": [(-8,5),(-7,2),(-4,1),(-4,-1),(0,0),(2,-1),(5,1),(8,0),(7,6),(5,9),(3,6),(0,8),(-2,6),(-5,10)],
        "elara": [(-7,7),(-8,4),(-5,0),(0,-1),(5,1),(7,4),(7,8),(5,9),(3,5),(0,6),(-4,10)],
        "maela": [(-7,7),(-7,3),(-4,0),(1,-1),(5,1),(7,4),(5,7),(2,5),(-4,9)],
        "ordan": [(-7,9),(-8,6),(-7,2),(-4,0),(1,0),(5,2),(7,5),(6,6),(3,4),(-3,6),(-4,10)],
        "nilo": [(-7,7),(-8,3),(-6,1),(-5,-1),(-2,1),(0,-2),(4,0),(7,1),(8,5),(5,8),(4,5),(1,7),(-1,5),(-4,9)],
    }
    if name in EXTRA:
        crests[name]=EXTRA[name][-1]
    if name in ('soren','kaira') and not back:
        for sign in (-1,1):
            poly([(face+sign*2,head+16),(face+sign*4,head+12),(face+sign*5,head+15)],'#fff2cb')
    if name=='eiren':
        for sign in (-1,1):
            poly([(face+sign*5,head+9),(face+sign*11,head+6),(face+sign*6,head+13)],skin[2],skin[0])
    if name=='nimra':
        for sign in (-1,1):
            d.ellipse((x+sign*7-3,head-1,x+sign*7+3,head+6),fill=hair[1],outline=INK)
    if name=='vesper':
        rect(face-5,head+12,face+5,head+15,cloth[0])
    poly([(face+px,head+py) for px,py in crests[name]],hair[1],INK)
    poly([(face-5,head+3),(face-3,head+1),(face+1,head+1),
          (face+4,head+3),(face,head+4),(face-4,head+6)],hair[2])
    d.line((face+3,head+4,face+5,head+7),fill=hair[0])
    if not back:
        d.point((face-4,head+13),fill=skin[1])
    return im


def main():
    dest = Path(__file__).resolve().parents[2] / "web-dev" / "pixel"
    for name in CLOTH:
        atlas = Image.new("RGBA", (SIZE[0]*8, SIZE[1]*4))
        for direction in range(4):
            for frame in range(8):
                atlas.paste(draw_actor(name, direction, frame), (frame*SIZE[0],direction*SIZE[1]))
        atlas.save(dest / f"{name}.png", optimize=True)
        actions=Image.new("RGBA",(384,336))
        for row,action in enumerate(("strike","cast","guard","hurt","defeat","combo")):
            for f in range(8):
                actions.paste(draw_actor(name,2,f,action),(48*f,row*56))
        actions.save(dest/f"{name}-poses.png",optimize=True)


if __name__ == "__main__":
    main()
