// Volti da vicino: luce che attraversa la pelle, ombre nelle pieghe, pori e labbra, occhi umidi, capelli lucidi a ciocche. Vale per chi passeggia e per chi gioca.
const VOLTI = {};
{
VOLTI.punte = () => K.HD < 2 && K.ALTO; // sul telefono i capelli sfumano con l'antialias dello schermo
// quanta luce arriva in ogni punto del corpo, calcolata prima per ogni persona
let tutti; const V = window.V_FILE || ''; VOLTI.cavo = async (id, nuovo, n) => { let d = null; try { if (nuovo) { const r = await fetch('personaggi/' + id + '-o.bin' + V); if (r.ok) d = new Uint8Array(await r.arrayBuffer()); } else { tutti = tutti || fetch('umani/cavo.bin' + V).then(r => r.arrayBuffer()).then(b => { const l = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))); return k => { const e = h.a[k]; return e && new Uint8Array(b, 4 + l + e[1], e[2]); }; }); d = (await tutti)(id); } } catch (e) { tutti = null; } return d && d.length === n ? d : new Uint8Array(n).fill(235); };
VOLTI.vPars = 'attribute float ao; varying float vAo;\n'; VOLTI.vMain = '\n vAo=ao;';
VOLTI.pars = `varying float vAo; vec3 gTv=vec3(0.); float gPe=0.,gCa=0.,gOc=0.,gGr=0.,gAl=1.,gLa=0.,gSt=0.; vec2 gBu=vec2(0.),gTe=vec2(0.);
float pH(vec2 p){ p=fract(p*vec2(123.34,456.21)+.137); p+=dot(p,p+45.32); return fract(p.x*p.y); } float pN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(pH(i),pH(i+vec2(1,0)),f.x),mix(pH(i+vec2(0,1)),pH(i+vec2(1,1)),f.x),f.y); }
#define LUM(c) dot((c),vec3(.3,.59,.11))
`;
// dopo il colore: zone del volto, grana e pori. lu(q) legge la foto del volto, q in unità del volto
// la trama della stoffa, a fili incrociati: altezza da 0 a 1
VOLTI.trama = `float stof(vec2 w){ vec2 c=floor(w),f=fract(w)-.5; float d=step(.5,fract((c.x+c.y)*.5)); vec2 g=d>.5?f:f.yx; return sqrt(max(0.,1.-g.x*g.x*3.6))*(.72+.28*cos(g.y*3.1416))*(.86+.28*pH(c+.37)); }\n`;
VOLTI.pars += VOLTI.trama;
VOLTI.colore = lu => `
 { float zo=vMapUv.x; vec2 qu=vec2(vMapUv.x*2.5,vMapUv.y); float px=max(length(dFdx(qu)),length(dFdy(qu)));
  if(zo>.8){ /* ciocche: stesso tono dei capelli dipinti sulla testa, senza punte nere */ vec3 rf=textureLod(map,vec2(.49,.13),4.).rgb; float lm=LUM(textureLod(map,vMapUv,4.).rgb)+.004, k=clamp(LUM(rf)/lm,.7,3.2); tx.rgb*=mix(1.,k,.62); tx.rgb=mix(tx.rgb,rf*(.42+.75*pN(vec2(qu.x*700.,qu.y*26.))),smoothstep(.75,.2,lm/(LUM(rf)+.004))*.8); { float l1=LUM(tx.rgb),m1=LUM(rf)*(.50+.45*pN(vec2(qu.x*820.,qu.y*22.))); tx.rgb=mix(tx.rgb,rf*m1/(LUM(rf)+.004),smoothstep(m1,m1*.45,l1)); } }
  else { /* la fotografia si legge meglio: il segno fine torna fuori, senza aloni */ float lf=max(1.,log2(max(px*2048.,1.))+2.4), lb=LUM(textureLod(map,vMapUv,lf).rgb)+.002, l0=LUM(tx.rgb); tx.rgb*=clamp(1.+.55*(l0/lb-1.),.72,1.3); }
  float lt=LUM(tx.rgb), rs=LUM(textureLod(map,vec2(.6,.19),4.).rgb)+.002, cu=zo>.4&&zo<.8?smoothstep(.60,.34,lt/rs)*step(vMapUv.y,.52)*smoothstep(.9,1.15,length((vec2(qu.x-1.5,vMapUv.y-.34))/vec2(.19,.23))):0.;
  gCa=zo>.8?1.:zo>.4?smoothstep(.055,.018,lt)*step(vMapUv.y,.62):0.; gOc=step(.474,zo)*step(zo,.546)*step(.84,vMapUv.y); gPe*=1.-gCa; gPe*=1.-.85*cu; { float mx=max(tx.r,max(tx.g,tx.b)), sa=(mx-min(tx.r,min(tx.g,tx.b)))/max(mx,.001); gPe*=1.-(1.-smoothstep(.06,.17,sa))*smoothstep(.05,.14,lt)*(1.-gOc); }
  float vis=step(.4,zo)*step(zo,.8)*step(vMapUv.y,.8), vi=(1.-smoothstep(.0006,.0020,px))*vis*gPe;
  gLa=vis*gPe*smoothstep(1.75,2.5,tx.r/max(tx.g,.01))*smoothstep(.06,.12,tx.r);
  if(vi>.01){ vec2 q=qu-vec2(1.,0.); const float e=.0011; float a=${lu('q')},b=${lu('q+vec2(e,0.)')},c=${lu('q+vec2(0.,e)')},b2=${lu('q-vec2(e,0.)')},c2=${lu('q-vec2(0.,e)')}; gBu=clamp(vec2(b-b2,c-c2)/(a+.06),-.35,.35)*vi; }
  float vp=(1.-smoothstep(.0006,.0022,px))*gPe*(1.-gOc); if(vp>.01){ float g=pN(qu*760.)*.6+pN(qu*330.)*.4; tx.rgb*=1.+(g-.5)*.17*vp; gGr=(g-.5)*vp; /* pori: piccole fossette che spezzano il lucido */ vec2 w=qu*vec2(560.,520.); const float e=.35; float a=pN(w),b=pN(w+vec2(e,0.)),c=pN(w+vec2(0.,e)); gTe=vec2(b-a,c-a)*vp*1.15; tx.rgb*=1.-.10*smoothstep(.62,.9,a)*vp; }
  /* stoffa: fili veri da vicino, che sfumano prima di sfarfallare */ float vs=(1.-smoothstep(.00045,.00125,px))*(1.-gPe)*step(zo,.4); if(vs>.01){ vec2 w=qu*1050.; const float e=.3; float fi=1.-smoothstep(.0002,.0006,px), a=stof(w),b=stof(w+vec2(e,0.)),c=stof(w+vec2(0.,e)); gTe=vec2(b-a,c-a)*fi*1.4; tx.rgb*=1.+(a-.72)*.36*fi; /* fiammature del filo, irregolari */ float f1=pN(qu*vec2(1150.,60.)),f2=pN(qu*vec2(60.,1150.)),f3=pN(qu*240.); tx.rgb*=1.+((f1+f2-1.)*.13+(f3-.5)*.07)*vs; gTe+=vec2(f1-.5,f2-.5)*.22*vs; } gSt=(1.-gPe)*step(zo,.4);
  float vc=(1.-smoothstep(.0007,.0028,px))*gCa; if(vc>.01){ float c=pN(vec2(qu.x*620.,qu.y*24.)); tx.rgb=tx.rgb*(1.+(c-.45)*.8*vc); } tx.rgb+=vec3(.016,.0125,.010)*gCa;
  tx.rgb=mix(tx.rgb,mix(vec3(LUM(tx.rgb)),tx.rgb,.80)*vec3(.97,1.,1.10),gPe*(1.-gOc)*(1.-gLa*.6));
  if(gOc>.5){ float d=length(qu-vec2(1.2640,.9306))/.0172; float bi=smoothstep(.95,1.25,d); tx.rgb*=mix(vec3(1.),vec3(.80,.73,.70),bi); tx.rgb*=1.-.55*smoothstep(.72,.98,d)*(1.-bi); tx.rgb=mix(tx.rgb,tx.rgb*1.45,(1.-smoothstep(.35,.9,d))*smoothstep(.02,.1,lt)); } }`;
VOLTI.normale = `
 if(gCa>.5&&vMapUv.x>.8) { vec3 nU=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), nW=normalize(vViewPosition), nN=nonPerturbedNormal; nN*=dot(nN,nU+nW*.5)<0.?-1.:1.; normal=normalize(nN*.7+nU*.6+nW*.4); }
 if(gOc>.5) normal=nonPerturbedNormal;
 { vec3 q1=dFdx(-vViewPosition),q2=dFdy(-vViewPosition); vec2 s1=dFdx(vMapUv),s2=dFdy(vMapUv); float dt=s1.x*s2.y-s1.y*s2.x, sg=dt<0.?-1.:1.; vec3 tU=(q1*s2.y-q2*s1.y)*sg, tV=(q2*s1.x-q1*s2.x)*sg; tU*=inversesqrt(max(dot(tU,tU),1e-12)); tV*=inversesqrt(max(dot(tV,tV),1e-12)); gTv=tV;
  if(gPe>.2) normal=normalize(normal-(tU*gBu.x+tV*gBu.y)*1.9); normal=normalize(normal-(tU*gTe.x+tV*gTe.y)*.62); }`;
VOLTI.ruvido = 'gOc>.5?.07:mix(mix(.87,.47+gGr*.8-gLa*.16,gPe),.85,gCa)';
// dopo le luci: la pelle si accende di rosso dove la luce gira, i capelli hanno due riflessi, le pieghe restano in ombra
VOLTI.luce = `
{ vec3 V0=normalize(vViewPosition), su=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float ao=gOc>.5?clamp(vAo*1.5+.12,0.,1.):mix(.16,1.,vAo); ao=mix(ao,max(ao,.55+.35*vAo),gCa); if(vMapUv.x>.8) ao=max(ao,.72); vec3 Am=ambientLightColor;
#if NUM_HEMI_LIGHTS > 0
 Am+=hemisphereLights[0].skyColor;
#endif
#if NUM_DIR_LIGHTS > 0
 vec3 L0=directionalLights[0].direction, C0=directionalLights[0].color; float so=1.;
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 if(receiveShadow) so=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
 #endif
 if(vMapUv.x>.8) so=max(so,.6); if(gPe>.3&&gOc<.5){ float a=dot(normal,L0),g=dot(nonPerturbedNormal,L0); vec3 w=vec3(.30,.11,.05), nd=vec3(mix(a,g,.75),mix(a,g,.35),a), pr=pow(clamp((nd+w)/(1.+w),0.,1.),vec3(1.)+w*1.6); reflectedLight.directDiffuse+=BRDF_Lambert(material.diffuseColor)*C0*(pr-max(a,0.))*so*gPe*vec3(1.05,.92,.9);
  float co=pow(saturate(dot(V0,-L0)),4.)*(1.-saturate(dot(nonPerturbedNormal,V0))); reflectedLight.directDiffuse+=material.diffuseColor*C0*vec3(.55,.14,.07)*co*so*.5*gPe; }
 if(gCa>.05){ float st=pN(vec2(vMapUv.x*900.,vMapUv.y*30.))-.5; vec3 T1=normalize(gTv+normal*(.12+st*.5)),T2=normalize(gTv-normal*(.10-st*.5)); vec3 H=normalize(L0+V0),H2=normalize(su+V0); float d1=dot(T1,H),d2=dot(T2,H),d3=dot(T1,H2); float lu=saturate(dot(normal,L0)*.65+.42)*so; vec3 ti=sqrt(material.diffuseColor+.0004);
  reflectedLight.directDiffuse+=BRDF_Lambert(material.diffuseColor)*C0*max(lu-saturate(dot(normal,L0)),0.)*gCa;
  reflectedLight.directSpecular*=1.-.8*gCa; reflectedLight.directSpecular+=C0*gCa*lu*(vec3(.042,.039,.035)*pow(max(1.-d1*d1,0.),34.)+ti*.17*pow(max(1.-d2*d2,0.),14.)); reflectedLight.indirectSpecular+=Am*gCa*(ti*.5+.02)*.38*pow(max(1.-d3*d3,0.),14.)*ao; }
#endif
 if(gOc>.5){ vec3 r=reflect(-V0,nonPerturbedNormal); float sk=smoothstep(.12,.55,dot(r,su)), bo=.04+.5*pow(1.-saturate(dot(V0,nonPerturbedNormal)),4.); reflectedLight.indirectSpecular+=Am*sk*bo*2.2;
 #if NUM_DIR_LIGHTS > 0
  float gl=pow(saturate(dot(r,normalize(L0+su*.2))),700.); reflectedLight.directSpecular+=C0*gl*2.5*max(so,.25);
 #endif
 }
 reflectedLight.directSpecular=mix(reflectedLight.directSpecular,min(reflectedLight.directSpecular,vec3(.55)),gPe*(1.-gOc)); { float bo=pow(1.-saturate(dot(normal,V0)),2.6); reflectedLight.indirectDiffuse+=material.diffuseColor*Am*gSt*bo*.22; }
 float sc=smoothstep(.05,.95,ao); vec3 oc=mix(vec3(ao),pow(vec3(max(ao,.001)),vec3(.8,1.25,1.4)),gPe); reflectedLight.indirectDiffuse*=oc; reflectedLight.directDiffuse*=mix(1.,sc,.45); reflectedLight.indirectSpecular*=ao*ao*(1.+.9*gPe); reflectedLight.directSpecular*=mix(1.,sc,.7); }`;
// di notte un velo di luce morbida dalla parte di chi guarda, come il pannello chiaro accanto alla cinepresa: i volti si leggono sempre
VOLTI.fine = s => { LUCE_CITTA.lumina(s); if (LUCE_CITTA.vivi()) s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
if(lN>.35){ vec3 vS=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), vV=normalize(vViewPosition); float vl=pow(saturate(dot(normal,normalize(vV+vS*.55+vec3(.45,0.,0.)))),1.4); reflectedLight.directDiffuse+=material.diffuseColor*vec3(.74,.60,.50)*vl*vAo*smoothstep(.35,1.,lN)*mix(.45,1.,gPe); reflectedLight.directSpecular*=1.-.7*gPe*(1.-gOc); }`); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + (VOLTI.punte() ? 'gl_FragColor.a=gAl;' : '')); };
VOLTI.taglio = () => VOLTI.punte() ? 'if(vMapUv.x>.8){ gAl=clamp((tx.a-.40)/max(fwidth(tx.a),.02)+.5,0.,1.); if(gAl<.05) discard; }' : 'if(vMapUv.x>.8&&tx.a<.38) discard;';
VOLTI.mondo = '(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz+(vec4(normal,0.)*viewMatrix).xyz*.02)';
}
