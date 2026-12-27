import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const rides = [
  { id:'walk', en:'Walking', gu:'ચાલવું', icon:'🚶', speed:0.045 },
  { id:'cycle', en:'Bicycle', gu:'સાયકલ', icon:'🚲', speed:0.085 },
  { id:'segway', en:'Segway', gu:'સેગવે', icon:'🛴', speed:0.095 },
  { id:'scooter', en:'Scooter', gu:'સ્કૂટર', icon:'🛵', speed:0.14 },
  { id:'bike', en:'Motorbike', gu:'બાઈક', icon:'🏍️', speed:0.19 },
  { id:'car', en:'Car', gu:'કાર', icon:'🚗', speed:0.23 },
  { id:'auto', en:'Auto', gu:'ઓટો', icon:'🛺', speed:0.16 },
  { id:'bus', en:'City Bus', gu:'સિટી બસ', icon:'🚌', speed:0.12 }
];

const places = [
  { id:'rann', en:'White Rann', gu:'ધોળાવીર / સફેદ રણ', x:0, z:0, desc:'The endless white salt desert' },
  { id:'kala', en:'Kala Dungar', gu:'કાળો ડુંગર', x:-28, z:-25, desc:'The highest point of Kutch' },
  { id:'road', en:'Road to Heaven', gu:'રોડ ટુ હેવન', x:30, z:-20, desc:'A scenic road across the salt flats' },
  { id:'dholavira', en:'Dholavira', gu:'ધોળાવીરા', x:38, z:28, desc:'Ancient Harappan archaeological site' },
  { id:'mandvi', en:'Mandvi Beach', gu:'માંડવી બીચ', x:-35, z:30, desc:'Golden beach and coastal views' },
  { id:'bhuj', en:'Bhuj', gu:'ભુજ', x:0, z:42, desc:'The cultural heart of Kutch' }
];

function World({ night, ride, selectedPlace, onPosition }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ keys:{}, x:0, z:0, angle:0 });
  const rideRef = useRef(ride);
  const nightRef = useRef(night);
  const placeRef = useRef(selectedPlace);
  useEffect(()=>{ rideRef.current=ride; },[ride]);
  useEffect(()=>{ nightRef.current=night; },[night]);
  useEffect(()=>{ placeRef.current=selectedPlace; },[selectedPlace]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc8e4ef);
    scene.fog = new THREE.Fog(0xc8e4ef, 65, 190);
    const camera = new THREE.PerspectiveCamera(58, mount.clientWidth/mount.clientHeight, 0.1, 500);
    camera.position.set(0, 10, 17);
    const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xeaf6ff, 0x8b806b, 2.0);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffedcf, 2.4);
    sun.position.set(-35, 55, 25); sun.castShadow=true; scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(500,500,80,80),
      new THREE.MeshStandardMaterial({color:0xe8e3d4, roughness:0.95})
    );
    ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

    // Subtle salt-crust patches.
    for(let i=0;i<170;i++){
      const r=1+Math.random()*4;
      const patch=new THREE.Mesh(new THREE.CircleGeometry(r,12),new THREE.MeshStandardMaterial({color:i%3===0?0xf7f4e9:0xd9d4c7,transparent:true,opacity:.32,roughness:1}));
      patch.rotation.x=-Math.PI/2; patch.position.set((Math.random()-.5)*180,.015,(Math.random()-.5)*180); scene.add(patch);
    }

    // Distant low hills.
    for(let i=0;i<18;i++){
      const hill=new THREE.Mesh(new THREE.DodecahedronGeometry(5+Math.random()*8,1),new THREE.MeshStandardMaterial({color:0x9b927f,roughness:1}));
      hill.scale.y=.35; hill.position.set((Math.random()-.5)*170,1.2,-65-Math.random()*45); hill.castShadow=true; scene.add(hill);
    }

    // Destination markers and simple landmark silhouettes.
    const markerObjects=[];
    places.forEach((p,i)=>{
      const group=new THREE.Group(); group.position.set(p.x,0,p.z);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,.12,8,48),new THREE.MeshStandardMaterial({color:0xf4a340,emissive:0x5b2600,emissiveIntensity:.25}));
      ring.rotation.x=Math.PI/2; ring.position.y=.15; group.add(ring);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,3,8),new THREE.MeshStandardMaterial({color:0x5b4631}));
      pole.position.y=1.5; group.add(pole);
      const flag=new THREE.Mesh(new THREE.BoxGeometry(1.7,.8,.08),new THREE.MeshStandardMaterial({color:i===0?0xff7a36:0x267b9d}));
      flag.position.set(.8,2.65,0); group.add(flag);
      const base=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.2,.25,16),new THREE.MeshStandardMaterial({color:0x8b806b}));
      base.position.y=.12; group.add(base);
      scene.add(group); markerObjects.push(group);
    });

    // Player vehicle: stylized colorful rover with wheels.
    const player=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(2.2,.75,3.4),new THREE.MeshStandardMaterial({color:0x167c80,metalness:.15,roughness:.5}));
    body.position.y=1.05; body.castShadow=true; player.add(body);
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.85,1.65),new THREE.MeshStandardMaterial({color:0x9ed2d2,metalness:.1,roughness:.25}));
    cabin.position.set(0,1.78,-.15); player.add(cabin);
    const wheelMat=new THREE.MeshStandardMaterial({color:0x20252b,roughness:1});
    for(const x of [-1.05,1.05]) for(const z of [-1.05,1.05]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.28,16),wheelMat);
      wheel.rotation.z=Math.PI/2; wheel.position.set(x,.55,z); player.add(wheel);
    }
    const lightMat=new THREE.MeshStandardMaterial({color:0xfff1c2,emissive:0xffd27a,emissiveIntensity:.5});
    for(const x of [-.72,.72]){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.16,10,10),lightMat);lamp.position.set(x,1.1,1.72);player.add(lamp);}
    scene.add(player);

    const keys=stateRef.current.keys;
    const down=e=>{keys[e.key.toLowerCase()]=true; if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();};
    const up=e=>{keys[e.key.toLowerCase()]=false;};
    window.addEventListener('keydown',down); window.addEventListener('keyup',up);
    let frame=0, last=0;
    const clock=new THREE.Clock();
    const animate=()=>{
      frame=requestAnimationFrame(animate);
      const dt=Math.min(clock.getDelta(),.04);
      const s=stateRef.current;
      const speed=rideRef.current.speed;
      if(keys['w']||keys['arrowup']){s.z-=speed*dt*60;}
      if(keys['s']||keys['arrowdown']){s.z+=speed*dt*60;}
      if(keys['a']||keys['arrowleft']){s.x-=speed*dt*48;}
      if(keys['d']||keys['arrowright']){s.x+=speed*dt*48;}
      s.x=THREE.MathUtils.clamp(s.x,-85,85); s.z=THREE.MathUtils.clamp(s.z,-85,85);
      player.position.set(s.x,0,s.z);
      const dx=(keys['a']||keys['arrowleft']?-1:0)+(keys['d']||keys['arrowright']?1:0);
      const dz=(keys['w']||keys['arrowup']?-1:0)+(keys['s']||keys['arrowdown']?1:0);
      if(dx||dz) player.rotation.y=Math.atan2(dx,dz);
      const target=new THREE.Vector3(s.x,1.2,s.z);
      const desired=new THREE.Vector3(s.x,9.5,s.z+15);
      camera.position.lerp(desired,.08); camera.lookAt(target);
      const isNight=nightRef.current;
      scene.background.set(isNight?0x101a32:0xc8e4ef);
      scene.fog.color.set(isNight?0x101a32:0xc8e4ef);
      hemi.intensity=isNight?.55:2.0; sun.intensity=isNight?.25:2.4;
      renderer.render(scene,camera);
      if(performance.now()-last>180){onPosition({x:s.x,z:s.z});last=performance.now();}
    };
    animate();
    const resize=()=>{camera.aspect=mount.clientWidth/mount.clientHeight;camera.updateProjectionMatrix();renderer.setSize(mount.clientWidth,mount.clientHeight);};
    window.addEventListener('resize',resize);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);renderer.dispose();mount.removeChild(renderer.domElement);};
  },[onPosition]);

  useEffect(()=>{
    if(!selectedPlace) return;
    const target=places.find(p=>p.id===selectedPlace);
    if(target){stateRef.current.x=target.x;stateRef.current.z=target.z;}
  },[selectedPlace]);

  const press=(key,on)=>{stateRef.current.keys[key]=on;};
  return <div className="world-wrap">
    <div className="world" ref={mountRef} />
    <div className="world-label"><span className="live-dot"/> KUTCH 3D WORLD <span className="label-divider"/> {night?'NIGHT EXPLORATION':'DAY EXPLORATION'}</div>
    <div className="controls-hint">WASD / Arrow keys to move · Mouse-free camera</div>
    <div className="touch-pad">
      <button onPointerDown={()=>press('w',true)} onPointerUp={()=>press('w',false)} onPointerLeave={()=>press('w',false)}>▲</button>
      <div><button onPointerDown={()=>press('a',true)} onPointerUp={()=>press('a',false)} onPointerLeave={()=>press('a',false)}>◀</button><button onPointerDown={()=>press('s',true)} onPointerUp={()=>press('s',false)} onPointerLeave={()=>press('s',false)}>▼</button><button onPointerDown={()=>press('d',true)} onPointerUp={()=>press('d',false)} onPointerLeave={()=>press('d',false)}>▶</button></div>
    </div>
  </div>;
}

export default function App(){
  const [lang,setLang]=useState('en');
  const [night,setNight]=useState(false);
  const [ride,setRide]=useState(rides[5]);
  const [place,setPlace]=useState('rann');
  const [position,setPosition]=useState({x:0,z:0});
  const [menu,setMenu]=useState(false);
  const gu=lang==='gu';
  const current=places.find(p=>p.id===place)||places[0];
  const onPosition=React.useCallback(p=>setPosition(p),[]);
  return <main className={night?'app night':'app'}>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">R</span><span>RIDE AROUND <b>KUTCH</b><small>DISCOVER THE UNDISCOVERED</small></span></a>
      <nav className={menu?'nav open':'nav'}>
        <a href="#explore">{gu?'અન્વેષણ':'Explore'}</a><a href="#destinations">{gu?'સ્થળો':'Destinations'}</a><a href="#about">{gu?'અમારા વિશે':'About'}</a>
      </nav>
      <div className="top-actions">
        <button className="lang-btn" onClick={()=>setLang(gu?'en':'gu')}>{gu?'EN':'ગુજ'}</button>
        <button className="mode-btn" onClick={()=>setNight(!night)} title="Toggle day/night">{night?'☀️':'🌙'}</button>
        <button className="menu-btn" onClick={()=>setMenu(!menu)}>☰</button>
      </div>
    </header>

    <section className="hero" id="explore">
      <div className="hero-copy">
        <div className="eyebrow"><span/> THE MAGIC OF KUTCH, GUJARAT</div>
        <h1>{gu?<>કચ્છને <em>અનુભવો.</em></>:<>EXPLORE <em>KUTCH.</em></>}</h1>
        <p>{gu?'સફેદ રણથી કચ્છના અદભુત સ્થળો સુધી — તમારી પોતાની 3D સફર શરૂ કરો.':'From the endless White Rann to timeless heritage — begin your own 3D journey.'}</p>
        <a className="primary-btn" href="#world">{gu?'સફર શરૂ કરો':'START EXPLORING'} <span>↗</span></a>
        <div className="hero-stats"><div><b>06</b><small>DESTINATIONS</small></div><i/><div><b>08</b><small>WAYS TO RIDE</small></div><i/><div><b>3D</b><small>OPEN WORLD</small></div></div>
      </div>
      <div className="hero-art"><div className="sun-disc"/><div className="hero-dune dune-one"/><div className="hero-dune dune-two"/><div className="hero-dune dune-three"/><div className="hero-stamp">કચ્છ<br/>નહીં દેખા<br/>તો કુછ નહીં દેખા</div><div className="hero-caption">23° N · 69° E<br/><b>THE WHITE DESERT</b></div></div>
    </section>

    <section className="explorer-section" id="world">
      <div className="section-heading"><div><span className="eyebrow">YOUR ADVENTURE BEGINS HERE</span><h2>{gu?'તમારી સફર પસંદ કરો':'ENTER THE OPEN WORLD'}</h2></div><span className="section-number">01 / EXPLORE</span></div>
      <div className="world-card">
        <World night={night} ride={ride} selectedPlace={place} onPosition={onPosition}/>
        <aside className="world-panel">
          <div className="panel-top"><span className="eyebrow">YOUR JOURNEY</span><span className="status-pill">● LIVE WORLD</span></div>
          <h3>{gu?'કચ્છમાં આપનું સ્વાગત છે':'Welcome to Kutch'}</h3>
          <p>{gu?'તમારું વાહન પસંદ કરો અને ફરવાનું શરૂ કરો.':'Choose your ride and explore the landscape.'}</p>
          <label>{gu?'વાહન પસંદ કરો':'CHOOSE YOUR RIDE'}</label>
          <div className="ride-grid">{rides.map(r=><button key={r.id} className={ride.id===r.id?'ride active':'ride'} onClick={()=>setRide(r)}><span>{r.icon}</span><small>{gu?r.gu:r.en}</small></button>)}</div>
          <label>{gu?'ગંતવ્ય પસંદ કરો':'SELECT DESTINATION'}</label>
          <div className="destination-select">
            <select value={place} onChange={e=>setPlace(e.target.value)}>{places.map(p=><option key={p.id} value={p.id}>{gu?p.gu:p.en}</option>)}</select><span>⌄</span>
          </div>
          <div className="selected-place"><div className="place-icon">⌖</div><div><b>{gu?current.gu:current.en}</b><small>{current.desc}</small></div></div>
          <div className="coordinates"><span>WORLD POSITION</span><b>{position.x.toFixed(1)} / {position.z.toFixed(1)}</b></div>
          <div className="movement-note">⌨ <span>Use <b>W A S D</b> or arrow keys to move</span></div>
        </aside>
      </div>
    </section>

    <section className="destinations-section" id="destinations">
      <div className="section-heading"><div><span className="eyebrow">BEYOND THE HORIZON</span><h2>{gu?'કચ્છના ખાસ સ્થળો':'PLACES WORTH THE JOURNEY'}</h2></div><span className="section-number">02 / DESTINATIONS</span></div>
      <div className="destination-grid">{places.map((p,i)=><button className="destination-card" key={p.id} onClick={()=>{setPlace(p.id);document.getElementById('world')?.scrollIntoView({behavior:'smooth'});}}>
        <div className={'destination-art art-'+i}><span>0{i+1}</span><b>{['盐','⛰','↗','🏛','🌊','✦'][i]}</b></div><div className="destination-info"><div><h3>{gu?p.gu:p.en}</h3><p>{p.desc}</p></div><span>↗</span></div>
      </button>)}</div>
    </section>
    <footer id="about"><div className="brand"><span className="brand-mark">R</span><span>RIDE AROUND <b>KUTCH</b><small>DISCOVER THE UNDISCOVERED</small></span></div><p>Made to explore the spirit of Kutch, Gujarat.</p><span>© 2026 RIDE AROUND KUTCH</span></footer>
  </main>;
}