// Fixed authored puzzle briefs: stop pattern, number of couriers, lock arrangement,
// par design target, EN/CZ names and EN/CZ route-planning problem. Row masks are
// literal roof footprints (least-significant bit = left). No runtime seed campaign.
export const briefs=[
`old1|1|plain|1|First Light|První světlo|Swing into the lighthouse berth.|Otočte most k majáku.
old2|1|plain|2|Around the Eaves|Kolem okapu|Keep one pin still for a second swing.|Otočte most dvakrát kolem stejného čepu.
7/7/2|1|fork|3|Fork at the Fountain|U kašny|Read the destination before choosing a pin.|Než vyberete čep, podívejte se na cíl.
old5|2|pair|3|Tea for Two|Čaj pro dva|Carry the two fares together instead of making two trips.|Svezte oba najednou místo dvou cest.
7/F/B|2|split|5|Split Balcony|Dvojitý balkon|Choose the first pickup on a two-wing terrace.|Vyberte první nástup na terase se dvěma křídly.
old7|2|pair|8|Bellflower Court|Zvonkový dvůr|Cross the courtyard with two fares before serving the far wing.|Přejeďte nádvoří se dvěma kurýry před výstupem u vzdáleného křídla.
E/F/7|2|relay|7|Apricot Steps|Meruňkové schody|Finish one fare close to the next pickup.|Poslední tah první jízdy přibližte k dalšímu nástupu.
7/F/D/C|2|fork|8|Postbox Bend|Poštovní záhyb|Pick the useful approach to the crooked terrace.|Zvolte příjezd k zalomené terase.
F/F/6/2|2|split|8|Gull Perch|Rackovo bidlo|Leave the narrow perch without retracing the entire avenue.|Opusťte úzký výběžek bez návratu celou třídou.
3/F/F/C|2|pair|8|Palm Court|Palmové nádvoří|Fit both tickets onto the diagonal crossing.|Vezměte obě jízdenky přes šikmý přejezd.
7/F/B/3|2|relay|9|Sailmaker's Roof|Plachtařova střecha|Shift the pivot when leaving the sail loft.|Změňte čep při odjezdu z plachtařské půdy.
6/F/F/6|3|queue|10|Three at the Jetty|Tři na molu|Three fares, two seats: free one before the return pickup.|Tři cestující, dvě místa: před zpáteční jízdou jedno uvolněte.
F/F/F/3|2|fork|9|Sea Arch|Mořský oblouk|Route around the open arch without a wasted lap.|Objeďte otevřený oblouk bez zbytečného okruhu.
E/F/7/6|3|split|10|Salt Steps|Solné schody|Choose which terrace to serve before the tide-side stair.|Rozhodněte, kterou terasu obsloužit před pobřežním schodištěm.
3/F/E/C|2|pair|10|Hammock Line|Houpací spoj|Bridge the narrow waist with both seats working.|Využijte obě sedadla při průchodu úžinou.
C/E/F/7/3|3|relay|11|Marina Post|Přístavní pošta|Chain a drop-off into the trip up the marina.|Navažte na výstup jízdou vzhůru přístavem.
7/F/F/E|3|queue|11|Sun Dial|Sluneční hodiny|Leave one courier waiting until a seat becomes useful.|Nechte jednoho kurýra čekat, dokud se neuvolní vhodné místo.
F/F/B/F/6|3|split|12|Light the Beacon|Rozsviťte maják|Finish both sides of the beacon yard without a second lap.|Obslužte obě strany majáku bez druhého okruhu.`,
`old11|3|queue|9|Market Morning|Ráno na tržišti|Three fares compete for two seats; leave one for the return.|Tři kurýři a dvě místa: nechte jednoho na cestu zpět.
F/E/F/3|3|queue|9|Market Queue|Tržní fronta|Reserve a seat for the courier across the gap.|Nechte místo kurýrovi za mezerou.
6/F/F/F|2|relay|8|Copper Chimes|Měděné zvonky|Approach the second job from the chime tower.|K druhé jízdě přijeďte od zvonice.
F/7/E/E|3|split|10|Twin Spires|Dvě věže|Handle the two spires in the useful order.|Navštivte věže ve výhodném pořadí.
7/E/F/F/F|3|pair|10|Arcade Echo|Ozvěna podloubí|Take two riders through the arcade together.|Projeďte podloubím se dvěma kurýry.
old17|3|queue|8|Return Ticket|Zpáteční jízdenka|Leave space for a return fare at the kiosk.|Nechte volné místo na zpáteční jízdu u kiosku.
3/F/D/F/6|3|relay|10|Bell Cart|Zvonový vůz|Finish a route where the next fare can board.|Dokončete jízdu tam, kde nastoupí další kurýr.
F/F/F/E|3|split|11|Courtyard Window|Okno do dvora|Choose the shorter side of the hollow courtyard.|Zvolte kratší stranu průchozího dvora.
E/E/F/7/2|3|queue|11|Clock Lane|Hodinová ulička|Clear a seat before entering the narrow lane.|Uvolněte sedadlo před vjezdem do úzké uličky.
3/F/7/E|3|relay|11|Bookbinders|Knihařství|Use the return pivot to reach the next station.|K dalšímu nástupu využijte čep na zpáteční cestě.
1E/1F/F/F|3|split|12|Guild Crossing|Cechovní přejezd|Balance trips between two offset courtyards.|Vyvažte jízdy mezi posunutými nádvořími.
E/F/F/7/6|3|pair|12|Velvet Exchange|Sametová burza|Group the compatible fares before the exchange.|Před burzou spojte jízdy se společnou trasou.
F/F/D/F/3|3|queue|12|Gallery Loop|Galerijní okruh|Do not fill both seats before the gallery turn.|Naplňte obě sedadla až po odbočce u galerie.
2/F/D/F/6|3|relay|13|Watchmaker's Bag|Hodinářova brašna|Pair a delivery with the pickup on the other pin.|Spojte výstup s nástupem u druhého čepu.
7/F/3/E/E|3|split|13|Riddle Street|Hádanková ulice|Choose when to leave the cul-de-sac.|Rozhodněte, kdy opustit slepou ulici.
1B/1F/1E/F|4|queue|13|Four Stamps|Čtyři razítka|Two seats must serve four separate appointments.|Dvě sedadla musejí zvládnout čtyři schůzky.
F/1F/13/1F/E|3|relay|14|Cupola Run|Jízda ke kopuli|Chain jobs along the rim rather than revisiting the square.|Řaďte jízdy po obvodu bez návratu na náměstí.
E/1F/17/1F/E|4|queue|15|Ring the Bells|Rozezvoňte zvony|Clear four fares around the two open bell courts.|Obslužte čtyři kurýry kolem dvou volných zvonových dvorů.`,
`old21|2|gate|5|The First Shutter|První žaluzie|A first delivery opens the shutter for the second.|První zásilka otevře žaluzie druhé jízdě.
7/F/B/7|2|gate|9|Foundry Pass|Slévárenský průkaz|Deliver the stamp before approaching the shutter.|Doručte razítko před příjezdem k uzávěře.
E/F/7/F|2|key|9|Key Casting|Odlévání klíče|Visit the key press before the locked stop.|Před zamčenou zastávkou navštivte lis klíčů.
F/1F/C/1C|3|gate|10|Kiln Ticket|Jízdenka k peci|Work the open side before the kiln platform.|Obslužte otevřenou stranu před plošinou u pece.
F/F/F/F/6|3|key|11|Copper Valve|Měděný ventil|Take the valve detour while carrying a fare.|Zajeďte k ventilu už s kurýrem na mostě.
old29|3|gate2|10|Two Stamps|Dvě razítka|Price two early deliveries into the shutter approach.|Zařaďte dvě časné zásilky před příjezdem k žaluzii.
6/F/E/F/3|3|gate2|12|Shift Change|Střídání směn|Finish either of the first two fares before the shift gate.|Před bránou směny doručte dvě dřívější zásilky.
1E/1F/F/6|3|key|12|Tongs and Brass|Kleště a mosaz|Choose which end lands on the pressure key.|Zvolte, kterým koncem přistanete na klíči.
F/1B/1F/E|3|gate|12|Pouring Channel|Licí kanál|Route an early delivery around the gated channel.|Veďte časnou zásilku kolem uzavřeného kanálu.
E/F/F/1F/18|3|gate2|13|Furnace Index|Rejstřík pecí|Unlock the final roof without circling back twice.|Otevřete poslední střechu bez dvojité zajížďky.
3/1F/1F/F/C|3|key|13|Anvil Yard|Kovadlina|Pick up the latch before changing courtyards.|Vyzvedněte klíč před přejezdem do druhého dvora.
1C/1F/1B/1B/F|3|keygate|14|Shift Whistle|Směnová píšťala|Satisfy the ticket and key requirements in one circuit.|Splňte požadavek zásilky i klíče v jednom okruhu.
7/1F/1B/1E|3|gate2|14|Steel Vault|Ocelový trezor|Reserve the shuttered vault for the third fare.|Nechte uzavřený trezor až třetímu kurýrovi.
1E/1B/1F/E/C|3|keygate|14|Pressure Works|Tlaková stanice|Open the pressure key and serve the unlatched stop first.|Sepněte klíč a nejprve obslužte otevřenou zastávku.
F/1F/1F/7|4|gate2|15|Boilermakers|Kotláři|Choose two easy admissions before servicing the other pair.|Vyřiďte dvě snadná doručení před druhou dvojicí.
C/1F/1B/F/3|3|keygate|15|Brake Assembly|Montáž brzdy|Bring the key and delivery count to the same locked yard.|Přivezte klíč i potřebný počet zásilek před zamčený dvůr.
F/17/1F/1B/E|3|keys|16|Double Lathe|Dvojitý soustruh|Collect two linked keys in the only useful order.|Vyzvedněte dva navazující klíče ve správném pořadí.
1E/1F/13/1F/F|4|keygate|17|Restart the Furnace|Rozžehněte pec|Supply the first shift and its valve before the final pour.|Před závěrečným odlitkem obslužte směnu i ventil.`,
`old31|2|vane|5|Read the Vane|Čtěte korouhev|Approach the arrow berth from the indicated pivot.|Přijeďte k šipce od správného čepu.
3/F/D/F/7|2|vane|10|Fender Bay|Zátoka nárazníků|Take the correct side of the first one-way pier.|Vyberte správnou stranu prvního jednosměrného mola.
1B/1F/16/E|3|vane|11|Rope Ferry|Lanový přívoz|Stage the pivot before loading the ferry courier.|Připravte čep před nástupem převozníka.
1C/1F/17/7|3|vane2|12|Twin Slips|Dvojice skluzů|Two dock approaches need different pivot directions.|Dvě dokovací místa vyžadují různé směry příjezdu.
1E/1F/F/F/3|3|vane|12|Sail Needs Wind|Vítr do plachet|Bring the waiting fare on the pin matching the vane.|Přivezte kurýra na čepu odpovídajícím větrné šipce.
old38|3|vgate|10|Crosswinds|Boční vítr|Deliver before turning into the crosswind gate.|Doručte zásilku před vstupem do větrné brány.
7/1F/1B/1F/6|3|vkey|13|Harbor Permit|Přístavní povolení|Collect the permit before turning into the pier.|Vezměte povolení před odbočením na molo.
F/1F/1A/1E/4|3|vgate|13|Stevedores|Přístavní dělníci|Use an open berth to release a gated one-way dock.|Využijte volné molo k otevření jednosměrného doku.
C/1E/1B/1F/7|3|vane2|13|Crane Reach|Dosah jeřábu|Plan both crane berths before crossing the gantry.|Naplánujte obě kotviště před přejezdem jeřábu.
E/1F/1B/1F/3|3|vkey|14|Slipway Key|Klíč lodního skluzu|Make a key run that lines up the arrow approach.|Spojte klíčovou zajížďku s příjezdem ke šipce.
F/1F/17/1F/18|3|vgate|14|Pilot Boat|Lodivod|Serve the pilot before entering the marked harbor.|Obslužte lodivoda před vjezdem do značeného přístavu.
1C/1F/B/F/6|3|vane2|14|Turntable Pier|Otočné molo|Trade one pivot for another to avoid the closed approach.|Vyměňte čep, abyste neuvízli na uzavřené straně.
F/1B/1F/1C/6|3|vkey|15|Customs Seal|Celní pečeť|Work the key berth before choosing the customs approach.|Před příjezdem k celnici obslužte klíčové molo.
1F/1F/1F/C/6|4|vane|15|Dock Fleet|Přístavní flotila|Stage four fares through an asymmetric dock throat.|Proveďte čtyři kurýry nesouměrným vjezdem do doku.
E/1F/1D/1F/7|3|vgate|15|Canal Lock|Plavební komora|Open the lock with one delivery and turn against the tide.|Doručením otevřete komoru a obratem překonejte proud.
1E/F/1F/1B/C|4|vane2|16|Double Mooring|Dvojité úvaziště|Divide the shift between two restricted slips.|Rozdělte směnu mezi dvě omezená kotviště.
3/1F/1D/F/6|3|vkey|16|Last Tug|Poslední remorkér|Plan the key pickup before passing the narrow outer bend.|Před průjezdem úzkého záhybu naplánujte cestu pro klíč.
F/1F/1F/1B/1E|4|vgate|17|Launch the Ship|Spusťte loď|Clear the first delivery and align the launch cradle.|Doručte první zásilku a srovnejte čepy spouštěcí kolébky.`,
`old41|2|phase|5|Tick, Tock|Tik, tak|Land on the open beat rather than rushing the shutter.|Přistaňte během otevřeného taktu místo spěchu k uzávěře.
E/F/1F/1F/8|2|toggle|10|Signal Cabin|Hradlo|Trip the signal before serving the lit platform.|Před obsluhou nástupiště přehoďte výhybku.
1E/1F/1F/6|3|phase|12|Ice Pendulum|Ledové kyvadlo|Spend a useful swing while the ice gate is shut.|Využijte uzavřený takt k užitečnému pohybu.
F/1F/1A/1E/6|3|toggle|12|Summit Relay|Vrcholové relé|Reach the signal without sacrificing the next pickup.|Sepněte výhybku bez ztráty příštího nástupu.
E/1F/1D/1F/3|3|polarity|13|Two Signals|Dva signály|Serve opposite signal states without resetting too early.|Obslužte protilehlé signály bez předčasného přepnutí.
old44|2|phase2|8|Double Exposure|Dvojitá expozice|Alternate the two clocks by moving the useful pin.|Přizpůsobte pohyb správného čepu dvěma hodinám.
7/F/1B/1F/10|3|phase2|14|Snow Schedules|Sněhový jízdní řád|Approach two platforms on their alternating beats.|Přijeďte ke dvěma plošinám v odpovídajících taktech.
1C/1F/17/F/2|3|polarity|14|Avalanche Gate|Lavínová brána|Choose which signal side to clear before reversing it.|Zvolte, kterou stranu signálu obsloužit před přepnutím.
6/1F/1B/1F/C|3|phasegate|14|Glacier Meter|Ledovcový měřič|Finish one fare before aligning the glacier clock.|Doručte zásilku před srovnáním taktu ledovce.
F/1F/1F/E/2|3|phase2|15|Frost Line|Mrazová trať|Use the longer approach to arrive on the right beat.|Využijte delší příjezd pro vhodný takt.
1E/1F/13/F/4|3|togglephase|15|Switchback|Serpentiny|Combine the signal switch with the clocked platform.|Slaďte výhybku s taktem nástupiště.
B/1F/1D/1F/E|3|polarity|15|Ski Lift|Lanovka|Take the valley fare during the opposite switch state.|Svezte kurýra z údolí v opačné poloze výhybky.
7/1F/1A/1F/6|3|phasegate|15|Icehouse|Ledárna|Set up the delivery and clock at the same time.|Připravte současně doručení i správný takt.
6/F/1F/1F/18|4|toggle|16|Alpine Mail|Horská pošta|Move four fares through one reversible signal.|Proveďte čtyři kurýry přes jednu vratnou výhybku.
1F/1F/13/1E/C|3|togglephase|16|Semaphore Ridge|Hřeben semaforů|Do not open the switch on an unusable clock beat.|Otevřete výhybku pro využitelný takt.
C/1E/1F/17/F|4|phase2|16|Snow Globe|Sněžítko|Sequence two clock stops while keeping both seats busy.|Naplánujte dvě hodinové zastávky s obsazenými sedadly.
F/1F/1D/1F/3|3|polarity|17|North and South|Sever a jih|Deliver to both polarities without an unnecessary flip.|Doručte na obě polarity bez zbytečného přepnutí.
7/F/1F/1F/1C|4|togglephase|18|Open the Pass|Otevřete průsmyk|Reopen the mountain via the signal and clocked summit.|Otevřete horský průsmyk pomocí výhybky a vrcholových hodin.`,
`old51|2|key|6|The Spark Key|Jiskrový klíč|Energize the circuit before the first skyline delivery.|Před první jízdou mezi věžemi zapněte obvod.
1E/1F/B/F/6|3|keys|13|Neon Ladder|Neonový žebřík|Use the first key to reach the second latch.|Prvním klíčem otevřete cestu k druhému.
17/1F/1B/1B/1E|3|vkey|13|Drone Berth|Vzdušné kotviště|Activate the key and approach from the marked pin.|Sepněte klíč a přijeďte z označené strany.
1C/1F/17/F/3|3|polarity|14|Twin Rails|Dvě koleje|Change polarity after delivering to the unlit rail.|Přepněte polaritu po doručení na nesvítící kolej.
7/F/1B/1F/18|3|keygate|14|Sky Bank|Nebeská banka|Combine the service quota and circuit key.|Spojte přepravní kvótu s klíčem obvodu.
old59|3|keys|16|All Hands|Všichni na palubu|Power two connected switches before opening the station.|Před otevřením stanice sepněte dva navazující spínače.
F/17/1F/1B/C|3|phasekey|15|Orbital Clock|Orbitální hodiny|Power the circuit before aiming for its clock slot.|Zapněte obvod před příjezdem do hodinového okna.
E/1F/19/F/7|3|vgate|15|Vector Avenue|Vektorová třída|Make the first drop before entering the vector corridor.|Před vjezdem do směrového koridoru doručte první zásilku.
7/1F/1F/1B/1E|3|togglephase|16|Ion Switch|Iontový přepínač|Read polarity and timing before committing to the bridge turn.|Před otočením přečtěte polaritu i takt.
1B/1F/1D/1E/6|4|keys|16|Relay Quartet|Reléové kvarteto|Clear the dual-key circuit while rotating four couriers.|Otevřete obvod dvěma klíči při přepravě čtyř kurýrů.
6/F/1B/1F/E|3|polarity|16|Alternator|Alternátor|Deliver across alternating gates without trapping the route.|Střídejte brány a neuzavřete si výhodnou trasu.
1F/1F/1F/7/2|4|vkey|17|Magnetic Docks|Magnetické doky|Align the arrow with a key already on the ledger.|Přijeďte k šipce s už získaným klíčem.
E/1F/13/F/6|4|phasekey|17|Photon Bell|Fotonový zvon|Time the keyed stop among three other deliveries.|Načasujte zamčenou zastávku mezi třemi dalšími zásilkami.
3/1F/1D/17/E|3|keys|17|Power Spine|Páteřní vedení|Energize the two switches across the central junction.|Napájejte dva spínače přes středovou křižovatku.
F/1F/1F/1B/E|4|vphase|18|Zenith Traffic|Provoz v zenitu|Route around the arrow while waiting for the clock aperture.|Během čekání na takt naplánujte cestu kolem šipky.
1E/1B/1F/17/F|4|polarity|18|Spectrum Shutdown|Spektrální uzávěra|Group the jobs by polarity before closing each side.|Seskupte zásilky podle polarity před zavřením strany.
E/1F/17/1D/1E|4|keygate|19|Skyline Overture|Předehra nad městem|Open the relay and meet the delivery quota efficiently.|Sepněte relé a efektivně splňte přepravní kvótu.
old60|4|final|19|Dawn Dispatch|Rozvoz za úsvitu|Close the full shift through a two-key, clocked one-way skyline.|Zakončete směnu přes dva klíče, hodinovou střechu a směrový dok.`
].map(w=>w.trim().split('\n').map(s=>{const [shape,n,rule,goal,en,cs,idea,ukol]=s.split('|');return {shape,n:+n,rule,goal:+goal,en,cs,idea,ukol}}));

// Keep the familiar v1 contracts at comparable points in the progression.
for(const [w,name,dest] of [[0,'old5',4],[0,'old7',7],[1,'old17',9],[2,'old29',9],[3,'old38',9],[5,'old59',12]]){const a=briefs[w],src=a.findIndex(v=>v.shape===name);a.splice(dest,0,a.splice(src,1)[0]);}
