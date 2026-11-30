import asyncio,edge_tts,json,os,sys,time
V={'seraphine':('ar-EG-SalmaNeural','-12Hz','-14%'),'adrian':('ar-EG-ShakirNeural','-10Hz','-8%'),'rowan':('ar-EG-ShakirNeural','+8Hz','+6%'),'iris':('ar-EG-SalmaNeural','+10Hz','+4%'),'celeste':('ar-EG-SalmaNeural','-4Hz','-6%'),'elias':('ar-EG-ShakirNeural','-22Hz','-12%'),'narr':('ar-EG-ShakirNeural','-14Hz','-8%'),'me':('ar-EG-ShakirNeural','+0Hz','+0%'),
 'am':('ar-EG-SalmaNeural','-6Hz','-12%'),'sayed':('ar-EG-ShakirNeural','+14Hz','+8%'),
 'ragab':('ar-EG-ShakirNeural','-26Hz','-16%'),'nour':('ar-EG-SalmaNeural','+0Hz','+0%'),
 'fat7i':('ar-EG-ShakirNeural','-8Hz','-5%'),'eggplant':('ar-EG-ShakirNeural','-20Hz','-10%'),'carrot':('ar-EG-ShakirNeural','+10Hz','+0%'),'cabbage':('ar-EG-SalmaNeural','-10Hz','-8%'),'banana':('ar-EG-ShakirNeural','-6Hz','-4%'),'tomato':('ar-EG-SalmaNeural','+8Hz','+4%'),'pineapple':('ar-EG-ShakirNeural','-24Hz','-14%'),'apple':('ar-EG-ShakirNeural','+8Hz','-2%'),'peach':('ar-EG-SalmaNeural','+14Hz','+0%'),'dfruit':('ar-EG-ShakirNeural','-18Hz','-8%'),'mango':('ar-EG-SalmaNeural','+20Hz','+10%'),'rommaan':('ar-EG-ShakirNeural','+2Hz','+0%'),'karza':('ar-EG-SalmaNeural','+6Hz','+0%'),'tuffaha':('ar-EG-SalmaNeural','+16Hz','+4%'),'dragon':('ar-EG-ShakirNeural','-40Hz','-20%'),'khaled':('ar-EG-ShakirNeural','+6Hz','+4%')}
lines=json.load(open('lines_name.json'))
todo=[l for l in lines if not os.path.exists('mp3/%s.mp3'%l['h'])]
sem=asyncio.Semaphore(24); t0=time.time(); fails=[]
async def one(l):
    v,p,r=V[l['who']]
    async with sem:
        if time.time()-t0>95: return
        for a in range(3):
            vv=v if (a<2 or 'Salma' in v) else 'ar-SA-HamedNeural'
            try:
                c=edge_tts.Communicate(l['text'],vv,pitch=p,rate=r)
                await asyncio.wait_for(c.save('mp3/%s.tmp'%l['h']),30); os.rename('mp3/%s.tmp'%l['h'],'mp3/%s.mp3'%l['h']); return
            except Exception as e:
                await asyncio.sleep(0.5)
        fails.append(l['h'])
async def main(): await asyncio.gather(*[one(l) for l in todo])
asyncio.run(main()); print('left',len([l for l in lines if not os.path.exists('mp3/%s.mp3'%l['h'])]),'fails',len(fails))
