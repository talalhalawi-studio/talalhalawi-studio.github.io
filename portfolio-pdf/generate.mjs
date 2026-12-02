import fs from 'node:fs';
import {projects,contact} from '../src/data/projects.js';
import {practice} from '../src/data/practice.js';
import {practiceSlides} from '../src/data/practiceSlides.js';
import {labArchive} from '../src/data/labArchive.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const img=(src,cls='',alt='')=>`<img class="${cls}" src="${src.startsWith('/media/')?'/public'+src:src}" alt="${esc(alt)}">`;
const narrative=JSON.parse(fs.readFileSync(new URL('../src/data/hiddenInfrastructureNarrative.json',import.meta.url)));
const frame=n=>'assets/'+n+'.jpg';
const link=(slug,label='VIEW PROJECT ↗')=>`<a href="https://talalhalawistudio.com/project/${slug}">${label}</a>`;
const para=(text,cls='')=>`<p class="${cls}">${esc(text)}</p>`;
const label=t=>`<span class="mono">${t}</span>`;
let pages=[];
function page(section,body,cls=''){const n=pages.length+1;pages.push(`<section class="page ${cls}" data-section="${section}">${body}<footer><span>TALAL HALAWI / PORTFOLIO 2026</span><span>${section}</span><span>${String(n).padStart(2,'0')} / __TOTAL__</span></footer></section>`)}
const heading=(eyebrow,title)=>`<header>${label(eyebrow)}<h2>${title}</h2></header>`;
const figure=(src,caption,cls='')=>`<figure class="${cls}">${img(src)}<figcaption>${caption}</figcaption></figure>`;
const coverLayouts=JSON.parse(fs.readFileSync(new URL('cover-layouts.json',import.meta.url)));
const hero=(p,src,tag)=>{
 const i=projects.findIndex(item=>item.slug===p.slug), layout=coverLayouts[i];
 const box=r=>`left:${r.left/layout.width*100}%;top:${r.top/layout.height*100}%;width:${r.width/layout.width*100}%;height:${r.height/layout.height*100}%;`;
 const art=layout.art, f=layout.frame;
 page(p.title.toUpperCase(),`${img(frame(['cover-pale','cover-infrastructure','cover-vessel','cover-synth'][i]),'hero-image')}<div class="website-cover-shade"></div><span class="website-project-number" style="${box(layout.number)}font:${esc(layout.number.font)};letter-spacing:${layout.number.letterSpacing}">PROJECT ${['ONE','TWO','THREE','FOUR'][i]}</span><div class="website-title-frame" style="${box(f)}">${img(p.coverTitleImage,'website-title-art')}</div><h1 class="sr-only">${p.title}</h1><style>.hero[data-section="${p.title.toUpperCase()}"] .website-title-art{left:${(art.left-f.left)/f.width*100}%;top:${(art.top-f.top)/f.height*100}%;width:${art.width/f.width*100}%;height:auto;max-width:none;}</style>`, 'hero website-cover website-cover-'+i);
};
function statementPage(project, image) {
 page(project.title.toUpperCase(),`<div class="project-statement-only">${project.introduction.map(t=>para(t,'intro')).join('')}</div>`,'statement-page');
 page(project.title.toUpperCase(),`${img(image,'title-page-image')}`,'title-page');
}
page('VIEW ONLINE',`<div class="online-note"><p>Please view my work online for the complete experience.</p><a href="https://talalhalawistudio.com">talalhalawistudio.com ↗</a></div>`,'online-page');
page('PORTFOLIO',`${img(frame('home'),'cover-image')}<h1 class="cover-name">TALAL HALAWI</h1><a class="cover-url" href="https://talalhalawistudio.com">TALALHALAWISTUDIO.COM ↗</a>`,'cover');
page('ABOUT',`${heading('PROFILE / EINDHOVEN, NETHERLANDS','TALAL HALAWI')}<div class="about-grid">${img('/media/about/talal-halawi.jpg')}<div>${para(practice.about.introduction.toUpperCase(),'lead')}${para('Born and raised in Dubai to a Lebanese family, I grew up navigating different cultural environments, perspectives and ways of living.')}${para('My interest in design began at an early age through graphic design and visual experimentation. Moving to the Netherlands to study at Design Academy Eindhoven marked a shift in my understanding of design.')}${para(practice.about.practice[0])}</div></div>`);
page('PRACTICE',`${heading('PRACTICE / APPROACH','PORTALS & PROVOCATIONS')}<div class="statement">${practiceSlides.map((slide,i)=>`<div>${label('0'+(i+1))}<section>${label(slide.subtitle)}${para(slide.text.toUpperCase())}</section></div>`).join('')}</div>`);
page('SELECTED WORKS',`${heading('INDEX / FOUR PROJECTS','SELECTED WORKS')}<div class="index">${projects.map((p,i)=>`<a href="https://talalhalawistudio.com/project/${p.slug}">${label(p.number)}${img(p.coverPoster)}<div><h3>${p.title.toUpperCase()}</h3>${label(p.coverTags)}</div><span>↗</span></a>`).join('')}</div>`);
const pale=projects[0], hi=projects[1], vessel=projects[2], synth=projects[3];
hero(pale,frame('pale-hero'),'OPEN WORLD GAME / INTERACTIVE INSTALLATION');
statementPage(pale, '/media/the-pale/title-loop-clean.jpg');
page('THE PALE',`${heading('01 / BEHAVIOURAL CAPTURE','GAMEPLAY / PARALLEL SYSTEM')}<div class="parallel-text"><div>${para('Running alongside the game, a parallel system visualises player behaviour, including navigation choices, object collection, machine interactions, problem-solving time and responses to prompts.')}${para('These actions are translated into data points within an expanding network, gradually constructing a behavioural profile of the player.')}</div><div>${para('Unreal Engine and TouchDesigner are connected through OSC (Open Sound Control), enabling communication between the game and its visualisation system.')}${label('UNREAL ENGINE → OSC → TOUCHDESIGNER')}</div></div><div class="paired paired-two"><div class="parallel-column-label gameplay-column-label">${label('GAMEPLAY')}</div><div class="parallel-column-label system-column-label">${label('PARALLEL SYSTEM')}</div>${[1,2].map(row=>`<div class="parallel-pair-row">${img(frame('gameplay-'+row+'-3'))}${img(frame('system-'+row+'-3'))}</div>`).join('')}</div>`);
page('THE PALE',`${heading('01 / ENVIRONMENT ENCOUNTERS','MACHINES / ENVIRONMENT')}<div class="editorial-stills">${figure('/media/the-pale/world/world-01.jpg','MACHINE 01','big')}${figure('/media/the-pale/world/world-02.jpg','MACHINE 02')}${figure('/media/the-pale/world/world-03.jpg','MACHINE 03')}</div>`);
page('THE PALE',`${heading('01 / SPATIAL DOCUMENTATION','INSTALLATION')}${figure(frame('install'),'','installation')}<div class="bottom-link">${link(pale.slug,'VIEW INSTALLATION & MOVING IMAGE ↗')}</div>`);
hero(hi,frame('subsurface'),'INTERACTIVE WEBSITE / REAL-TIME 3D ENVIRONMENTS / NARRATIVE VOICE-OVER');
statementPage(hi, frame('intro-final'));
page('HIDDEN INFRASTRUCTURE',`${heading('02 / VERTICALLY DISTRIBUTED SYSTEM','ORBIT / SURFACE / SUBSURFACE')}<div class="layer-layout"><div class="layer-copy">${para('The experience moves through three connected scales: Orbit, Surface and Subsurface. Each offers another perspective on the material systems that often disappear behind the idea of the digital. Visitors navigate using WASD, following a guiding orb and narrated journey through the environment.')}</div><div class="layers">${['orbit','surface','subsurface'].map((n,i)=>figure(frame(n),`0${i+1} / ${n.toUpperCase()}`)).join('')}</div></div>`);
page('HIDDEN INFRASTRUCTURE',`${heading('02 / VOICE-OVER','NARRATIVE / TRANSCRIPT')}<div class="narrative-full">${narrative.map((t,i)=>para((i===0?'“':'')+t.replace(/\s+/g,' ')+(i===narrative.length-1?'”':''))).join('')}</div>`);
page('HIDDEN INFRASTRUCTURE',`${heading('02 / SPATIAL DOCUMENTATION','INSTALLATION')}<div class="render-pair">${figure('/media/hidden-infrastructure/installation-1.jpg','RENDER')}${figure('/media/hidden-infrastructure/installation-2.jpg','')}</div><div class="bottom-link">${link(hi.slug)}</div>`);
hero(vessel,'/media/buddha/cover-background.jpg','CGI / ANIMATION');
statementPage(vessel, frame('vessel-hero'));
page('VESSEL',`${heading('03 / MOVING-IMAGE SEQUENCE','DESCENT / PASSAGE / THRESHOLD')}<div class="passages">${figure(frame('descent'),'01 / DESCENT')}${figure(frame('passage'),'02 / PASSAGE')}${figure(frame('threshold'),'03 / THRESHOLD')}</div>`);
page('VESSEL',`${heading('03 / SCULPTURAL TRANSFORMATION','STILLNESS → DISINTEGRATION')}<div class="stages">${figure(frame('stillness'),'01 / STILLNESS')}${figure(frame('activation'),'02 / ACTIVATION')}${figure(frame('destruction'),'03 / DISINTEGRATION')}</div><div class="bottom-link">${link(vessel.slug,'EXPERIENCE THE ANIMATION ↗')}</div>`);
hero(synth,'/media/synthbody/cover-corridor.jpg','2D GAME / INTERACTIVE FIGMA PROTOTYPE');
statementPage(synth, '/media/synthbody/introduction-loop-web.jpg');
page('SYNTHBODY.EXE',`${heading('04 / INTERACTIVE ENVIRONMENTS','CONSTRUCTING IDENTITY')}<span class="mono environment-label">ENVIRONMENT</span><div class="environment-strips">${[0,1].map(row=>`<div>${Array.from({length:3},(_,i)=>img('/media/synthbody/camera-scene-'+String(row*3+i+1).padStart(2,'0')+'-web.jpg')).join('')}</div>`).join('')}</div><div class="bottom-link">${link(synth.slug,'VIEW GAMEPLAY SEQUENCES ↗')}</div>`);
page('SYNTHBODY.EXE',`${heading('04 / WORLD NARRATIVE','NARRATIVE')}<div class="poem">${img('/media/synthbody/narrative.png')}</div><div class="bottom-link">${link(synth.slug)}</div>`);
page('SYNTHBODY.EXE',`${heading('04 / GAMEPLAY INTERFACES','MEMORY / EMOTION / BODY')}<div class="synth-grid">${[['loop-3-trimmed-web','DREAMSTREAM'],['loop-4-web','EMOTIONCHIP'],['modscrap-web','MODSCRAP'],['loop-5-web','NEUROMARKET']].map(([file,name])=>figure('/media/synthbody/'+file+'.jpg',name)).join('')}</div><div class="bottom-link">${link(synth.slug,'VIEW ANIMATED INTERFACES ↗')}</div>`);
page('LAB',`${heading('EXPERIMENTS / STUDIES','LAB')}<div class="lab-grid lab-eight">${[0,1,2,3,4,5,6,8].map(i=>{const l=labArchive[i];return figure(l.poster||l.src,l.label+'<span>'+l.tags.join(' / ')+'</span>')}).join('')}</div><div class="bottom-link"><a href="https://talalhalawistudio.com/lab">EXPLORE THE LAB ↗</a></div>`);
page('PRACTICE / TOOLKIT',`${heading('METHODS / MEDIUMS','AREAS OF PRACTICE')}<div class="skills"><div><h3>PRACTICE</h3><p>World-building<br>3D environments & CGI<br>Interactive experiences<br>Real-time technology<br>Writing & storytelling<br>Graphic design<br>3D modelling<br>Animation<br>Video editing<br>Creative coding</p></div><div><h3>TOOLS</h3><p>Unreal Engine<br>TouchDesigner<br>Blender<br>Three.js<br>p5.js<br>Figma<br>Rhino<br>AutoCAD</p></div><div><div class="skills-heading-spacer" aria-hidden="true"></div><p>Adobe Premiere Pro<br>Adobe After Effects<br>Ableton Live<br>Adobe Photoshop<br>Visual Studio Code<br>OpenAI<br>Anthropic</p></div></div>`);
page('CONTACT',`<div class="contact-top"><span class="mono">GET IN TOUCH</span><span class="mono">EINDHOVEN, NETHERLANDS</span></div><h2 class="contact-title">CONTACT</h2><p class="contact-opportunities mono">OPEN TO INTERNSHIPS, COLLABORATIONS AND CREATIVE OPPORTUNITIES.</p><div class="contact-details"><div><span class="mono">EMAIL</span><a href="mailto:${contact.email}">${contact.email}</a></div><div><span class="mono">WEBSITE</span><a href="https://talalhalawistudio.com">talalhalawistudio.com</a></div><div><span class="mono">INSTAGRAM</span><a href="${contact.instagram}">@${contact.instagramHandle}</a></div></div>`,'contact-page');

fs.writeFileSync(new URL('portfolio.html',import.meta.url),`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Talal Halawi — Portfolio 2026</title><link rel="stylesheet" href="print.css"></head><body>${pages.join('\n').replaceAll('__TOTAL__', String(pages.length).padStart(2,'0'))}</body></html>`);
console.log('Generated',pages.length,'editorial pages');
