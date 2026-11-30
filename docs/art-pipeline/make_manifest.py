import json
STYLE="stylized 3D-animated cartoon portrait, warm cinematic lighting, expressive face, Egyptian setting, soft painterly background, chest-up, centered, no text, no watermark, same style across all characters"
P=[]
def add(f,name,bg,desc,size=(512,512),folder='faces2'):
    P.append({"file":f"assets/{folder}/{f}.jpg","name":name,"bg":bg,"size":list(size),"prompt":f"{desc}, {STYLE}"})
add("hero_wh","بطل المخزن","warehouse","young Egyptian man, early 20s, work shirt with rolled sleeves, dusty hands, tired but determined, standing in a storage warehouse with crates")
add("hero_mer","بطل الفرشة","merchant","young Egyptian street vendor, early 20s, light galabeya vest, friendly sly smile, at a busy market stall with fruit and goods")
add("hero_st","بطل الشارع","street","young Egyptian man, early 20s, hoodie and jeans, street-smart cautious look, old Cairo alley at dusk")
add("wh_mansour","الحاج منصور","warehouse","elderly Egyptian warehouse owner, white mustache, tarboosh-free, grey galabeya, stern kind eyes, prayer beads")
add("wh_adel","عادل","warehouse","cheerful Egyptian warehouse worker friend, 25, stubble, cap, grin")
add("wh_hoda","هدى","warehouse","young Egyptian woman, 24, headscarf, calm intelligent look, holding a ledger")
add("wh_shehata","الحاج شحاتة","warehouse","heavy-set Egyptian rival merchant, 50s, gold watch, cunning smile, suit jacket over galabeya")
add("wh_salah2","أ. صلاح مفتش التموين","warehouse","Egyptian supply inspector, 40s, glasses, clipboard, grey shirt, strict expression")
add("mer_anwar","عم أنور","merchant","old Egyptian market veteran, 60s, white stubble, flat cap, wise warm smile")
add("mer_sobhi","صبحي","merchant","energetic Egyptian young vendor friend, 25, bright shirt, wide grin, shouting to customers")
add("mer_salma","سلمى","merchant","young Egyptian woman, 24, colorful headscarf, smart and warm, market background")
add("mer_bayoumi","بيومي","merchant","sly Egyptian rival vendor, 40s, moustache, raised eyebrow, striped shirt")
add("mer_clerk","موظف الحي","merchant","bored Egyptian district clerk, 40s, short sleeve shirt, stamp in hand, tired eyes")
add("st_hosnein","المعلم حسنين","street","intimidating but charismatic Egyptian neighborhood boss, 50s, thick moustache, leather jacket, cafe backdrop")
add("st_walid","وليد","street","loyal Egyptian friend, 24, bomber jacket, honest worried smile, cafe backdrop")
add("st_layla","ليلى","street","young Egyptian woman university student, 22, long hair under light scarf, kind determined, backpack")
add("st_zakaria","زكريا","street","joker Egyptian rival, 26, cheeky smirk, sunglasses on head, street background")
add("st_fathi","الأستاذ فتحي","street","Egyptian office official, 45, glasses, neat shirt and tie, calm formal expression")
for k,n,d in [("eggplant","الحاج باذنجان","an anthropomorphic eggplant merchant in a galabeya, Egyptian grocer, dignified"),("carrot","الأسطى جزرة","an anthropomorphic carrot mechanic with a wrench, cheerful"),("cabbage","ست كرنبة","an anthropomorphic cabbage grandmother with scarf, wise, holding a scale"),("banana","عم موز الشيال","an anthropomorphic banana porter, strong, carrying a sack"),("tomato","الطماطمية","an anthropomorphic tomato saleswoman, sassy, loud"),("pineapple","الحاج أناناس","an anthropomorphic pineapple elder, crown leaves, stern"),("apple","عم تفاح","an anthropomorphic apple old man, friendly"),("peach","ست خوخة","an anthropomorphic peach lady, elegant, sweet"),("dfruit","أبو تنين","an anthropomorphic dragon fruit, spiky pink, mysterious"),("mango","مانجو الصغير","an anthropomorphic small mango boy, excited"),("rommaan","رومان","an anthropomorphic pomegranate, thoughtful"),("karza","كرزة","an anthropomorphic cherry girl, playful"),("tuffaha","تفاحة","an anthropomorphic apple girl, cheerful"),("dragon","التنين الأحمر","a majestic red dragon, comic and grand, absurd grocery setting")]:
    add(k,n,"odd",d,(400,400),'faces')
for f,t,d in [("workshop","الورشة","Egyptian car and metal workshop interior, tools, warm light"),("cafe","القهوة","Egyptian street cafe at night, shisha, tea glasses"),("market","السوق","busy Egyptian market, vegetables and awnings"),("street","الشارع","old Cairo alley at dusk"),("home","البيت","modest Egyptian living room, evening, family warmth"),("office","المكتب","government office, files and stamps"),("hospital","المستشفى","hospital corridor, cold light"),("wedding","الفرح","Egyptian street wedding, lights and drums"),("factory","المصنع","small factory floor"),("newshop","المحل الجديد","a small new shop opening day, balloons"),("rooftop","السطح","Cairo rooftop at night, skyline"),("cairo","القاهرة","Cairo skyline at sunset, Nile")]:
    P.append({"file":f"assets/art/{f}.png","name":t,"bg":"scene","size":[960,540],"prompt":f"{d}, stylized 3D-animated cartoon background, cinematic, painterly, no people, no text"})
json.dump(P,open('manifest.json','w'),ensure_ascii=False,indent=1)
print(len(P))
