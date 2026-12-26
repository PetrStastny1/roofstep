/** Roofstep's switchboard. The persistent canvas is never replaced by a DOM redraw. */
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const pal=[
 ['#152e38','#627e85','#b0b3a5','#f8ca83','#29444f','#46616a'],
 ['#162f31','#5c8e80','#b7b789','#e5b16b','#244d48','#527c6b'],
 ['#33252b','#876451','#bd9475','#fba05b','#48333a','#795349'],
 ['#162f48','#548aa4','#b1c8cc','#f1cb92','#26455e','#496e84'],
 ['#29243e','#786885','#aba0af','#f7bd83','#3c3651','#685674'],
 ['#102832','#387177','#8da39c','#d9cf89','#153d45','#356068']
];
const paths={
 play:'<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
 next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
 home:'<path d="m3 11 9-7 9 7M5 10v10h5v-6h4v6h5V10"/>',
 gear:'<path d="m10 3-.8 2.3-2.2 1L4.6 6 3.2 8.5 5 10l-.2 2L3 13.5 4.5 16l2.5-.2 1.8 1.4.4 2.8h4.2l.6-2.6 2.1-.9 2.3.6 1.7-2.7-1.6-1.9.1-2.2 1.7-1.6L18.6 6l-2.4.4-2-1L13.4 3z"/><circle cx="11.8" cy="11.6" r="3"/>',
 map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zm6-3v15m8-12v15"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 endless:'<path d="M12 12c-2-3-4-5-6-5a5 5 0 0 0 0 10c4 0 8-10 12-10a5 5 0 0 1 0 10c-2 0-4-2-6-5Z"/>',
 stats:'<path d="M3 20h18M5 17v-6h3v6m3 0V5h3v12m3 0V8h3v9"/>',
 badge:'<path d="m7 13-2 8 6-3 6 3-1.2-7"/><path d="m12 2 2 1 2.2-.1.9 2 2 1v2.2l1 1.9-1.5 1.8-.3 2.1-2.1.7-1.4 1.6-2.2-.5-2 .4-1.4-1.6-2.1-.8-.3-2-1.3-1.8.9-2.1V6l2-1 .9-2 2.2.1z"/><circle cx="12" cy="9" r="2"/>',
 pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor" stroke="none"/>',
 undo:'<path d="M8 5 3 10l5 5M3 10h10a6 6 0 0 1 0 12" transform="translate(0 -2)"/>',
 restart:'<path d="M5 9a7.5 7.5 0 1 1-.2 6M5 4v5h5"/>',
 light:'<path d="M9 17c0-3-3.5-4-3.5-8a6.5 6.5 0 0 1 13 0c0 4-3.5 5-3.5 8zm1 3h4m-3 2h2"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 bridge:'<path d="M2 15 18 3l4 5L6 20zM5 15l4 .7-.1-5.8 5 1.5-.2-5.2 4.4 1"/><circle cx="4.6" cy="17.4" r="2.4"/><circle cx="19.3" cy="5.6" r="2.4"/>',
 person:'<circle cx="12" cy="6" r="3"/><path d="M7 21v-6a5 5 0 0 1 10 0v6m-7-3v3m4-3v3"/>',
 seat:'<path d="M5 5h4v8h9v4H6zm2 12v4m10-4v4"/>',
 ticket:'<path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zm12 2v2m0 2v2m0 2v2"/>',
 star:'<path d="m12 2.6 2.9 6.1 6.7.9-4.9 4.7 1.3 6.6-6-3.2-6 3.2 1.2-6.6L2.4 9.6l6.7-.9z" fill="currentColor" stroke="none"/>'
};
const ico=(name,size=22)=>`<svg class="ico ico-${name}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||''}</svg>`;
const stamps=['<path d="m12 2 8 10-8 10-8-10z"/>','<path d="M17 3a9 9 0 1 0 4 13A9 9 0 0 1 17 3Z"/>','<path d="m12 1 3 6 6-1-2 6 3 5-7 1-3 5-3-6-6 1 2-6-3-5 7-1z"/>','<path d="M10 19c-7 1-9-5-5-8-4-5 2-10 7-5 4-5 11 0 7 5 4 4 0 10-5 7v4h-4z"/>','<path d="M4 18C0 7 10 2 21 3c-1 13-7 20-17 15Zm1 0 11-10" stroke="currentColor"/>','<path d="m12 1 2.7 7.3L22 12l-7.3 2.7L12 23l-2.7-8.3L2 12l7.3-3.7z"/>'];
const ink=['#ff8b79','#77d8db','#f0c767','#d2a3ed','#8bd2ab','#ff9fb2'];
const stamp=(n,sz=18)=>`<svg role="presentation" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="currentColor" style="color:${ink[(n||0)%6]}">${stamps[(n||0)%6]}</svg>`;
const num=n=>String(n).padStart(2,'0');
const attr=(action,payload)=>`data-action="${action}"${payload===undefined?'':` data-value="${esc(payload)}"`}`;
const button=(a,title,icon,cls='',payload,disabled=false)=>`<button type="button" class="btn ${cls}" ${attr(a,payload)} ${disabled?'disabled':''}>${icon?ico(icon):''}<span>${esc(title)}</span></button>`;
const iconButton=(a,title,icon,disabled=false)=>`<button type="button" class="icon-btn" ${attr(a)} aria-label="${esc(title)}" title="${esc(title)}" ${disabled?'disabled':''}>${ico(icon)}</button>`;
const stars=(s,sz=17)=>`<span aria-label="${s}/3" class="stars">${[1,2,3].map(i=>`<i class="${i>s?'dim':''}">${ico('star',sz)}</i>`).join('')}</span>`;
const tower=(x,y,w,d,h,kind,p,seed)=>{
 const top=p[5],lt=p[4],rt=p[0],br=p[3]; const q=(a,b)=>a+','+b;
 let s=`<path d="M${q(x,y)}l${w},${-w*.28} ${d},${d*.45} -${w},${w*.28}Z" fill="${top}"/><path d="M${q(x,y)}l${d},${d*.45}v${h}l-${d},-${d*.45}Z" fill="${rt}"/><path d="M${q(x+d,y+d*.45)}l${w},-${w*.28}v${h}l-${w},${w*.28}Z" fill="${lt}"/>`;
 for(let a=6;a<w-1;a+=9)s+=`<path d="M${q(x+a,y-a*.28)}l${d},${d*.45}" stroke="${rt}" opacity=".57" stroke-width="1.4"/>`;
 s+=`<path d="M${q(x,y+3)}l${d},${d*.45} ${w},-${w*.28}" stroke="${p[2]}" stroke-width="2.3" opacity=".8"/>`;
 for(let j=12;j<h-9;j+=19){for(let i=8;i<w-9;i+=14){let wy=y+d*.45-i*.28+j;s+=`<path d="M${q(x+d+i,wy)}l7,-2v8l-7,2Z" fill="${(seed+i+j)%5<2?br:rt}" opacity="${(seed+i+j)%5<2?.83:.68}"/>`}}
 if(kind!==3){let cx=x+w*.34+d*.4,cy=y-w*.10+d*.16;s+=`<path d="M${cx-6} ${cy}v-22l9-3 5 3v21l-10 2Z" fill="${rt}" stroke="${p[5]}" stroke-width="2"/><path d="M${cx-7} ${cy-22}l10-3 7 3-10 3z" fill="${p[2]}"/>`;if(kind===0)s+=`<g class="vapor" fill="${p[2]}" opacity=".35"><circle cx="${cx+3}" cy="${cy-31}" r="5"/><circle cx="${cx+8}" cy="${cy-42}" r="8"/><circle cx="${cx+17}" cy="${cy-54}" r="10"/></g>`;}
 return s
};
// Each charter district has a locally drawn landmark, not just another tint.
function landmark(d,p){
 const st=p[4],hi=p[2],shade=p[0],light=p[3];
 const front=(shape)=>'<g fill="'+st+'" stroke="'+shade+'" stroke-width="1.8" stroke-linejoin="round">'+shape+'</g>';
 if(d===0)return front('<path d="M491 204v-60l14-6 14 6v60z"/><path d="M488 146l8-10 3-17h11l3 17 10 10-17 5z"/><path d="M497 120l7-17 8 17z"/><path d="M504 103V92" fill="none"/><circle cx="505" cy="158" r="8" fill="'+light+'"/><path d="m505 152 0 6 4 2" fill="none"/><path d="M488 171h33m-31 6h29" stroke="'+hi+'" opacity=".65"/>');
 if(d===1)return front('<path d="M462 203v-33l26-17 29 17v34z"/><path d="M454 171l33-24 39 23-38 10z" fill="'+hi+'"/><path d="m464 171 23-24 15 26m-3 2-12-28m25 24-25-24" fill="none" stroke="'+light+'"/><path d="M532 196v-37l20-13 22 13v36z"/><path d="M525 160l26-21 29 19-28 9z" fill="'+hi+'"/>');
 if(d===2)return front('<path d="m469 202 7-76h9l5 76zm27 0 8-101h10l6 101zm34 0 6-62h8l6 62z"/><g stroke="'+light+'" stroke-width="4"><path d="M476 138h10m16-25h13m19 39h11"/></g><g class="vapor" fill="'+hi+'" stroke="none" opacity=".45"><ellipse cx="512" cy="90" rx="8" ry="5"/><ellipse cx="523" cy="82" rx="13" ry="8"/><ellipse cx="541" cy="77" rx="18" ry="8"/></g>');
 if(d===3)return front('<path d="M483 202V125h9v77zm-16-75 21-16 78-14v6l-74 23z"/><path d="m491 124 23-16 8 10 13-14 8 10 15-14" fill="none" stroke="'+hi+'"/><path d="M556 102v40q3 8 9 2m-30-39 21 24" fill="none"/><path d="M447 201v-52l-26 8v-4l37-21 30-3v6l-34 13v53z"/>');
 if(d===4)return front('<path d="M454 201v-37h84v37z"/><path d="M448 165q10-47 50-54 31 5 45 52l-47 10z" fill="'+p[1]+'"/><path d="M453 157l82-2m-72-14 61-1m-28-28q-24 20-29 53m29-53q11 17 14 55m-14-55q27 19 36 52m-36-54v60" fill="none" stroke="'+hi+'"/><path d="M497 111V97m-5 7h10" fill="none"/>');
 return '<g fill="none" stroke-linecap="round"><path d="M262 93q52-29 80-19t76 1 101-26" stroke="#92eacc" stroke-width="9" opacity=".17"/><path d="M293 89q39-28 69-14t80-1 75-31" stroke="#acdcb3" stroke-width="4" opacity=".24"/></g>'+front('<path d="M477 202v-57h13v57zm33 0v-68h13v68z"/><path d="M481 146q-12-20 1-30 13 3 6 28" fill="'+p[1]+'"/><path d="M515 135q-13-24 2-35 13 8 3 34" fill="'+light+'"/><path d="M483 116v-9m34-7V90" fill="none"/>');
}
function windowsLit(amount,t){
 return '<div class="city-meter" aria-label="'+esc(t('Lit blocks: ','Rozsvícené bloky: ')+amount+'/10')+'">'+Array.from({length:10},(_,i)=>'<i class="'+(i<amount?'lit':'')+'" style="--h:'+(9+(i*7%12))+'px"></i>').join('')+'</div>';
}
function city(d=0){
 const p=pal[d%6], g='sk'+d;
 let s=`<svg class="city-art" viewBox="0 0 680 390" preserveAspectRatio="xMidYMid slice" role="presentation"><defs><linearGradient id="${g}" x2=".28" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${p[0]}"/><stop offset=".6" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient><radialGradient id="gl${g}"><stop stop-color="${p[3]}" stop-opacity=".85"/><stop offset="1" stop-color="${p[3]}" stop-opacity="0"/></radialGradient><pattern id="grid${g}" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#edecd7" opacity=".22"/></pattern></defs><rect width="680" height="390" fill="url(#${g})"/><ellipse cx="433" cy="141" rx="132" ry="110" fill="url(#gl${g})"/><circle cx="436" cy="123" r="34" fill="${p[3]}" opacity=".65"/><rect width="680" height="390" fill="url(#grid${g})"/>`;
 for(let layer=0;layer<2;layer++){s+=`<g fill="${p[layer===0?2:4]}" opacity="${layer===0?.37:.55}">`; for(let i=0;i<24;i++){let x=i*33-10+(layer?9:0),y=142+((i*37+d*13+layer*11)%56)+layer*24,w=15+(i*7)%23;s+=`<path d="M${x} 310V${y}l${w*.45} -${4+i%4*3} ${w*.55} ${2+i%4*3}v${310-y}z"/>`;if(i%4===0)s+=`<path d="M${x+4} ${y}l2 -${21+i%7}h3l3 ${21+i%7}z"/>`};s+='</g>'}
 s+=`<g fill="none" stroke="${p[0]}" opacity=".65"><path d="M0 151Q85 221 160 148T342 166M0 155Q85 225 160 152T342 170M556 102Q613 136 680 106"/><path d="M92 205v-63m-8 6h17m496 29v-76m-10 7h20" stroke-width="3"/></g>`;
 s+=landmark(d,p);s+=tower(-43,239,107,48,153,1,p,3)+tower(69,254,85,40,162,3,p,14)+tower(525,188,113,46,192,0,p,6)+tower(296,257,65,41,131,1,p,5)+tower(440,233,74,45,165,1,p,12);
 s+=`<path d="M195 275 Q241 148 418 168" fill="none" stroke="${p[3]}" stroke-width="1.4" stroke-dasharray="4 7" opacity=".8"/>`;
 s+=tower(73,302,146,64,140,0,p,5)+tower(383,213,128,56,184,3,p,8)+tower(574,304,110,60,117,1,p,8);
 // Hand-built balanced truss, laid along the vector between the two rooftop bearings.
 s+=`<g transform="translate(197 280) rotate(-23)"><path d="M-5 4h252v12H-5z" fill="#1e3437" opacity=".66"/><path d="M0-12h243v24H0z" fill="#8b5a27" stroke="#1b3032" stroke-width="3"/><path d="M0-10h243v15H0z" fill="#f3b734"/><path d="M2-7h240m-238 15h238" stroke="#ffe0a2" stroke-width="2"/><path d="M7 4 19-7 31 4 43-7 55 4 67-7 79 4 91-7 103 4 115-7 127 4 139-7 151 4 163-7 175 4 187-7 199 4 211-7 223 4 235-7" fill="none" stroke="#9e6629" stroke-width="3"/><path d="M9-21h224m-217 10v-11m30 11v-11m30 11v-11m30 11v-11m30 11v-11m30 11v-11m30 11v-11m30 11v-11" stroke="#524b33" stroke-width="2.3"/>`;
 for(let x of [0,243]){s+=`<circle cx="${x}" r="18" fill="#203b40" stroke="#11272c" stroke-width="3"/><circle cx="${x}" r="13.5" fill="#d89f51" stroke="#ffe1a0" stroke-width="2"/><circle cx="${x}" r="7" fill="#426068" stroke="#172c31" stroke-width="2"/><path d="M${x-4} 0h8" stroke="#ebd293" stroke-width="2"/>`}
 s+=`</g><g transform="translate(366 200)"><path d="M-6 4l-3 10h5l4-9 4 5 5-2-7-9z" fill="#152a32"/><path d="M-4-6q4-6 8-1l4 12-14 3z" fill="#344952"/><path d="M-3-7q3-5 9-1l8-5 13 1-7 3-6-1-7 7z" fill="#eb7858"/><circle cy="-12" r="5.5" fill="#edbf83"/><path d="M-6-13q0-9 9-7l3 5 5 1-3 2z" fill="#183039"/></g><g stroke="${p[2]}" fill="none" opacity=".5"><path d="M497 39h28m-14-14v28m58 17h12m-6-6v12"/></g></svg>`;
 return s;
}
const themes=[['Signal saffron','Signální šafrán'],['Burnished copper','Leštěná měď'],['Glacier enamel','Ledovcový smalt'],['Pearl alloy','Perleťová slitina']];
const chars=[['Yard runner','Kurýr z depa'],['Gogglewright','Brýlatý mechanik'],['Night porter','Noční nosič'],['Postmaster','Poštmistr']];
const ach=[
 ['first','First fare','První jízda','Finish any route.','Dokonči libovolnou trasu.','ticket'],
 ['perfect','Like clockwork','Jako hodinky','Reach the solver’s par.','Dosáhni optimálního počtu tahů.','gear'],
 ['district','Ten rooftops','Deset střech','Finish ten campaign routes.','Dokonči deset tras kampaně.','map'],
 ['daily','Date stamped','Denní razítko','Finish a daily dispatch.','Splň denní výzvu.','sun'],
 ['endless','Long shift','Dlouhá směna','Clear five endless routes in one run.','Dokonči pět nekonečných tras v jedné směně.','endless'],
 ['master','City of light','Město světel','Complete all sixty routes.','Dokonči všech šedesát tras.','badge']
];
const tOf=lang=>(a,b)=>lang==='cs'?b:a;
const name=(val,lang)=>typeof val==='string'?val:(val?.[lang]??val?.en??'');
const starTotal=p=>Object.values(p?.stars||{}).reduce((a,b)=>a+(Number(b)||0),0);
const completed=p=>Object.values(p?.stars||{}).filter(x=>x>0).length;
function wordmark(size=''){return `<span aria-label="Roofstep" class="wordmark ${size}">ROOF<span>STEP</span><i></i></span>`}
function eyebrow(txt){return `<p class="eyebrow"><i></i>${esc(txt)}</p>`}
const homeHead=(m,t)=>`<header class="mast"><div class="mast-id">${ico('bridge',24)} <span>${t('ROOFTOP TRANSIT AUTHORITY','ÚŘAD STŘEŠNÍ DOPRAVY')}</span></div><div class="mast-actions">${iconButton('stats',t('Statistics & achievements','Statistiky a úspěchy'),'stats')}${iconButton('rewards',t('Workshop & rewards','Dílna a odměny'),'badge')}${iconButton('settings',t('Settings','Nastavení'),'gear')}</div></header>`;
function header(title,kicker,t,back='home'){return `<header class="page-head">${iconButton(back,t('Back','Zpět'),'back')}<div><small>${esc(kicker)}</small><h1>${esc(title)}</h1></div><div class="mast-actions">${iconButton('settings',t('Settings','Nastavení'),'gear')}</div></header>`}
const cityCache=pal.map((_,i)=>city(i));
function home(m,t){const p=m.progress||{}, routes=completed(p);return `<div class="home-art" aria-hidden="true">${cityCache[Math.max(0,Math.min(5,Math.floor((p.unlocked||0)/10)))]}</div><article class="home page">${homeHead(m,t)}<div class="hero"><div class="hero-type">${eyebrow(t('CITY TRANSIT  /  SERIES 06','MĚSTSKÁ DOPRAVA  /  SÉRIE 06'))}<h1>${wordmark('large')}</h1><h2>${t('The Walking Bridge','Kráčející most')}</h2><p>${t('Swing from roof to roof. Take your couriers home.','Překroč město střechu po střeše. Dovez kurýry domů.')}</p>${button('play',routes?t('Continue route','Pokračovat v jízdě'):t('First departure','První jízda'),'play','primary hero-play')}</div></div><div class="dispatch"><div class="dispatch-label"><b>${t('DISPATCH BOARD','VÝPRAVNÍ TABULE')}</b><i></i><span>${num(routes)} / 60</span></div><div class="mode-grid">${[['campaign','map',t('Campaign','Kampaň'),t('Six districts','Šest čtvrtí')],['daily','sun',t('Daily challenge','Denní výzva'),(p.dailyBest?.[m.date]?t('Today’s best: ','Dnešní rekord: ')+p.dailyBest[m.date]:t('One shared route','Stejná trasa pro všechny'))],['endless','endless',t('Endless','Nekonečná směna'),(p.endlessBest?t('Best stage: ','Nejlepší trasa: ')+p.endlessBest:t('Keep the shift alive','Kam až dojedeš?'))]].map(([a,i,l,sm],j)=>`<button class="mode-ticket" ${attr(a)}><i class="mode-icon">${ico(i,26)}</i><span><small>0${j+1} / ${sm}</small><b>${l}</b></span><i class="mode-next">${ico('next',16)}</i></button>`).join('')}</div></div></article>`}
function mapScreen(m,t,d){
 let p=m.progress||{}, ds=m.districts||[], levels=(m.campaign||[]).slice(d*10,d*10+10),D=ds[d]||{}, clear=levels.filter(l=>p.stars?.[l.id]>0).length;
 return `<article class="page map-page">${header(t('City atlas','Atlas města'),t('TRANSIT OFFICE  /  CAMPAIGN','DOPRAVNÍ KANCELÁŘ  /  KAMPAŇ'),t)}<div class="atlas"><nav class="districts" aria-label="${t('Districts','Čtvrti')}">${ds.map((x,i)=>`<button class="dist ${d===i?'sel':''}" ${attr('district',i)} aria-pressed="${d===i}" title="${esc(name(x.name,m.lang))}" style="--d:${pal[i][1]}"><i></i><span class="dist-num">${num(i+1)}</span><span class="dist-name">${esc(name(x.name,m.lang))}</span></button>`).join('')}</nav><section class="atlas-panel"><div class="atlas-banner"><div class="atlas-picture">${cityCache[d]}</div><div class="atlas-titles">${eyebrow(t('DISTRICT','ČTVRŤ')+' '+num(d+1))}<h2>${esc(name(D.name,m.lang))}</h2><p>${esc(name(D.description,m.lang))}</p></div><div class="district-done">${ico('check',15)} ${clear}/10</div>${windowsLit(clear,t)}</div><div class="route-label"><b>${t('ROUTE REGISTER','SEZNAM TRAS')}</b><span>${(p.unlocked??0)<d*10?t('Finish the preceding routes to unlock.','Odemkni dokončením předchozích tras.'):t('Choose a station','Vyber stanici')}</span></div><div class="stations"><svg class="route-line" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M96 48H904Q979 48 979 98T904 148H96" fill="none" stroke="#b89960" opacity=".8" stroke-width="3"/><path d="M96 52H903Q973 52 973 98T904 144H96" fill="none" stroke="#718378" opacity=".8" stroke-dasharray="3 5" stroke-width="1.5"/></svg>${levels.map((l,i)=>{const idx=d*10+i,locked=idx>(p.unlocked??0),record=p.stars?.[l.id]||0,lbl=name(l.title,m.lang);return `<button style="--grid:${i<5?i+1:10-i};--row:${i<5?1:2}" class="station ${locked?'locked':record?'done':'available'}" ${attr('level',idx)} ${locked?'disabled':''} aria-label="${esc(t('Route','Trasa')+' '+(idx+1)+': '+lbl+(locked?' ('+t('locked','zamčeno')+')':''))}" title="${esc(lbl+' · '+t('Par','Optimum')+' '+(l.par??'–')+(p.best?.[l.id]?' · '+t('Best','Rekord')+' '+p.best[l.id]:''))}"><small>${locked?ico('lock',13):record?ico('check',13):ico('bridge',14)}</small><b>${num(idx+1)}</b><span class="st-name">${esc(lbl)}</span>${stars(record,11)}</button>`}).join('')}</div></section></div></article>`
}
function gameHud(m,t){
 const s=m.state||{}, l=m.level||s.level||{},riders=s.riders||[],aboard=riders.filter(r=>r.status==='aboard'),d=m.districts?.[l.district??0],n=(m.levelIndex??0)+1;
 const mode=m.mode==='daily'?t('Daily','Denní výzva'):m.mode==='endless'?t('Endless','Nekonečná směna'):name(d?.name,m.lang);
 let tip='';
 if((s.moves||0)===0&&(m.mode==='campaign'&&n===1))tip=t('Tap the glowing roof to swing your courier home.','Klepni na svítící střechu a dovez kurýra domů.');
 else if((s.moves||0)===0&&m.mode==='campaign'&&[2,3,11,21,31,41,51].includes(n)){
 tip= n===2?t('Lighted sockets mark your next moves.','Rozsvícené čepy ukazují, kam můžeš jít.'):n===3?t('Match each courier’s stamp to a station.','Dovez každého kurýra na stanici se stejnou značkou.'):n===11?t('Two seats. Riders board and leave automatically.','Dvě místa. Kurýři nastupují a vystupují sami.'):n===21?t('Shutters open after the marked number of deliveries.','Závory se otevřou po vyznačeném počtu doručení.'):n===31?t('Enter arrow sockets in the shown direction.','Na čep se šipkou přijeď ve vyznačeném směru.'):n===41?t('Clock sockets open on alternating turns.','Hodinové čepy se otevírají každý druhý tah.'):t('Land on a switch to release its matching lock.','Dojeď na spínač a odemkni stejný zámek.');
 }
 const ticketList=aboard.length?aboard.map(r=>stamp(r.symbol,18)).join(''):'';
 return `<header class="play-head"><div class="line-emblem">${ico('bridge',24)}</div><div class="play-id"><small>${esc(mode)} <i> / </i> ${m.mode==='daily'?esc(m.date||''):num(n)}</small><h1>${esc(name(l.title,m.lang))}</h1></div><div class="meter"><b>${s.moves||0}</b><small>${t('MOVES','TAHY')}</small></div><div class="meter"><b>${l.par??'–'}</b><small>${t('PAR','OPTIMUM')}</small></div>${iconButton('pause',t('Pause','Pauza'),'pause')}</header><footer class="play-foot"><div class="hud-tools">${iconButton('undo',t('Undo last move','Vrátit poslední tah'),'undo',!m.canUndo)}${iconButton('restart',t('Restart route','Opakovat trasu'),'restart')}${iconButton('hint',t('Show a hint','Ukázat nápovědu'),'light',!m.hintAvailable)}</div><div class="ticket-count"><span>${ico('ticket',20)} <b>${s.delivered||0}<em>/${riders.length}</em></b></span><small>${t('DELIVERED','DORUČENO')}</small></div><div class="seat-count"><div>${ticketList}${Array.from({length:Math.max(0,2-aboard.length)},()=>ico('seat',18)).join('')}</div><small>${t('ON BOARD','NA MOSTĚ')}</small></div></footer>${(m.message||tip)?`<aside class="play-tip" aria-live="polite">${ico('light',15)}<span>${esc(m.message||tip)}</span></aside>`:''}`
}
function result(m,t){
 const v=m.result||{},l=m.level||m.state?.level||{},d=l.district||0;
 return `<div class="back-art" aria-hidden="true">${cityCache[d]}</div><div class="result-wrap"><section class="receipt"><div class="receipt-sigil">${ico('bridge',29)}</div>${eyebrow(t('ROUTE RECEIPT  /  VERIFIED','JÍZDNÍ LIST  /  OVĚŘENO'))}<h1>${t('All couriers home.','Všichni v cíli.')}</h1><p class="receipt-title">${esc(name(l.title,m.lang))}</p><div class="award-stars">${stars(v.stars||1,42)}</div><div class="punch-line"></div><div class="result-numbers">${[[t('MOVES','TAHY'),v.moves],[t('PAR','OPTIMUM'),v.par],[t('BEST','REKORD'),v.best]].map(([k,a])=>`<div><strong>${a??'–'}</strong><small>${k}</small></div>`).join('')}</div><div class="result-actions">${button('next',m.mode==='daily'?t('City atlas','Atlas města'):m.mode==='endless'?t('Next dispatch','Další výprava'):(m.levelIndex===59?t('City atlas','Atlas města'):t('Next route','Další trasa')),'next','primary')}${button('replay',t('Replay','Znovu'),'restart','secondary')}</div>${m.rewardAvailable?button('reward',t('Watch ad: try ','Reklama: vyzkoušej ')+themes[m.rewardTheme??1][m.lang==='cs'?1:0]+t(' next route',' v další jízdě'),'play','reward-ad'):''}${m.message?`<p class="receipt-status" role="status">${esc(m.message)}</p>`:''}<div class="receipt-links">${button('campaign',t('Atlas','Atlas'),'map','text-btn')}${button('home',t('Depot','Depo'),'home','text-btn')}</div></section></div>`
}
function dailyLedger(p,t){
 const days=Object.entries(p.dailyBest||{}).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7);
 return days.length?`<section class="daily-ledger"><div class="section-title">${eyebrow(t('RECENT DAILY DISPATCHES · UTC','POSLEDNÍ DENNÍ VÝPRAVY · UTC'))}</div><div>${days.map(([day,best])=>`<span>${ico('sun',14)} <time>${esc(day)}</time> <b>${best}</b> ${t('moves','tahů')}</span>`).join('')}</div></section>`:'';
}
function statsPage(m,t){
 const p=m.progress||{},completedAch=p.achievements||[];
 return `<article class="page scroll-page">${header(t('Service record','Provozní deník'),t('TRANSIT OFFICE  /  LOGBOOK','DOPRAVNÍ KANCELÁŘ  /  DENÍK'),t)}<div class="ledger"><div class="metric-row">${[[starTotal(p),t('Stars','Hvězdy'),'star'],[completed(p)+'/60',t('Routes cleared','Hotové trasy'),'map'],[p.totalDelivered||0,t('Couriers delivered','Dovezených kurýrů'),'ticket'],[p.endlessBest||0,t('Endless best','Rekord směny'),'endless']].map(([n,k,i])=>`<div>${ico(i,19)}<strong>${n}</strong><small>${k}</small></div>`).join('')}</div><div class="section-title">${eyebrow(t('SERVICE DECORATIONS','SLUŽEBNÍ ODZNAKY'))}<b>${completedAch.length} / 6</b></div><div class="award-grid">${ach.map(([id,n,c,tx,tc,ic])=>`<div class="award ${completedAch.includes(id)?'earned':''}"><i>${ico(ic,24)}</i><div><h3>${esc(t(n,c))}</h3><p>${esc(t(tx,tc))}</p></div><span>${ico(completedAch.includes(id)?'check':'lock',13)}</span></div>`).join('')}</div>${dailyLedger(p,t)}</div></article>`
}
function rewards(m,t){
 const p=m.progress||{},st=m.settings||{}, en=m.lang==='cs'?1:0,colors=['#edb746','#bf7549','#72b9bd','#e0ddca'];
 return `<article class="page scroll-page">${header(t('The workshop','Městská dílna'),t('TRANSIT OFFICE  /  LIVERY','DOPRAVNÍ KANCELÁŘ  /  VÝSTROJ'),t)}<div class="ledger rewards-list">${[['theme',themes,p.unlockedThemes||[0],st.theme||0,[0,10,40,90]],['character',chars,p.unlockedCharacters||[0],st.character||0,[0,5,20,45]]].map(([type,list,open,sel,limits])=>`<section><div class="section-title">${eyebrow(type==='theme'?t('BRIDGE FINISH','NÁTĚR MOSTU'):t('COURIER CREW','KURÝŘI'))}<b>${open.length} / 4</b></div><div class="reward-grid">${list.map((n,i)=>{let ok=open.includes(i),active=i===sel;return `<button class="reward-item ${active?'equipped':''}" ${attr(type,i)} ${ok?'':'disabled'} style="--tone:${colors[i]}" aria-pressed="${active}"><i class="sample">${type==='theme'?ico('bridge',30):crewMark(i)}</i><strong>${esc(n[en])}</strong><small>${active?t('Equipped','Vybráno'):ok?t('Equip','Vybrat'):ico('lock',11)+' '+limits[i]+' '+(type==='theme'?t('stars','hvězd'):t('routes','tras'))}</small></button>`}).join('')}</div></section>`).join('')}</div></article>`
}
function crewMark(i){const hats=['M4 10Q5 3 12 3q5 0 7 6l3 1-3 2H4z','M3 9Q5 3 12 3t9 7l-4 3h-3l-2-2-2 2H7z','M3 11q0-9 9-9t9 9v2H3z','M2 7l11-5 10 5-6 4-5 2-7-2z'];return `<svg width="32" height="32" viewBox="0 0 24 26" fill="none" aria-hidden="true"><path d="M5 25q0-8 7-8t7 8" fill="#52717a"/><path d="M7 10q0-4 5-4t5 4v3q-1 5-5 5t-5-5z" fill="#dfb785"/><path d="${hats[i]}" fill="currentColor"/><path d="M6 17l8 3 5-2-4 5-10-4z" fill="#d8795b"/></svg>`}
function routeGuide(m,t){
 const l=m.level||m.state?.level||{}, aa=l.anchors||[], rs=m.state?.riders||[];
 const flags=[
  [aa.some(a=>a.gate!=null),t('Shutter · numbered padlock','Závora · zámek s číslem'),t('Opens after that many deliveries.','Otevře se po uvedeném počtu doručení.')],
  [aa.some(a=>a.oneWay),t('Arrow · one-way socket','Šipka · jednosměrný čep'),t('Point the moving arm from its pivot in the direction shown.','Pohyblivé rameno musí mířit od čepu ve směru šipky.')],
  [aa.some(a=>a.phase!=null),t('Clock · alternating socket','Hodiny · střídavý čep'),t('Open every other move. A bright ring means it can be entered now.','Otevře se každý druhý tah. Jasný kruh znamená, že je nyní přístupný.')],
  [aa.some(a=>a.switch||a.needs),t('Lever & key · paired sockets','Páčka a klíč · dvojice čepů'),t('Land on the lever first. The roof marked with its matching key then stays open.','Nejdřív dojeď na páčku. Střecha označená odpovídajícím klíčem pak zůstane otevřená.')]
 ].filter(x=>x[0]);
 return `<section class="veil"><div class="dialog guide" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div class="dialog-top">${eyebrow(t('ON THIS ROUTE','NA TÉTO TRASE'))}${iconButton('guide-back',t('Back to pause','Zpět na pauzu'),'back')}</div><h2 id="modal-heading">${t('Route guide','Průvodce trasou')}</h2><p>${t('Tap a lit socket. One end stays pinned while the other swings a quarter turn.','Klepni na svítící čep. Jeden konec zůstane upevněný, druhý se otočí o čtvrt otáčky.')}</p><p>${t('Two seats. Couriers board the end that reaches them and leave at their matching station.','Dvě místa. Kurýr nastoupí na konec mostu, který k němu dorazí, a vystoupí u své značky.')}</p><div class="guide-riders">${rs.map(r=>`<i>${stamp(r.symbol,16)} ${r.status==='done'?t('Delivered','Doručeno'):r.status==='aboard'?t('On board','Na mostě'):t('Waiting','Čeká')}</i>`).join('')}</div>${flags.map(([,a,b])=>`<div class="guide-rule"><strong>${a}</strong><p>${b}</p></div>`).join('')}${button('guide-back',t('Back to pause','Zpět na pauzu'),'back','wide')}</div></section>`
}
function modal(m,t){
 let settings=m.modal==='settings';
 const toggle=(a,v,en,cs)=>`<button class="setting-row" ${attr(a,!v)} role="switch" aria-checked="${!!v}"><span>${t(en,cs)}</span><i class="toggle ${v?'on':''}"></i></button>`;
 return `<section class="veil" aria-label="${t('Menu','Nabídka')}"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div class="dialog-top">${eyebrow(t('CONTROL ROOM','VELÍN'))}${iconButton(settings?'close':'resume',t('Close','Zavřít'),'close')}</div><h2 id="modal-heading">${settings?t('Settings','Nastavení'):t('Shift paused','Směna pozastavena')}</h2>${settings?`<div class="setting-row locale"><span>${t('Language','Jazyk')}</span><div>${['en','cs'].map((l,i)=>`<button class="${l===m.lang?'selected':''}" ${attr('language',l)} lang="${l}" aria-pressed="${l===m.lang}">${['English','Čeština'][i]}</button>`).join('')}</div></div>${toggle('music',m.settings?.music,'Music','Hudba')}${toggle('sfx',m.settings?.sfx,'City sounds & effects','Městské zvuky a efekty')}${toggle('motion',m.settings?.reducedMotion,'Reduced motion','Omezit animace')}${m.sessionSaveOnly?'<p class="save-note">'+t('Progress lasts only for this session.','Postup se uchová jen pro toto hraní.')+'</p>':''}${button('close',t('Done','Hotovo'),'check','primary wide')}`:`<div class="pause-menu">${button('resume',t('Resume route','Pokračovat v jízdě'),'play','primary')}${button('guide',t('Route guide','Průvodce trasou'),'ticket')}${button('restart',t('Restart route','Opakovat trasu'),'restart')}${button('settings',t('Settings','Nastavení'),'gear')}${button('campaign',t('City atlas','Atlas města'),'map')}${button('home',t('Return to depot','Vrátit se do depa'),'home')}</div>`}</div></section>`
}
export function createUI(root,onAction){
 root.classList.add('roof-app');root.innerHTML='<div class="app-shell"><div class="canvas-station"><canvas id="board" tabindex="0" role="application"></canvas></div><div class="screen-layer"></div></div><div class="modal-layer"></div><div class="sr-only announcer" role="status" aria-live="polite"></div>';
 const shell=root.querySelector('.app-shell'),station=root.querySelector('.canvas-station'),canvas=root.querySelector('canvas'),layer=root.querySelector('.screen-layer'),dlg=root.querySelector('.modal-layer'),live=root.querySelector('.announcer');
 let m=null,d=0,last='',lastModal=null,priorFocus=null,guide=false;
 function update(model){
  if(!model)return;const openModal=!!model.modal&&!lastModal,closeModal=!!lastModal&&!model.modal,changedScreen=last!==model.screen;
  const focused=root.contains(document.activeElement)?document.activeElement:null,fa=focused?.getAttribute('data-action'),fv=focused?.getAttribute('data-value');
  if(openModal)priorFocus=fa;
  if(model.screen==='map'&&changedScreen)d=Math.min(5,Math.floor((model.progress?.unlocked??0)/10));
  m=model;if(m.modal!=='pause')guide=false;last=m.screen;lastModal=m.modal;const t=tOf(m.lang);
  document.documentElement.lang=m.lang==='cs'?'cs':'en';root.dataset.screen=m.screen;root.classList.toggle('reduced',!!m.settings?.reducedMotion);
  shell.inert=!!m.modal;station.hidden=m.screen!=='play';canvas.setAttribute('aria-label',t('Roofstep board. Tap a glowing socket. Use arrows to choose and Enter to swing.','Herní plocha. Klepni na svítící čep. Šipkami vyber a Enterem otoč most.'));
  layer.innerHTML=m.screen==='play'?gameHud(m,t):m.screen==='map'?mapScreen(m,t,d):m.screen==='result'?result(m,t):m.screen==='stats'?statsPage(m,t):m.screen==='rewards'?rewards(m,t):home(m,t);
  dlg.innerHTML=m.modal?(guide?routeGuide(m,t):modal(m,t)):'';
  if(changedScreen){layer.scrollTop=0;root.querySelector('.scroll-page')?.scrollTo(0,0)}
  if(openModal)dlg.querySelector('button')?.focus({preventScroll:true});
  else if(closeModal&&priorFocus)layer.querySelector('[data-action="'+priorFocus+'"]')?.focus({preventScroll:true});
  else if(fa&&!changedScreen){(m.modal?dlg:layer).querySelector('[data-action="'+fa+'"]'+(fv==null?'':'[data-value="'+fv+'"]'))?.focus({preventScroll:true})}
 }
 function click(e){const btn=e.target.closest?.('[data-action]');if(!btn||!root.contains(btn)||btn.disabled)return;let a=btn.dataset.action,v=btn.dataset.value;
  if(a==='district'){d=Number(v);update(m);return}if(a==='guide'||a==='guide-back'){guide=a==='guide';update(m);dlg.querySelector(guide?'[data-action=guide-back]':'[data-action=guide]')?.focus({preventScroll:true});return}
  if(v!=null){if(v==='true'||v==='false')v=v==='true';else if(['level','theme','character'].includes(a))v=Number(v)}
  onAction(a,v);
 }
 function keyboard(e){if(guide&&e.key==='Escape'){e.preventDefault();e.stopPropagation();guide=false;update(m);dlg.querySelector('[data-action=guide]')?.focus();return}if(!m?.modal||e.key!=='Tab')return;const b=[...dlg.querySelectorAll('button:not(:disabled)')];if(!b.length)return;
 if(e.shiftKey&&document.activeElement===b[0]){e.preventDefault();b[b.length-1].focus()}else if(!e.shiftKey&&document.activeElement===b[b.length-1]){e.preventDefault();b[0].focus()}}
 root.addEventListener('click',click);root.addEventListener('keydown',keyboard);
 return {canvas,update,announce(label){live.textContent='';queueMicrotask(()=>{live.textContent=label||''})},destroy(){root.removeEventListener('click',click);root.removeEventListener('keydown',keyboard)}};
}
