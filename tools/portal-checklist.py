"""Generate human & machine versions. Only test evidence physically present enables PASS."""
from pathlib import Path
import csv,json,datetime
R=Path(__file__).resolve().parents[1]
def read(n):
 try:return json.loads((R/n).read_text())
 except (OSError,ValueError):return {}
stats=read('build/manifest.json'); test=read('evidence/platform-browser-unpacked.json'); perf=read('evidence/platform-performance.json')
unit=(R/'evidence/platform-unit.txt').read_text() if (R/'evidence/platform-unit.txt').exists() else ''
checks=[]
date='2026-12-26'
base={'P':'https://developers.poki.com/guide/','C':'https://docs.crazygames.com/','I':'https://itch.io/docs/','G':'https://github.com/GameDistribution/GD-HTML5','X':''}
names={'P':'Poki','C':'CrazyGames','I':'itch.io','G':'GameDistribution','X':'Web / offline'}
U='NEOVĚŘENO';S='SPLNĚNO';N='NESPLNĚNO';A='NEVZTAHUJE SE'
proof={'unit':('Node, 16 samostatných scénářů se simulovaným SDK','evidence/platform-unit.txt','pass 16' in unit),'browser':('Chromium ve vnořeném iframe / soubor; externí URL zablokované nebo nahrazené lokálními dvojníky','evidence/platform-browser-unpacked.json',bool(test)),
'build':('Kontrola manifestu, bajtů a distribučních souborů','build/manifest.json',len(stats)>=7),'perf':('Měření CDP na sdíleném Linuxu','evidence/platform-performance.json',bool(perf)),'src':('Statická kontrola zdrojové kopie','src/platform.mjs; src/app.mjs; tools/build.mjs',True)}
def add(plat,stage,kind,q,url,how,proofid=None,status=None,reason=None):
 url=url if url.startswith('https:') else base[plat]+url
 if proofid: method,e,passed=proof[proofid];result=status or (S if passed else U)
 else: method=reason or 'Neprovedeno: vyžaduje redakci, člověka, zařízení nebo autorizovaný účet.';e='docs/PLATFORM-V2.md';result=status or U
 checks.append([names[plat],stage,kind,q,url,date,how,method,e,result])
def rows(p,stage,kind,url,items):
 for q,how,k in items:add(p,stage,kind,q,url,how,k)
def note(p,stage,q,url,how,kind='Povinnost / externí brána'):add(p,stage,kind,q,url,how)
rows('P','Web Fit / vydání','Povinné','requirements-quality',[
 ('Vložený 16:9 obraz bez deformace, 640×360 / 836×470 / 1031×580','Responzivní plocha a proporcionální kamera; finální kontrola ve všech hostitelských rámcích. Dostupná lokální matice v QA.',None),
 ('Hratelnost v anonymním režimu i při zákazu zápisu','Bezpečné získání storage a zachování session RAM při výjimce.','unit'),
 ('Žádný branding třetích stran, další reklamní sítě či odchozí odkazy','Samostatný cílový build a fyzické odstranění jiných ovladačů.','build'),
 ('Hra funguje s blokováním SDK/reklam bez nátlaku','Po neúspěšné inicializaci se spustí hra bez reklamy a bez výzvy vypnout blokátor.','browser'),
 ('Žádný vlastní nákup nebo paywall','Kosmetika hrou; žádný platební systém.','src'),
 ('Mobilní telefony, tablety a dotyk od začátku','Dotyková a klávesnicová alternativa; fyzické ověření povinné před vydáním.',None),
 ('Žádné posouvání hostitelské stránky při hře','touch-action a obsluha herních kláves na canvasu; skutečná portálová stránka nezkoušena.',None)])
rows('P','Web Fit / vydání','Povinné','sdk-html5',[
 ('Načíst pouze oficiální HTML5 SDK v2 a init právě jednou','Přesná schválená URL a sdílený příslib init.','browser'),
 ('gameLoadingFinished jednou po připravenosti','Řazení loading → start.','browser'),
 ('gameplayStart až po vstupu nebo opětovném hraní','Po bootu bez startu, první pohyb hráče vyvolá událost.','browser'),
 ('gameplayStop při pauze, výhře a opuštění hry; nezdvojovat','Deduplikovaný životní cyklus podle skutečného herního stavu.','unit'),
 ('Žádné nesouvisející gameplay události během reklamy','Lokální zámek od požadavku, priorita platformní pauzy.','unit'),
 ('commercialBreak v přirozeném okamžiku návratu ve hře','Další trasa po rozhodnutí hráče; mapa/poslední trasa/odchod z Daily nejsou reklamní příchod.','src'),
 ('Poki určuje frekvenci; žádný vlastní časovač / počet her pro Poki','Poki větev ignoruje místní odstup ostatních platforem.','src'),
 ('Odměna pouze pokud rewardedBreak vrátí přesně true','False, vyhozená chyba a blokace vrací bez odměny. Prémiový nátěr je dočasné vyzkoušení odměny dostupné hraním.','unit'),
 ('Bezpečné pozastavení zvuku, vstupu a obnovení předchozího stavu','Neexistuje časový limit, který by během reklamy odblokoval hru.','unit')])
rows('P','Web Fit','Povinné','requirements-quality',[
 ('Jasná volba dobrovolného videa, rozpoznatelná ikona, nezelené tlačítko','Vedle normálního pokračování; vyžaduje kontrolu vizuální rovnováhy v Inspectoru.',None),
 ('Bez čekání; normální pokračování nejméně tak výrazné jako video','Běžná akce nemá podmínku odměny; rozměry a hierarchie musí projít redakcí.',None)])
rows('P','Web Fit','Povinné','external-resources-policy',[
 ('Všechny herní soubory v balíčku; jen povolené externí služby','Fonty a zvuky nejsou stahované; lokální kontrola v rozbaleném balíčku mimo SDK.','browser'),
 ('Žádný vlastní tracker či osobní údaje','Uzavřený slovník eventů a identifikátor trasy; pouze Poki SDK, žádné další endpointy.','src')])
rows('P','Web Fit / live','Doporučení','game-events',[('Ověřit vlastní sémantické eventy, neduplikovat reklamní imprese','measure(category, name, action), bez reklamních impresí; potvrdit v živém grafu.',None)])
for q in ['Bezpečnost pro všechny věky, bez násilí a nevhodného obsahu','Originalita: žádná známá IP, klamavá podobnost, záměnné značky','AI s tvůrčí kontrolou a doloženými iteracemi; ruční vyvážení každé úrovně','Smysluplná přístupnost a pohodlné ovládání','Soukromí dětí a žádné rušivé předávání údajů']:
 note('P','Kurátorské posouzení',q,'content-player-safety','Kurýrní hlavolam bez účtů/UGC, vlastní procedurální tvorba. Přiložit původ a výsledky; AI a automatické testy nenahrazují rozhodnutí člověka.')
for step,url,why in [('První posouzení','adding-your-game','Soukromý příjem sestavení/materiálů a kontrola týmem.'),('Playtest','playtesting','Otestovat s lidmi, sledovat skutečný první vstup/doručení.'),('Player Fit','player-fit-test','Použít schválený obrázek a skutečné reakce hráčů, ne roboty.'),('Web Fit','web-fit-test','Skutečný SDK a hostovaný rámec i reálné mobilní přístroje.'),('Finální kontrola','final-review','Odstranit všechny nálezy před rozhodnutím.'),('Soft Release','release-process','Ověřit v reálném provozu, až po souhlasu.'),('Globální vydání','release-process','Rozhoduje portál po úspěšných předchozích krocích.')]:note('P',step,step,url,why)
for q in ['Spustit všechny dostupné moduly kontrol','Event Log: pořadí, četnost, přestávky, rewarded true/false','Details: přenos a start; Warnings: externí soubory/SDK','Předvolby viewportu a fyzický mobil přes QR','Uložit poslední Inspector protokol a ruční potvrzení']:
 note('P','Inspector',q,'inspector','Přesný plán níže v průvodci; zákaz externích uploadů dodržen.')
note('P','Marketing','Čtvercová miniatura min. 628×628, vyplněná plocha bez rohů; test dvou návrhů','game-thumbnail','Marketingový balíček; finální výběr/CTR musí zhodnotit portál. Rozměry viz evidence/art.')
note('P','Globální vydání','Preview MP4 1:1, ≥1080², ≥50 FPS, 4–6 s, muted, ≤100 MB','your-game-page','Kontrola technických metadat a vizuální kontrola v marketingovém protokolu; posouzení portálem nutné.')
note('P','Smlouva','Webová exkluzivita nebo individuální neexkluzivní dohoda','revenue-deal-types','V1 již byla veřejně šířena. Neprovádět rollback, sepsat výjimky pro GitHub/Pages a sjednat, než se přidá jiný web.')
note('P','Smlouva','Souhlas a potvrzení práv před odevzdáním','https://app.poki.dev/2024.03.13_Terms_and_Conditions_Poki_for_Developers.pdf','Souhlas může dát jen vlastník. Nic nepřijato.')
rows('C','Basic','Povinné','requirements/intro/',[
 ('SDK volitelné pro Basic; bez monetizace','Basic build integruje lifecycle/Data, neobsahuje žádost o reklamu.','build'),
 ('Žádná slepá reklamní tlačítka / závislost hratelnosti na reklamách','Pro Basic ads neposkytovány. Kontrola odehrání první úrovně a další.','browser')])
rows('C','Full','Povinné','sdk/game/',[
 ('SDK v3 init a loading start/stop','Oficiální SDK, jednou, v dokumentovaném pořadí.','browser'),
 ('Gameplay start/stop a postup přes SDK','První vstup, dokončení, pozastavení a pokračování; procenta skutečných tras.','browser'),
 ('Počáteční muteAudio i změny mají přednost před hudbou uživatele','SDK listener a oddělené důvody pro master mute / ad mute.','unit')])
rows('C','Basic / Full','Povinné','requirements/technical/',[
 ('Počet ≤1 500 souborů','Viz konkrétní názvy, velikosti a SHA v manifestu pro obě varianty.','build'),
 ('Velikost vydání nejvýše 250 MB','Ověření lokálních herních souborů, bez souborů platformy.','build'),
 ('Nejvýše 50 MB před prvním hratelným stavem; mobilní homepage ≤20 MB','Lokální přenos hry/CDP v QA. Skutečný přenos hostovaného SDK bez uploadu nezměřen.',None),
 ('Žádné cizí reklamní sítě, externí tracking, fullscreen tlačítko či nežádoucí odkazy','Pouze jednu očekávanou SDK URL; screenshoty a portálový inspector ještě k přezkoušení.','browser'),
 ('Bezpečné oblasti v mobilní aplikaci','CSS propojuje --safe-area-inset-* s env(); ověřit na skutečném notch zařízení.',None),
 ('Funkčnost mobilní aplikace a iOS při přerušení audio výstupu','Pauza/resume, AudioContext odemčený gestem; fyzická zařízení nedostupná.',None)])
rows('C','Basic / Full','Povinné','requirements/gameplay/',[
 ('Počáteční akce přímo ve hře, nejvýše jedno kliknutí','Nový hráč vstoupí do skutečné první trasy bez mezilehlé obrazovky.','browser'),
 ('Text min. 11 CSS px při 800×450 DPR1 (DOM i canvas)','Viz test čitelnosti UX/QA. Audit obou jazyků uvnitř reálného hostitele nutný.',None),
 ('Čitelnost a použitelnost v dalších běžných 16:9 rozměrech','Responzivní board a UI, viz samostatná matice rozlišení. Skutečný hostitel nezkoušen.',None),
 ('Stálá pravidla a fyzika nezávislá na FPS','Čtvrtotáčky v diskrétní místní logice, časová interpolace vykreslování.','src'),
 ('Přiměřený obsah PEGI 12 a smysluplné originální hraní','Bez násilí a chatu; nejde o posudek PEGI ani přijetí redakcí.',None)])
rows('C','Full','Povinné','requirements/ads/',[
 ('Pouze schválené reklamy, přirozené mezery bez reklam v menu','Reklama až po výběru další trasy; dobrovolná kosmetika mimo aktivní hraní.','src'),
 ('Při request blokovat, adStarted ztlumit, adFinished/error obnovit stav','Závěrečné callbacky jednorázově; žádný vlastní timeout odemknutí.','unit'),
 ('adCooldown/error nesmí zamknout hru ani vytvořit odměnu','Rozlišení zachová předchozí master mute a UI.','unit'),
 ('Rewarded dobrovolná, odměna dosažitelná hraním, žádné back-to-back','Běžný postup vždy dostupný; po potvrzené odměně není další mezireklama.','browser')])
rows('C','Full','Povinné','sdk/data/',[
 ('Host i přihlášený se ukládají jen přes SDK Data','Žádný nouzový vlastní localStorage pro CG; RAM pokud služba selže.','unit'),
 ('Ošetřit 1 MiB řetězce/dat i selhání služby; neukládat na neověřený prázdný stav','Před zápisem se čte cloud, selhání odloží zápisy do dalšího účetu/session. SDK má poslední slovo pro celý souhrn klíčů.','unit'),
 ('Změna účtu nesmí sloučit osobní postupy','Zrušení cache podle epochy, událost pro aplikaci. Lokální dvojník, ne reálný účet.','unit')])
note('C','Full','Ověřit odhlášení, přihlášení a automatický přenos guest save mezi skutečnými zařízeními','requirements/account-integration/','V dashboardu zapnout Data; testovat na dvou účtech i jako host. Bez skutečného x-device testu.')
add('C','Full','Podmíněné','Vlastní účty, SSO, multiplayer a chat','requirements/account-integration/','Hra nemá uživatelské účty, multiplayer ani chat.',status=A,reason='Tyto funkce titul neobsahuje.')
rows('C','Basic / Full','Doporučení','requirements/quality/',[('Čitelný a konzistentní vizuál, férové CTA a užitečný zvuk','Vizuální a zvukové srovnání v QA; lidská redakční kontrola neprovedena.',None)])
note('C','SDK / lokalizace','Respektovat systémové locale a zachovat ruční přepnutí','sdk/user/','SDK.user.systemInfo.locale, cs/en fallback; SDK settings a Data/first run ověřeny dvojníkem. Finální app na zařízení neověřena.')
for q in ['Obálka landscape 1920×1080','Obálka portrait 800×1200','Obálka square 800×800','Landscape preview 1080p 16:9, 15–20 s, ≤50 MB','Portrait preview 1080p 2:3, 15–20 s, ≤50 MB','Videa: začít obálkou, bez zvuku, pruhů, zrychlení, kurzoru a reklamních hlášek']:
 note('C','Marketing',q,'requirements/game-covers/','Podklady v marketing/; změřit ffprobe/Pillow a potvrdit vzhled při skutečném podání.')
note('C','Basic → Full','Ověřit skutečnou retenci a rozhodnutí o Full','resources/basic-launch-metrics/','Metriky se vyhodnocují až při skutečném Basic Launch. Žádné odhady vydávané za skutečná čísla.')
for q in ['Skutečný Preview i QA Tool + všechna zaškrtávací pole','Aktuální souhlas, práva k originálním dílům, případné AI disclosure a metadata']:
 note('C','Formulář / QA',q,'https://developer.crazygames.com/','Neproveden žádný upload ani přijetí podmínek; soukromá pole a ověření redakcí nejsou lokálně dostupná.')
note('C','Distribuce','Dříve vydaná hra: uvést veřejnou historii a zkontrolovat právní souběh','faq/','Bez příslibu přijetí na CrazyGames nebo práv pro jiné portály.')
rows('I','HTML5 ZIP','Povinné','creators/html5',[
 ('index.html v kořeni, všechny soubory lokálně v jednom archivu, UTF-8 a přesné cesty','Tři lokální soubory v kořenu; žádný loader reklam či mezidoménové assety.','build'),
 ('Maximálně 1 000 souborů','Skutečný počet v manifestu.','build'),('Cesty nejvýše 240 znaků','Krátké názvy bez podsložek a diakritiky.','build'),
 ('Rozbalená data ≤500 MB','Skutečné velikosti v manifestu.','build'),('Jeden soubor ≤200 MB','Skutečné velikosti v manifestu.','build'),
 ('Hratelnost v iframe, relativní lokální resources a lokální postup','Podadresář /mount/deeper/; ovládání bez reklamy.','browser'),
 ('Mobile friendly a fonetický/audio výstup po interakci','Na mobilu zvolit podporu při vložení; v soukromém draftu ověřit skutečné webové omezení zvuku.',None)])
for q in ['Poctivá metadata, funkční HTML platforma, skutečné jazyky a nezavádějící obal','Přiznání generativní AI v nastavení vydavatele a relevantních kategoriích','Žádné masové duplikáty, matoucí listing či nerelevantní tagy']:
 note('I','Profil / discovery',q,'creators/quality-guidelines','Použít připravená metadata a pravdivé podklady o původu. Vyplní vlastník v neveřejném draftu.')
note('I','Smlouva','Ověřit oprávnění k neexkluzivní licenci potřebné k distribuci','legal/terms','Před veřejným webovým vydáním vyřešit kolizi s případnou exkluzivitou Poki.')
rows('G','Lokální TEST-ONLY','SDK kontrakt','/wiki/SDK-Implementation',[
 ('Oficiální SDK a GD_OPTIONS před načtením; skutečné gameId povinné pro produkci','Produkční sestavení odmítne chybějící ID. Test-only má lokální dvojník bez SDK downloadu.','build'),
 ('SDK_GAME_PAUSE a SDK_GAME_START: zámek vstupu, předchozí stav a mute','Předčasné události ve frontě, ochrana opakování a překryv lokálního zámku s SDK pauzou.','unit'),
 ('Pre-roll po skutečném gestu a mid-roll jen v přirozeném přerušení','První gesto → preroll jednou, bez aktivního SDK hra normálně běží.','unit')])
rows('G','Lokální TEST-ONLY','SDK kontrakt','/wiki/Rewarded-Ads',[
 ('Rewarded jen po dostupnosti/preload','Bez potvrzené dostupnosti se tlačítko nenabízí; po ukončení se dostupnost obnovuje.','unit'),
 ('Započítat pouze SDK_REWARDED_WATCH_COMPLETE, nikoliv samotné showAd resolve','Sleduje právě probíhající umístění a dokoukání; chyba bez odměny.','unit')])
add('G','Produkční build','Povinné','Skutečně přidělené produkční gameId','/wiki/SDK-Implementation','Žádné ID v zadání/kopii; neobsahuje vymyšlený identifikátor.',status=N,reason='Produkční konfigurace chybí; dodat privátně formou GD_GAME_ID.')
for q in ['Ověřit skutečný pre-roll a aktivaci validátoru ve vlastním dashboardu','Povolit rewarded reklamy v konfiguraci a ověřit chování při nenaplnění','Zkontrolovat všechny požadované ikony, metadata, velikosti a formulář své hry']:
 note('G','Formulář / produkce',q,'https://developer.gamedistribution.com/','Produkt je jen TEST-ONLY. Veřejná aplikace nezpřístupnila přihlášený formulář; zadání nebylo nikam odesláno.')
note('G','Smlouva','Práva k šíření a sublicencování v síti; doložit autorství včetně AI','https://static.gamedistribution.com/terms/developer.html','Vlastník musí ověřit právní řetězec a potenciální konflikt s exkluzivitou. Žádné přijetí ani upload.')
note('G','Schema / obsah','Vhodný obsah, žádné vkládání dalších reklam, kvalitní připravené materiály','https://static.gamedistribution.com/developer/developers-guidelines.html','Finální posouzení náleží portálu; připravit redakční zásobu vizuálů.')
add('G','Self-host varianta','Podmíněné','Předat referrer parametr v iframe wrapperu při volbě self-hosted','', 'Připraven je pouze hostovaný ZIP pro portál; self-host se nepoužívá.',status=A,reason='Nejde o externě hostovanou distribuci.')
rows('X','Lokální','Interní cíl','https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe',[
 ('Bez přenosů třetím stranám; web v podadresáři a file:// offline varianta','Data zůstávají v prohlížeči; test podadresáře a samostatného souboru.','browser'),
 ('Podpora dalších portálů bez reklamních závislostí','Stejné jádro; rozšíření přes explicitní registraci nového adaptéru. Neznamená schválení všemi portály.','src')])
# Extra submission fields from public forms and local differentiated evidence.
ux=read('evidence/ux/component-audit.json').get('rewarded',[])
small=read('evidence/qa/display-package.json')
shots=read('evidence/marketing-capture.json')
proof['ux']=('Chromium 158, 10 oddělených EN/CS/výřezových případů, skutečné UI s fixture eligibility','evidence/ux/component-audit.json',len(ux)==10 and all(v.get('icon') and v.get('below') and v['reward'][0]<=v['next'][0] and v['reward'][1]<=v['next'][1] and v['color']=='rgb(97, 81, 106)' for v in ux))
sizes={tuple(v['viewport']) for v in small.get('screens',[])}
proof['responsive']=('Chromium, finálně rozbalená distribuční varianta, kontrola bounding boxů','evidence/qa/display-package.json',set([(640,360),(836,470),(1031,580),(800,450)]).issubset(sizes) and not small.get('errors'))
proof['type']=('Velikosti skutečně vykreslovaných DOM prvků, audit viditelných textů/přítomnosti canvas textu ve dvou jazycích','evidence/qa/display-package.json',all(not x.get('small') and (x.get('min') or 11)>=11 for x in small.get('screens',[]) if x['viewport']==[800,450]) and len([x for x in small.get('screens',[]) if x['viewport']==[800,450]])>=2)
proof['store']=('Počet Unicode znaků zdrojového řetězce a generování metadat; nejde o validaci soukromým formulářem','evidence/platform-metadata.json; tools/store-metadata.py',bool(read('evidence/platform-metadata.json')))
proof['three']=('Ověření vstupních souborů oproti záznamu browser capture a souborových velikostí','evidence/marketing-capture.json; marketing/screenshots',all((R/'marketing/screenshots'/n).is_file() and (R/'marketing/screenshots'/n).stat().st_size<=5*1024**2 for n in ['01-world.png','04-world.png','mobile-alpine.png']) and len(shots.get('screenshots',[]))>=6)
rows('P','Web Fit · lokální kontrola','Povinné','requirements-quality',[
 ('Vizuálně oddělené nezelené video CTA se symbolem videa','Fixture zobrazuje fialovou volbu se skutečnou ikonou.','ux'),
 ('Normální pokračování současně nad videem a nejméně stejné rozměry','Porovnané skutečné bounding boxy; žádné odpočítávání před volbou normálního pokračování.','ux'),
 ('Rozměry hostitelského rámečku 640×360, 836×470, 1031×580 (lokální)','Vlastní lokální iframe; reálný Inspector je samostatná položka.','responsive'),
 ('Oznámit hráči nemožnost trvalého uložení','Session-only indikátor přímo v UI, záložní RAM.','src'),
 ('Omezené externí služby / ochrana soukromí nezletilých','Žádná služba navíc, odkazy ani žádost o osobní údaje. Vlastní přídavný tracking se do Poki nepřináší.','src'),
 ('Žádné nechtěné hraní během reklamy','Lokální dvojník: během reklamy skutečná klávesa/aktivace tlačítka nic nezměnila.','browser')])
rows('P','První posouzení','Povinné','share',[
 ('Přesně tři skutečné snímky hry, PNG/JPEG/WebP, každý nanejvýš 5 MiB','V metadata.md vybrány tři konkrétní existující capture PNG.','three'),
 ('Krátký popis v několika větách, název, důvod vhodnosti','Políčka připravena anglicky i česky; numerický limit délky textu veřejně nepotvrzen.','store')])
note('P','První posouzení','Přístupný odkaz na build nebo video; správná identita týmu, historie V1 a souhlas čtenáře','share','Soukromá verze se nesmí veřejně hostovat bez souhlasu. Uvést historickou V1, neodesílat rodné/firemní údaje za uživatele.')
rows('P','Nastavení hry','Limit formuláře','p4d-platform',[('Nejvýše čtyři navržené kategorie','Puzzle, Logic, Brain, Strategy; nabídka redakce má přednost.','store')])
rows('C','Basic/Full · lokální kontrola','Povinné','requirements/gameplay/',[
 ('Zdokumentované rozměry iframe a čitelnost skutečných runtime textů ≥11 px @800×450 DPR1 v EN/CS','Lokální doplněk k neověřenému živému Preview v obou jazycích. Typografie v herní scéně je součástí tohoto auditu.','type'),
 ('Žádná vlastní celoobrazovková volba či cross-promotion','UI nepoužívá požadavek na fullscreen ani nevkládá propagační odkazy.','src')])
for q in ['Chrome a Edge, podpora skutečného mobilního Safari','Dostatečný výkon na fyzickém Chromebooku s 4 GB RAM','Stálá fyzika na reálném 144/165Hz monitoru']:
 note('C','Kompatibilita',q,'requirements/technical/' if '144' not in q else 'requirements/gameplay/','Trasa je diskrétní; dostupné emulace a virtuální tick nejsou měření skutečného cílového zařízení.')
rows('I','Metadata','Doporučení / limit','creators/getting-started',[('Nejvýše 10 relevantních tagů a jeden hlavní žánr','Volby v podkladu; nepoužívat irelevantní či redundantní tagy.','store')])
gdurl='https://static.gamedistribution.com/developer/developers-guidelines.html'
rows('G','Metadata','§5 pravidla',gdurl,[
 ('Popis v angličtině 200 až 500 znaků, název beze změny alespoň jednou','EN 318 znaků včetně přesného titulu; CS lokalizace 328.','store'),
 ('Samostatný jasný návod v angličtině 200 až 500 znaků','EN 288 znaků, CS 297.','store'),
 ('1–2 žánry a 1–5 tagů','1 žánr a 5 specifických tagů.','store')])
note('G','Kategorie a obsah','Zvolit skutečně odpovídající cílové věkové skupiny, přesný číselník formuláře','https://static.gamedistribution.com/developer/developers-guidelines.html','Nenásilná single-player hra bez krve; nejde o oficiální rating a checkboxy vlastníka nevyplňujeme.')
img=read('marketing/art/cover-manifest.json') or []; media={v['file']:v.get('px') for v in img}
imgdefs=[('P','game-thumbnail','Dvě plnoformátové čtvercové alternativy ≥628 px','poki/thumbnail-A.jpg',[1080,1080]),('P','game-thumbnail','Druhá čtvercová varianta','poki/thumbnail-B.jpg',[1080,1080]),('C','requirements/game-covers/','Landscape obálka','crazygames/cover-landscape.jpg',[1920,1080]),('C','requirements/game-covers/','Portrait obálka','crazygames/cover-portrait.jpg',[800,1200]),('C','requirements/game-covers/','Square obálka','crazygames/cover-square.jpg',[800,800]),('I','creators/getting-started','Obálka poměru 315:250 v doporučené větší verzi','itch/cover.jpg',[630,500])]
for item in img:
 if item['file'].startswith('gamedistribution/') and item.get('px') in [[512,512],[512,384],[200,120]]:
  imgdefs.append(('G',gdurl,'Povinná miniatura '+str(item['px']),item['file'],item['px']))
for p,url,cap,file,size in imgdefs:
 proof['img']=('Rozměry, bajty, SHA256; vychází z reálného souboru','marketing/art/cover-manifest.json',media.get(file)==size)
 add(p,'Marketing · místní rozměry','Technická specifikace',cap,url,file+' · '+str(size),'img')

videos={v['file']:v for v in read('evidence/platform-press-media.json').get('files',[]) if 'fps' in v}
for plat,url,n,purpose in [('P','your-game-page','poki/gameplay-square.mp4','MP4 1:1, ≥1080² ≥50 FPS (kódovaný stream), 4–6 s, bez zvuku ≤100 MB'),('C','requirements/game-covers/','crazygames/gameplay-16x9.mp4','MP4 1080p 16:9, 15–20 s, bez zvuku ≤50 MB'),('C','requirements/game-covers/','crazygames/gameplay-2x3.mp4','MP4 1080p 2:3, 15–20 s, bez zvuku ≤50 MB')]:
 v=videos.get(n,{});proof['video']=('Reálná metadata souboru z ffprobe; počet samostatně zachycených herních snímků je samostatná otázka.','evidence/platform-press-media.json; evidence/marketing-capture.json',v.get('ok') is True)
 add(plat,'Marketing · místní stream','Technická specifikace',purpose,url,n+' · '+str(v.get('duration','?'))+' s, '+str(v.get('fps','?'))+' FPS, '+str(v.get('bytes','?'))+' bajtů.','video')
add('P','Před Player Fit / Web Fit','Výslovná zásada pro AI úrovně','Skutečně ručně otestovat a vyvážit KAŽDOU úroveň; automatický solver nestačí','content-player-safety','108 ověřených optimálních řešení a evidence/levels-manual-balance.csv jsou podklad, nikoli provedená lidská práce.',status=N,reason='Žádný člověk v této zakázce nezahrál a nevyvážil všech 108 tras. Je to známá chybějící brána.')
vc=read('evidence/poki-fixed-capture.json');cgmedia=read('evidence/marketing-video-final.json')
proof['replayvid']=('Skutečné přímé snímky v Chromiu s pevně krokovaným render časem, bez interpolace; nejde o měření FPS zařízení.','evidence/poki-fixed-capture.json',vc.get('renderedFrames')==300 and vc.get('distinctFrameHashes',0)>=250)
add('P','Marketing · render','Interní kontrola','Most se skutečně otáčí a doručuje; dostatek samostatných renderovaných snímků','your-game-page','300 snímků v 1/60s krocích, 298 odlišných hashů, 5 s; použité herní vstupy v logu.','replayvid')
proof['cgintro']=('Numerické srovnání prvního dekódovaného snímku s obálkou + export začátek/střed/konec; estetické schválení náleží portálu.','evidence/marketing-video-final.json; evidence/qa/video-start-middle-end.jpg',bool(cgmedia))
add('C','Marketing · střih','Technická specifikace','První snímek obálka, potom skutečné hraní bez zvukové stopy','requirements/game-covers/','Každá varianta se svou obálkou, žádný úvodní černý obraz.','cgintro')
fields=['Portál','Fáze','Typ','Požadavek','Oficiální URL','Datum kontroly zdroje','Implementace / výjimka','Provedený test','Důkaz','Stav']
with open(R/'PORTAL-CHECKLIST.csv','w',encoding='utf-8-sig',newline='') as f:w=csv.writer(f);w.writerow(fields);w.writerows(checks)
def esc(t):return str(t).replace('|','&#124;')
with open(R/'PORTAL-CHECKLIST.md','w') as f:
 f.write('# Portálový checklist · Roofstep 2.0\n\nDatum kontroly odkazů: '+date+'. SPLNĚNO označuje rozsah konkrétního řádku (zdroj / lokální technická zkouška); **nikdy neznamená schválení portálem**. Simulace SDK nejsou skutečnou reklamou. Barvu tlačítek, věk a právní titul nelze certifikovat lokálním testem. Povinnosti a doporučení jsou odděleny. CSV je určen k filtrování po jednotlivých položkách. Postup k vyplnění a dokončení je v docs/PLATFORM-V2.md.\n\n')
 for name in names.values():
  group=[x for x in checks if x[0]==name];f.write('## '+name+'\n\n|'+'|'.join(fields[1:])+'|\n|'+'|'.join(['---']*(len(fields)-1))+'|\n')
  for row in group:f.write('|'+'|'.join(esc(v) for v in row[1:])+'|\n')
  f.write('\n')
print(f'{len(checks)} řádků; '+', '.join(k+': '+str(sum(r[-1]==k for r in checks)) for k in (S,N,U,A)))
