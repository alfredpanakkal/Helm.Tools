(() => {
  'use strict';
  if (document.getElementById('helmNavCalculators')) return;

  const $ = (id) => document.getElementById(id);
  const rad = d => d * Math.PI / 180;
  const deg = r => r * 180 / Math.PI;
  const norm = d => ((d % 360) + 360) % 360;
  const fmt = (n, digits=2) => Number(n).toFixed(digits);
  const num = id => {
    const raw = $(id)?.value.trim() ?? '';
    const value = Number(raw);
    if (raw === '' || !Number.isFinite(value)) throw new Error('Enter valid values in all required fields.');
    return value;
  };
  const input = (id,label,value,step='any') => '<div class="input-group"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="number" step="'+step+'" value="'+value+'" inputmode="decimal"></div>';
  const select = (id,label,options) => '<div class="input-group"><label for="'+id+'">'+label+'</label><select id="'+id+'">'+options.map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join('')+'</select></div>';
  const panel = (title,body) => '<section class="card"><h3 class="section-title">'+title+'</h3>'+body+'</section>';
  const detailed = (given,find,formula,steps,assumptions,refs) =>
    '<details class="card nav-detail"><summary>Detailed Calculation</summary><div class="nav-trace">'+
    '<p><b>Given:</b> '+given+'</p><p><b>Find:</b> '+find+'</p><p><b>Formula:</b> <code>'+formula+'</code></p>'+
    '<p><b>Substitution and steps:</b></p><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+
    '<p><b>Result:</b> Same as the result above.</p><p><b>Assumptions / limitations:</b> '+assumptions+'</p>'+
    '<p><b>References:</b> '+refs+'</p></div></details>';
  const refs = {
    route:'NGA, The American Practical Navigator (Bowditch), Vol. II (2024), §§902–903, 913; Karney, “Algorithms for geodesics,” Journal of Geodesy 87 (2013), DOI 10.1007/s00190-012-0578-z. Spherical great-circle and rhumb-line modes are distinct from the WGS-84 ellipsoidal inverse.',
    current:'NGA, The American Practical Navigator (Bowditch), Vol. I (2019), §908; U.S. Coast Guard Auxiliary, Advanced Coastal Navigation, 4th ed. (2002), Ch. 7. Current set is the direction TOWARDS which water flows.',
    wheel:'D.J. House, Ship Handling: Theory and Practice (2007), pp. 56–57; U.S. Navy NAVEDTRA 14220, Quartermaster 1 & C (1995), Ch. 11. Advance and transfer are ship-specific manoeuvring data.',
    distance:'U.S. Coast Guard Auxiliary, Advanced Coastal Navigation, 4th ed. (2002), Ch. 6, §6-26. Use only the stated relative-bearing and run geometry; this is not a chart-quality fix.'
  };

  function vincenty(lat1,lon1,lat2,lon2) {
    const a=6378137, f=1/298.257223563, b=(1-f)*a;
    const U1=Math.atan((1-f)*Math.tan(rad(lat1))), U2=Math.atan((1-f)*Math.tan(rad(lat2)));
    const L=rad(((lon2-lon1+540)%360)-180); let lambda=L, prev, sinSigma, cosSigma, sigma, sinAlpha, cosSqAlpha, cos2SigmaM;
    let iter=0;
    do {
      const sl=Math.sin(lambda), cl=Math.cos(lambda);
      sinSigma=Math.sqrt((Math.cos(U2)*sl)**2+(Math.cos(U1)*Math.sin(U2)-Math.sin(U1)*Math.cos(U2)*cl)**2);
      if (sinSigma===0) return {distance:0,initial:0,final:0};
      cosSigma=Math.sin(U1)*Math.sin(U2)+Math.cos(U1)*Math.cos(U2)*cl;
      sigma=Math.atan2(sinSigma,cosSigma);
      sinAlpha=Math.cos(U1)*Math.cos(U2)*sl/sinSigma;
      cosSqAlpha=1-sinAlpha*sinAlpha;
      cos2SigmaM=cosSqAlpha===0?0:cosSigma-2*Math.sin(U1)*Math.sin(U2)/cosSqAlpha;
      const C=f/16*cosSqAlpha*(4+f*(4-3*cosSqAlpha));
      prev=lambda;
      lambda=L+(1-C)*f*sinAlpha*(sigma+C*sinSigma*(cos2SigmaM+C*cosSigma*(-1+2*cos2SigmaM*cos2SigmaM)));
    } while(Math.abs(lambda-prev)>1e-12 && ++iter<200);
    if(iter>=200) throw new Error('Vincenty inverse did not converge for this near-antipodal geometry. Use another route method or split the route.');
    const uSq=cosSqAlpha*(a*a-b*b)/(b*b);
    const A=1+uSq/16384*(4096+uSq*(-768+uSq*(320-175*uSq)));
    const B=uSq/1024*(256+uSq*(-128+uSq*(74-47*uSq)));
    const dSigma=B*sinSigma*(cos2SigmaM+B/4*(cosSigma*(-1+2*cos2SigmaM**2)-B/6*cos2SigmaM*(-3+4*sinSigma**2)*(-3+4*cos2SigmaM**2)));
    const distance=b*A*(sigma-dSigma);
    const initial=Math.atan2(Math.cos(U2)*Math.sin(lambda),Math.cos(U1)*Math.sin(U2)-Math.sin(U1)*Math.cos(U2)*Math.cos(lambda));
    const final=Math.atan2(Math.cos(U1)*Math.sin(lambda),-Math.sin(U1)*Math.cos(U2)+Math.cos(U1)*Math.sin(U2)*Math.cos(lambda));
    return {distance,initial:norm(deg(initial)),final:norm(deg(final))};
  }
  function routeCalc() {
    const lat1=num('navLat1'),lon1=num('navLon1'),lat2=num('navLat2'),lon2=num('navLon2');
    if(Math.abs(lat1)>90||Math.abs(lat2)>90||Math.abs(lon1)>180||Math.abs(lon2)>180) throw new Error('Latitude must be within ±90° and longitude within ±180°.');
    const mode=$('navRouteMode').value;
    const p1=rad(lat1),p2=rad(lat2),dl=rad(((lon2-lon1+540)%360)-180),dp=p2-p1;
    let d,b1,b2,formula,steps;
    if(mode==='wgs84') {
      const r=vincenty(lat1,lon1,lat2,lon2); d=r.distance/1852;b1=r.initial;b2=r.final;formula='Vincenty ellipsoidal inverse (WGS-84)';
      steps=['Solve the reduced latitudes on the WGS-84 ellipsoid.','Iterate longitude difference to convergence.','Apply ellipsoidal series corrections; distance = '+fmt(r.distance)+' m.'];
    } else if(mode==='rhumb') {
      const dPsi=Math.log(Math.tan(Math.PI/4+p2/2)/Math.tan(Math.PI/4+p1/2));
      const q=Math.abs(dPsi)>1e-12?dp/dPsi:Math.cos(p1);
      const delta=Math.sqrt(dp*dp+q*q*dl*dl);
      d=6371008.8*delta/1852;b1=norm(deg(Math.atan2(dl,dPsi)));b2=b1;formula='δ = √(Δφ² + q²Δλ²), q = Δφ/Δψ (spherical rhumb line)';
      steps=['Δφ = '+fmt(deg(dp),5)+'°; Δλ = '+fmt(deg(dl),5)+'°.','q = '+fmt(q,6)+'.','Distance = R × δ = '+fmt(d)+' NM; constant rhumb bearing = '+fmt(b1)+'°.'];
      if(Math.abs(lat1)===90||Math.abs(lat2)===90) throw new Error('Rhumb-line calculation is undefined at a pole.');
    } else {
      const y=Math.sin(dl)*Math.cos(p2),x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
      const central=Math.atan2(Math.sqrt(x*x+y*y),Math.sin(p1)*Math.sin(p2)+Math.cos(p1)*Math.cos(p2)*Math.cos(dl));
      d=6371008.8*central/1852;b1=norm(deg(Math.atan2(y,x)));
      const yf=-Math.sin(dl)*Math.cos(p1),xf=Math.cos(p2)*Math.sin(p1)-Math.sin(p2)*Math.cos(p1)*Math.cos(dl);
      b2=norm(deg(Math.atan2(yf,xf))+180);
      formula='σ = atan2(|u₁ × u₂|, u₁ · u₂); distance = Rσ';
      steps=['Calculate the central angle σ = '+fmt(deg(central),6)+'°.','Distance = mean Earth radius × σ = '+fmt(d)+' NM.','Initial great-circle bearing = '+fmt(b1)+'°; final bearing = '+fmt(b2)+'°.'];
    }
    $('navResult').innerHTML='<b>'+fmt(d)+' NM</b><div class="nav-subresult">Initial bearing '+fmt(b1)+'° · Final bearing '+fmt(b2)+'°</div>';
    $('navTrace').innerHTML=detailed(lat1+'°, '+lon1+'° to '+lat2+'°, '+lon2+'°','Distance and initial/final true bearing',formula,steps,'Spherical/ellipsoidal model as selected. Great-circle and rhumb-line values use a mean spherical Earth; WGS-84 uses Vincenty and may not converge near antipodes.',refs.route);
  }
  function currentCalc() {
    const mode=$('navCurrentMode').value, track=norm(num('navTrack')),speed=num('navStw'),set=norm(num('navSet')),drift=num('navDrift');
    if(speed<=0||drift<0) throw new Error('STW must be greater than zero and current drift cannot be negative.');
    const a=rad(set-track),cross=drift*Math.sin(a),along=drift*Math.cos(a);
    let course,sog,formula,steps;
    if(mode==='cts') {
      if(Math.abs(cross)>=speed) throw new Error('No feasible course to steer: cross-track current equals or exceeds vessel speed through water.');
      const correction=deg(Math.asin(-cross/speed));
      course=norm(track+correction);sog=Math.sqrt(speed*speed-cross*cross)+along;
      if(sog<=0) throw new Error('The resulting speed of advance is zero or astern.');
      formula='θ = asin(−Vcross / STW); SOA = √(STW² − Vcross²) + Valong';
      steps=['Current cross-track component = '+fmt(cross)+' kn; along-track component = '+fmt(along)+' kn.','Heading correction = '+fmt(correction)+'°; course to steer = '+fmt(course)+'°.','Speed of advance = '+fmt(sog)+' kn.'];
    } else {
      const vx=speed*Math.sin(rad(track))+drift*Math.sin(rad(set));
      const vy=speed*Math.cos(rad(track))+drift*Math.cos(rad(set));
      sog=Math.hypot(vx,vy);course=norm(deg(Math.atan2(vx,vy)));
      formula='Vground = Vship + Vcurrent (vector addition)';
      steps=['Ship velocity components: east '+fmt(speed*Math.sin(rad(track)))+' kn; north '+fmt(speed*Math.cos(rad(track)))+' kn.','Current components: east '+fmt(drift*Math.sin(rad(set)))+' kn; north '+fmt(drift*Math.cos(rad(set)))+' kn.','Resultant course made good = '+fmt(course)+'°; speed over ground = '+fmt(sog)+' kn.'];
    }
    $('navResult').innerHTML='<b>'+fmt(course)+'°</b><div class="nav-subresult">'+(mode==='cts'?'Course to steer · ':'Course made good · ')+fmt(sog)+' kn '+(mode==='cts'?'speed of advance':'speed over ground')+'</div>';
    $('navTrace').innerHTML=detailed('Track/course '+track+'°, STW '+speed+' kn, current set '+set+'° towards, drift '+drift+' kn',mode==='cts'?'Course to steer and speed of advance':'Course made good and speed over ground',formula,steps,'True directions; current set is direction towards which water flows. No magnetic conversion, leeway or environmental corrections.',refs.current);
  }
  function wheelCalc() {
    const mode=$('navWheelMode').value,course=norm(num('navWheelCourse')),next=norm(num('navWheelNext'));
    let delta=((next-course+540)%360)-180;
    if(Math.abs(delta)<1e-8) throw new Error('Enter a different next course.');
    let distance,formula,steps,limitation;
    if(mode==='radius') {
      const radius=num('navWheelRadius');if(radius<=0) throw new Error('Turning radius must be greater than zero.');
      distance=radius*Math.tan(rad(Math.abs(delta)/2));
      formula='Tangent distance = R × tan(|course alteration| / 2)';
      steps=['Course alteration = '+fmt(Math.abs(delta))+'°.','Tangent distance = '+fmt(radius)+' × tan('+fmt(Math.abs(delta)/2)+'°).','Idealised wheel-over distance = '+fmt(distance)+' NM before the waypoint.'];
      limitation='Approximate estimate — not vessel-specific. Assumes a constant-radius planar turn; excludes ship response, speed effects, wind, current, bank effect and rudder dynamics.';
    } else {
      distance=num('navWheelAdvance');if(distance<=0) throw new Error('Enter positive ship-specific advance from approved manoeuvring data.');
      const transfer=num('navWheelTransfer');if(transfer<0) throw new Error('Transfer cannot be negative.');
      formula='Use supplied ship-specific advance to locate wheel-over distance; transfer is displayed as a cross-check, not substituted for advance.';
      steps=['Supplied advance = '+fmt(distance)+' NM.','Supplied transfer = '+fmt(transfer)+' NM.','Wheel-over point is '+fmt(distance)+' NM before the waypoint on the inbound track.'];
      limitation='Uses user-supplied ship-specific manoeuvring particulars. Confirm speed, loading, environmental conditions and turn direction match the approved source.';
    }
    $('navResult').innerHTML='<b>'+fmt(distance)+' NM</b><div class="nav-subresult">Wheel-over distance · '+(delta>0?'Starboard':'Port')+' alteration ('+fmt(Math.abs(delta))+'°)</div>';
    $('navTrace').innerHTML=detailed('Present course '+course+'°, next course '+next+'°, alteration '+fmt(Math.abs(delta))+'°', 'Distance before waypoint to commence alteration',formula,steps,limitation,refs.wheel);
  }
  function distanceCalc() {
    const run=num('navRun'),b1=num('navBearing1'),b2=num('navBearing2');
    if(run<=0) throw new Error('Distance run must be greater than zero.');
    if(b1<=0||b1>=180||b2<=0||b2>=180) throw new Error('Enter both relative bearings between 0° and 180° on the same side of the vessel track.');
    if(b2<=b1) throw new Error('Second relative bearing must be greater than the first bearing for this running-fix geometry.');
    const den=Math.sin(rad(b2-b1));
    if(Math.abs(den)<1e-8) throw new Error('Bearing geometry is near-parallel and cannot produce a stable result.');
    const off=run*Math.sin(rad(b1))*Math.sin(rad(b2))/den;
    if(!Number.isFinite(off)||off<=0) throw new Error('The observations do not produce a valid positive distance off.');
    const abeam=run*Math.sin(rad(b2))*Math.cos(rad(b1))/Math.sin(rad(b2-b1));
    $('navResult').innerHTML='<b>'+fmt(off)+' NM</b><div class="nav-subresult">Distance off at second bearing · abeam distance '+fmt(abeam)+' NM</div>';
    $('navTrace').innerHTML=detailed('Run '+run+' NM; first relative bearing '+b1+'°; second relative bearing '+b2+'°','Distance off at the second observation', 'D = run × sin(B1) × sin(B2) / sin(B2 − B1)', ['D = '+run+' × sin('+b1+'°) × sin('+b2+'°) / sin('+(b2-b1)+'°).','Distance off = '+fmt(off)+' NM.','Distance run to abeam = run × sin(B2) × cos(B1) / sin(B2 − B1) = '+fmt(abeam)+' NM.'],'Assumes a fixed object, straight constant course between observations, known distance run and relative bearings measured consistently from the bow. Not a chart-quality fix.',refs.distance);
  }

  const definitions = [
    {id:'route',name:'Route Calculator',desc:'Direct, rhumb line & great circle',icon:'⌁',screen:()=>[
      select('navRouteMode','Route method',[['wgs84','Direct / WGS-84'],['rhumb','Rhumb Line'],['gc','Great Circle']]),
      '<div class="input-row">'+input('navLat1','Departure latitude (°)', '25.2866')+input('navLon1','Departure longitude (°)','51.5333')+'</div>',
      '<div class="input-row">'+input('navLat2','Destination latitude (°)','26.2285')+input('navLon2','Destination longitude (°)','50.5860')+'</div>'].join(''),calc:routeCalc},
    {id:'current',name:'Course to Steer',desc:'Current vector solutions',icon:'↗',screen:()=>[
      select('navCurrentMode','Calculation mode',[['cts','Course to steer from desired track'],['cmg','Course made good from course steered']]),
      '<div class="input-row">'+input('navTrack','Desired track / ship course (°)','090')+input('navStw','Speed through water (kn)','12')+'</div>',
      '<div class="input-row">'+input('navSet','Current set — towards (°)','170')+input('navDrift','Current drift (kn)','2.5')+'</div>'].join(''),calc:currentCalc},
    {id:'wheel','name':'Wheel-Over Point',desc:'Turn planning estimate',icon:'⤴',screen:()=>[
      select('navWheelMode','Method',[['radius','Approximate radius estimate'],['ship','Ship-specific advance / transfer']]),
      '<div class="input-row">'+input('navWheelCourse','Present course (°)','090')+input('navWheelNext','Next course (°)','000')+'</div>',
      '<div id="navRadiusFields">'+input('navWheelRadius','Idealised turning radius (NM)','0.5')+'</div>',
      '<div id="navShipFields" hidden>'+input('navWheelAdvance','Approved advance (NM)','0.8')+input('navWheelTransfer','Approved transfer (NM)','0.4')+'</div>'].join(''),calc:wheelCalc},
    {id:'distance',name:'Distance Off',desc:'Two-bearing running fix',icon:'⌖',screen:()=>[
      '<div class="input-row">'+input('navRun','Distance run between bearings (NM)','2')+input('navBearing1','First relative bearing (°)','30')+'</div>',
      input('navBearing2','Second relative bearing (°)','60')].join(''),calc:distanceCalc}
  ];

  const style=document.createElement('style');
  style.textContent='.nav-detail summary{min-height:44px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;color:var(--text-bright);font-weight:650;list-style:none}.nav-detail summary::-webkit-details-marker{display:none}.nav-detail summary:after{content:"+";color:var(--accent-light);font-size:20px}.nav-detail[open] summary:after{content:"−"}.nav-trace{padding-top:12px;color:var(--text-muted);font-size:14px;line-height:1.6;overflow-wrap:anywhere}.nav-trace p{margin:0 0 10px}.nav-trace code{white-space:normal;color:var(--accent-light)}.nav-trace ol{padding-left:22px;margin:4px 0 12px}.nav-result{font-size:20px;color:var(--text-bright);font-variant-numeric:tabular-nums}.nav-subresult{margin-top:5px;color:var(--text-muted);font-size:13px;font-weight:500}.nav-notice{min-height:20px;color:var(--warning-color);font-size:13px;margin-top:8px}.nav-back{width:100%;min-height:44px;margin-bottom:12px;border:1px solid var(--border-color);border-radius:7px;background:transparent;color:var(--text-main);font:inherit}.nav-screen .card{margin-bottom:12px}';
  document.head.appendChild(style);

  const home=document.querySelector('.home-screen');
  const main=document.querySelector('main');
  if(!home||!main) return;
  const catalogue=home.querySelector('.tool-catalogue');
  if(catalogue) {
    const section=document.createElement('section');
    section.className='tool-section';
    section.innerHTML='<div class="tool-section-header"><h2>Navigation</h2><span class="tool-count">4 tools</span></div><div class="calculator-grid" id="helmNavGrid"></div>';
    catalogue.appendChild(section);
    definitions.forEach(d=>{
      const entry=document.createElement('div');entry.className='tool-entry';
      entry.innerHTML='<div class="tool-entry-main"><button type="button" class="calc-card" aria-label="Open '+d.name+'"><span class="calc-icon">'+d.icon+'</span><span class="calc-name">'+d.name+'</span><span class="calc-desc">'+d.desc+'</span></button></div>';
      entry.querySelector('button').addEventListener('click',()=>open(d));
      $('helmNavGrid').appendChild(entry);
    });
  }
  const screen=document.createElement('section');
  screen.id='helmNavCalculators';screen.className='calc-screen nav-screen';
  main.appendChild(screen);
  let current=null;
  function open(d) {
    current=d;home.hidden=true;
    document.querySelectorAll('.calc-screen').forEach(s=>s.classList.remove('active'));
    screen.classList.add('active');
    const title=$('headerTitle');if(title)title.textContent=d.name;
    screen.innerHTML='<button class="nav-back" type="button">← Back to calculators</button><h2 class="screen-heading">'+d.name+'</h2>'+
      panel('Inputs',d.screen())+panel('Result','<div id="navResult" class="nav-result">—</div><p id="navNotice" class="nav-notice" role="status"></p><button type="button" class="btn-primary" id="navCalculate">Calculate</button>')+
      '<div id="navTrace"></div>';
    screen.querySelector('.nav-back').addEventListener('click',back);
    $('navCalculate').addEventListener('click',()=>{try{d.calc();$('navNotice').textContent='';}catch(e){$('navResult').textContent='—';$('navTrace').innerHTML='';$('navNotice').textContent=e.message;}});
    if(d.id==='wheel') $('navWheelMode').addEventListener('change',()=>{ $('navRadiusFields').hidden=$('navWheelMode').value!=='radius';$('navShipFields').hidden=$('navWheelMode').value!=='ship';});
    if(d.id==='route') $('navRouteMode').addEventListener('change',()=>{});
    screen.querySelectorAll('input,select').forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter')$('navCalculate').click();}));
    window.scrollTo(0,0);
  }
  function back() {
    screen.classList.remove('active');home.hidden=false;current=null;
    const title=$('headerTitle');if(title)title.textContent='Helm Tools';
    window.scrollTo(0,0);
  }
})();