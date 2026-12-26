# Distribuce bez nasazení · Roofstep 2.0

**Co je ověřeno:** lokální webové sestavení, izolace kódu SDK, ZIP/relativní cesty, simulované (nikoli skutečné) odpovědi SDK v Node a ve skutečném prohlížeči. Přesné výsledky v `evidence/platform-*`, `build/manifest.json`, `PORTAL-CHECKLIST.csv`, zbytek v nezávislém QA. **Žádný portál hru neschválil.** Žádný soubor se nenahrál, nikdo nebyl kontaktován a nebyla přijata smlouva. Dostupnost skutečné reklamy, přidělení GD identifikátoru, skutečná portálová synchronizace, fyzické telefony, konverze či retence se lokálně nepředstírají.

## Sestavení

Node ≥20 a Python ≥3.8, žádné runtime knihovny, externí fonty nebo účty. npm nemá žádné produkční závislosti.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm run verify:build
npm run package:games
# po doplnění/ověření marketingu a QA:
npm run package:all
```

| Varianta v lokálním build/ | Výsledný název | Integrace a hranice |
|---|---|---|
| standalone/Roofstep.html | Roofstep.html | Jediný soubor (JS/CSS inline), bez SDK. |
| web/ | Roofstep-Web.zip | Tři soubory v kořeni; libovolný podadresář, iframe, bez reklam. Lokální anonymní čítače bez identifikátorů. |
| itch/ | Roofstep-Itch.zip | Stejné jádro, samostatný target, bez reklam, SDK či síťové analytiky. |
| poki/ | Roofstep-Poki.zip | Pouze oficiální loader Poki SDK v2. Pro Web Fit a další fáze je nutný živý Inspector. |
| crazygames-basic/ | Roofstep-CrazyGames-Basic.zip | Odpovídá prvnímu podání bez monetizace: v bundlu chybí metoda požadavku reklamy, nikoli jen skryté tlačítko. |
| crazygames-full/ | Roofstep-CrazyGames-Full.zip | Odlišný adresář i kód, Data + povolené ad callbacky. Pouze po přijetí do Full. |
| gamedistribution-test-only/ | Roofstep-GameDistribution-TEST-ONLY.zip | Lokální, označený dvojník; **nesmí se odevzdat jako produkční hra**. Žádné skutečné gameId ani reklamy. |

Každý portál kromě standalone má `index.html` v kořeni; jen příslušný cílový build má `sdk-init.js`. JS soubory jdou zpětně porovnat s SHA-256 z manifestu. Packer po zapsání znovu otevře a rozbalí každý ZIP do nového adresáře, ověří CRC, souborová jména a SHA jednotlivých extrahovaných souborů. S kontrolou kódu nelze zaměňovat živé reklamní/revenue ověření.

### Soukromý iPhone Safari / Android

Na stejném **důvěryhodném domácím Wi-Fi** rozbalte jen Roofstep-Web.zip, otevřete terminál v rozbalené složce se souborem index.html a spusťte `python3 -m http.server 8000 --bind 0.0.0.0`. Na Macu zjistěte LAN IP přes Nastavení systému → Wi‑Fi → Podrobnosti → TCP/IP. V Safari otevřete `http://IP_VAŠEHO_POČÍTAČE:8000/`. Na počítači nezapínejte port forwarding ani veřejný tunel, nechávejte otevřenou pouze složku hry. Vypněte Ctrl+C. Rozhlas do sítě se omezuje pouze na čas trvání ručního lokálního serveru. Jestliže Wi‑Fi odděluje klienty, použijte soukromou osobní síť/hotspot nebo povolte tomuto lokálnímu serveru přístup jen ve vlastní síti; nepovolujte veřejné sdílení. Náhled HTML v iOS Files není totéž co Safari s JavaScriptem, proto doporučujeme místní HTTP. Na desktopu samostatný HTML soubor také funguje z file://. Safari/privátní režim může uložená data po ukončení relace zahodit.

### Přidání dalšího portálu

1. Přidejte adaptér obalený pojmenovaným blokem `driver:<target>` do `src/platform.mjs`, nikoli volání dodavatele do herního enginu. Žádné SDK na standalone.
2. Adaptér se po úspěšném init vrací s přesnými metodami `load, loaded, play, store, ad, dispose` a vlastnostmi `locale, ads, reward` podle potřeby. Sdílený obal `createPlatform` zajišťuje idempotentní loading/play/stop, account epoch, cache a vstupní/zvukové zámky. Požadavek na reklamu nesmí odemknout timeout. No-fill/chyba = bez odměny. Používejte API portálu jen na jeho vlastním cíli.
3. Přidejte jednoznačný target/namespace do `tools/build.mjs` a whitelist do ověřovače. SDK se nesmí dostat do cizího balíčku. Přidejte test absence SDK, error/slow init, happy path, adStarted → end/error, trvání pauzy, bezpečného ukládání a přerušení. Upravte balicí whitelist. Znovu zkontrolujte aktuální pravidla. Univerzální balíček není blanketní souhlas pro jiný web.

### Reprodukovatelné QA

Následující příkazy vyžadují dostupné vývojové Playwright a prohlížeče (nejsou součástí produkční hry). Tam kde není předinstalováno: v oddělené lokální složce QA nainstalujte `npm install --no-save playwright@1.62.1`, pak `npx playwright install chromium firefox webkit`. Pro CommonJS skripty v externím adresáři nastavte `NODE_PATH` na jeho node_modules; či předejte cestu k existující instalaci a browserům. Při nestandardním Chromium nastavte `ROOFSTEP_CHROMIUM=/absolutni/cesta/chrome-headless-shell`. Všechna automatická distribuční QA používají localhost nebo soubor, všechny vzdálené SDK URL jsou nahrazeny místními dvojníky nebo zablokovány. `npm test` lze spustit bez browserů.

```sh
npm run test:platform
npm run verify:build && npm run package:games
npm run qa:portal -- --zip
npm run qa:performance
python3 tools/portal-checklist.py
```

Příslušný test nepoužívá veřejné Pages ani přihlašovací údaje. Simulace SDK se týká URL/objektů, nikoli prohlížečového vykreslování hry. CDP měří 3 nové kontexty 4 Mb/s, s 80 ms latencí; skutečně přenesená data jsou bez velikosti vzdálených SDK. Měření na mapě s oběma sedadly má vždy uvedenou velikost mapy, vstup, dpr, simulované CPU a nejhorší prodlevy. Nejde o iPhone ani o důkaz stabilních 60 FPS na každém zařízení. Snímek heap po 20 akcích není důkazem dlouhodobé absence úniků.

## Kontrola před odevzdáním (provádí vlastník až po výslovném rozhodnutí)

**Poki.** Zvolte verzi Poki (ne web či jiný SDK build). Připravte poznámku o veřejné historii V1, dvou alternativách miniatury, evidenci AI/úprav a výsledcích lidského playtestu. V [Poki Inspectoru](https://developers.poki.com/guide/inspector) vyberte vlastní autorizovanou privátní verzi; v menu projděte jeden po druhém všechny nabízené moduly. V Event Log zkontrolujte init → gameLoadingFinished → vstup → gameplayStart → pauza/menu/výhra → gameplayStop, bez duplicit. Projděte běžné pokračování vs návštěvu mapy, normální tlačítko proti dobrovolnému videu, potvrzené dokončení, nenaplnění a blokaci; během reklamy zkoušejte klávesu i klepnutí, master mute a návrat z jiné aplikace. V Game Details ověřte velikost a dobu spuštění. V Scaling Tests použijte 640×360, 836×470, 1031×580. Mobilní přepínač zobrazí QR pro telefon; zkontrolujte zvuk, otočení a scroll rodiče. Projděte Warnings včetně externích zdrojů, velikostí a SDK; uložte výsledek, neoznačujte neotestované položky. Poté první posouzení/moderace, [playtest](https://developers.poki.com/guide/playtesting), Player Fit, Web Fit, finální QA, Soft Release a Global. Každý krok je samostatné rozhodnutí; postup není zaručen. Animovaný thumbnail je potřeba před Global. [Podmínky přijetí](https://developers.poki.com/guide/requirements-quality), [práce s AI a bezpečnost](https://developers.poki.com/guide/content-player-safety).

**CrazyGames.** Vytvořte nový privátní draft až se souhlasem vlastníka. Zvolte **Basic** ZIP, HTML5, obě orientace a příslušné platformy; doplňte obálky, skutečné záznamy, vlastnictví, popisky a ostatní aktuální povinná pole ve formuláři. V Preview/QA Tool zahrajte tutorial, další úroveň, pauzu, obnovte stránku, změňte jazyk; v Basic nesmí být reklamní žádosti ani CTA a hra nesmí na reklamu čekat. Zkontrolujte uložení a mute podle hostitele a čitelnost nejmenšího rámce EN/CS. Full až po postupu: změňte distribuční ZIP, v dashboardu nastavte Data SDK a zopakujte preview s hostem, přihlášením, změnou účtu i na druhém zařízení. Otestujte adStarted, adError/no fill/cooldown a adFinished, systémový mute a safe-inset v mobilní aplikaci. Do podání nevkládejte vlastní fullscreen, externí analytiku nebo záznamy z testu s dvojníkem jako důkaz skutečné integrace. [Základ a plné uvedení](https://docs.crazygames.com/requirements/intro/), [technické požadavky](https://docs.crazygames.com/requirements/technical/), [Data](https://docs.crazygames.com/sdk/data/), [veřejná metrika Basic](https://docs.crazygames.com/resources/basic-launch-metrics/). Živý dashboard a měření retence/konverze zatím nikdo neprovedl.

**GameDistribution.** Ve svém účtu si nechte přiřadit skutečné ID. Poskytněte ho pouze jako lokální konfiguraci (není to heslo, do zdroje testovacího archivu nepatří). Povolte rewarded ads jen pokud je chcete provozovat. Pak:
```sh
GD_GAME_ID=SEM_SKUTECNE_PRIDELENE_ID npm run build:gd-production
python3 tools/package-release.py gd
```
Vznikne samostatný produkční ZIP. Kontrola tvaru ID nepotvrzuje jeho vlastnictví; ověřte v dashboardu, že ID odpovídá právě Roofstep. V privátním preview nechte proběhnout skutečný pre-roll po gestu, hrajte přes několik přirozených přechodů, zkuste rewarded s dostupností/bez ní, zavření, dokoukání, zhasnutí displeje, přepnutí zvuku. Ve skutečném validátoru ověřte příjem událostí. Nepoužívejte testovací ZIP pro odevzdání. Přesná neveřejná pole a schválení nebyly ověřeny. V režimu portálem hostovaného ZIP se nepoužívá self-host wrapper. [SDK](https://github.com/GameDistribution/GD-HTML5), [odměny](https://github.com/GameDistribution/GD-HTML5/wiki/Rewarded-Ads), [vývojářská pravidla](https://static.gamedistribution.com/developer/developers-guidelines.html).

**itch.io.** Založte neveřejný draft typu HTML, upload Roofstep-Itch.zip, označit playable in browser a mobile friendly. Embedded nebo click-to-launch (960×540 jako výchozí desktopový iframe); povolte obě orientace, žádný scrollbar, zvuk až po interakci. Otestujte lokální postup po reloadu, Safari (u omezeného iframe také po opětovném otevření), mobilní otočení a tlačítka. Přidejte skutečné jazyky EN/CS, hratelné platformy, tagy, screenshoty a pravdivou AI deklaraci; u AI obrázků, kódu a dalších skutečně dotčených kategorií uveďte roli AI a lidské práce, netvrďte ruční tvorbu/testy, které neproběhly. Počítejte s tím, že privátní režim či blokace třetích stran mohou vynulovat lokální postup. Vydání nezapínejte bez souhlasu. [HTML5](https://itch.io/docs/creators/html5), [pravidla listingu](https://itch.io/docs/creators/quality-guidelines).

## Dvě cesty distribuce

**A. Nejdřív jednat s Poki.** Pokud chcete větší podporu jednoho distributora, nepřidávejte zatím nové veřejné hratelné kopie. Poki ve [veřejném vysvětlení](https://developers.poki.com/guide/revenue-deal-types) popisuje preferovanou exkluzivitu pro otevřený web (včetně YouTube Playables a Discordu); nativní App Store/Steam/konzole podle tohoto přehledu nejsou web. Uvádí obvyklé pětileté období, ale výslovně ne pevnou délku/investici/podíl pro každý titul. Už existující repozitář a V1 Pages přiznejte; soukromá dohoda musí vyřešit existující kopie, forky, podmínky činnosti a práva před případným stahováním. Tuto novou verzi jsme nezveřejnili a žádnou starou nestáhli. Nikde negarantujeme nabídku ani příjmy.

**B. Neexkluzivně na více portálech.** Nejdřív ověřte vlastnictví výchozího kódu, artworku, hudby, práv třetích autorů a aktuálního licenčního souboru repozitáře; veřejná čitelnost sama není licence k redistribuci. Prověřte dostupnost neexkluzivní dohody s Poki: veřejný popis zmiňuje možnost jednorázového licenčního poplatku bez revenue share mimo exkluzivní režim, nejde o nárok. Poté CrazyGames Basic, itch a až po přidělení ID GD. GD potřebuje práva k dalšímu síťovému šíření/sublicenci, což není jeden soukromý upload: [developer terms](https://static.gamedistribution.com/terms/developer.html). [Podmínky itch.io](https://itch.io/docs/legal/terms) zahrnují neexkluzivní oprávnění pro provoz distribuce; titul a assety musí autor smět skutečně nabídnout. [CrazyGames FAQ](https://docs.crazygames.com/faq/) připouští posouzení již dostupných her, neodstraňuje existující smluvní omezení. Výhodou je více možných publik a menší závislost na jednom správci; nevýhodou více QA, hostitelů, aktualizací a potenciální konflikt s exkluzivitou. Konkrétní nabídky, data vydání, právní údaje majitele, změny distribuce a výdělek neznáme.

**Ochrana dat a AI:** žádné vlastní uživatelské účty, chat, platby, reklamní sítě či externí assetové služby. V standalone/web jen lokální anonymní souhrn pevného slovníku akcí (`roofstep.metrics.local.v1`), bez ID/profilu nebo odesílání. Poki místo toho dostává povolené události přes své SDK; CrazyGames vlastní Data SDK a gameplay/completion, GD reklamní SDK (jen přidělená produkční verze), itch jen lokální save. Platformní SDK může zpracovávat data podle vlastních podmínek; nelze slibovat, že produkční stránka portálu nebude žádná data zpracovávat. Jméno vlastníka práv, platné licence výchozích materiálů, redakční AI disclosure a případné smluvní výjimky musí předat a potvrdit vlastník; interní test není právní certifikát. Podívejte se též na konkrétní evidenci autorství v marketingovém balíčku.

## Zjištěné textové a obrazové limity

Dvojjazyčné řetězce a změřené počty znaků jsou v `marketing/{poki,crazygames,gamedistribution,itch}/metadata.md` a strojově v `evidence/platform-metadata.json`. [GD §5](https://static.gamedistribution.com/developer/developers-guidelines.html): 200–500 znaků **každý** popis a návod, plný titul alespoň jednou v popisu; 1–2 žánry, 1–5 tagů; tři povinné rozměry miniatur; správná věková skupina. [Poki formulář pro první posouzení](https://developers.poki.com/guide/share): stručný popis v několika větách; tři skutečné herní PNG/JPEG/WebP do 5 MiB každý a build nebo video, údaje o týmu/vydání. [Editor Poki](https://developers.poki.com/guide/p4d-platform) připouští až 4 navržené kategorie. [itch.io](https://itch.io/docs/creators/getting-started): maximálně 10 tagů, obálka alespoň 315×250 ve stejném poměru a ideálně 3–5 screenshotů. [CrazyGames FAQ](https://docs.crazygames.com/faq/) zmiňuje metadata, popis, ovládání a obálky; číselné limity textových polí v přihlášeném aktuálním formuláři jsme neověřili. Neuvádějte vlastní cíle délky textů jako pravidlo portálu. Finální počet/formát zveřejňovaných položek ověřte v právě otevřeném formuláři.

**Upřesnění povinností GD (veřejné podmínky, §2.1, §2.6.10–11, §2.9).** Veřejný dokument popisuje celosvětovou neexkluzivní licenci s oprávněním sublicencovat v rozsahu potřebném pro smlouvu. Zahrnuje přijímání hry do distribuční sítě, nikoli libovolné použití bez omezení. Výslovná povinnost identifikovat uměle vytvořený obsah v §2.6.11 se týká obsahu odpovídajícího jejich definici klamavého deepfake; není to veřejné potvrzení obecné povinnosti označit každý kus stylizované procedurální grafiky jako deepfake. Přesto jsou nástroje doložené a pro případ dalších otázek jsou připravené pravdivé podklady. Vlastní externí hostování je jiná varianta se zvláštními podmínkami. [Zdroj](https://static.gamedistribution.com/terms/developer.html).

Reprodukční nástroje v této kontrole: Node 24.24.0, Python 3.12.16, Playwright 1.62.1, Chromium 158.0.8127.0 (headless), FFmpeg/ffprobe 7.1.6 a Pillow 13.0.0. Doplněk pro média: po přípravě všech obrázků a videí spusťte `python3 tools/verify-platform-media.py`. Registrované SHA-256 herních souborů se z čisté extrahované kopie zdrojového ZIP shodují ve všech 7 cílech; testy mají vlastní podmínky, viz evidence/platform-clean-source.log.

## Naměřený výkon finálního balíčku

Finální opravený webový build, sdílený Linux/Chromium 158, bez souběžného vlastního nahrávání videa, 4 Mb/s a 80 ms, tři fresh profily: **221 166 B** na síti bez komprese a portálového SDK; první dokončené vykreslení hry **708–744 ms**. Měření na trase 108 „Dawn Dispatch“ (15 střech, 4 zásilky, 2 současně na mostě, účinky/hudba aktivní), 20 skutečných pohybů a návratů za profil. Tabulka: průměrná frekvence herního rAF, nikoli fotometricky změřený fyzický displej. Odezva je čas mezi událostí ovladače a koncem následujícího skutečného herního callbacku.

| Viewport / DPR / CPU | Průměr Hz | Odezva p95 | Nejdelší interval snímků | Zachovaný JS heap po 20 cyklech oproti zahřátí (GC) |
|---|---:|---:|---:|---:|
| 907×510 / 1 / 1× | 60.00 | 11.5 ms | 16.8 ms | +352,580 B |
| 390×844 / 2 / 1× | 59.22 | 13.2 ms | 66.6 ms | +357,160 B |
| 800×450 / 1 / 4× | 41.00 | 46.4 ms | 183.3 ms | +349,736 B |

Ve 250ms simulaci visibilitychange po skrytí nebyl v žádném běhu další herní frame. Při 4× zpomaleném dostupném CPU není cíl 60 FPS splněn. Ve dřívějším souběžném běhu s ostatními testy/videem: 54,63/53,88/30,46 Hz, p95 odezvy 30,0/23,1/107,9 ms; nejhorší interval 200 ms. Všechna nezkrácená data jsou v evidence/platform-performance.json a evidence/platform-performance-concurrent.json, včetně skutečných přenesených bajtů, intervalů, délek herního callbacku a heap. Dvacet cyklů a GC snapshot netestuje dlouhodobý thermal throttling ani nedokazuje absenci vyčerpání paměti.
