/* ---------- İçerik: buraya kendi ürünlerinizi ekleyin ---------- */
const PASTAS = [
  {ad:'Penne', tur:'penne', sure:'11 dk', sos:'Arrabbiata', aciklama:'Çapraz kesilmiş uçları sosu içine alır. Domatesli ve acılı soslarla en iyi dengeyi verir.'},
  {ad:'Rigatoni', tur:'rigatoni', sure:'12 dk', sos:'Etli ragu', aciklama:'Kalın ve yivli yapısı yoğun sosları tutar. Fırın yemekleri için de uygundur.'},
  {ad:'Burgu', tur:'burgu', sure:'10 dk', sos:'Pesto', aciklama:'Sarmal yapısı sosu girintilerinde saklar. Soğuk makarna salatalarında şeklini korur.'},
  {ad:'Kelebek', tur:'kelebek', sure:'10 dk', sos:'Krema ve mantar', aciklama:'Papyon şekli hem sos tutar hem tabakta şık durur. Çocuklar için en eğlenceli çeşit.'},
  {ad:'Spagetti', tur:'spagetti', sure:'9 dk', sos:'Sade domates', aciklama:'İnce ve uzun klasik çeşit. Hafif soslarla ve deniz ürünleriyle iyi gider.'}
];

const BLOG = [
  {baslik:'Makarna suyuna ne kadar tuz atılır?', tarih:'2025-01-10', ozet:'Her 100 gram makarna için 1 litre su ve 10 gram tuz kullanın. Tuzu su kaynayınca ekleyin.'},
  {baslik:'Al dente ne demek, nasıl anlaşılır?', tarih:'2025-01-17', ozet:'Makarnayı paketteki süreden 1 dakika önce tadın. Ortasında ince, beyaz bir çizgi kalmalı.'},
  {baslik:'Makarna haşlama suyunu neden saklamalısınız?', tarih:'2025-01-24', ozet:'Nişastalı su sosu makarnaya yapıştırır. Süzmeden önce bir kepçe ayırın.'}
];

/* ---------- Seçici ve metinler ---------- */
const $ = id => document.getElementById(id);
const picker = $('picker');
let aktif = 0;

PASTAS.forEach((p,i)=>{
  const b = document.createElement('button');
  b.textContent = p.ad;
  b.setAttribute('role','tab');
  b.addEventListener('click',()=>sec(i));
  picker.appendChild(b);
});

function sec(i){
  aktif = i;
  const p = PASTAS[i];
  $('pasta-name').textContent = p.ad;
  $('pasta-desc').textContent = p.aciklama;
  $('pasta-time').textContent = p.sure;
  $('pasta-sauce').textContent = p.sos;
  [...picker.children].forEach((b,k)=>b.setAttribute('aria-selected',k===i));
  modelYukle(p.tur);
}

/* ---------- Blog ---------- */
$('blog-list').innerHTML = BLOG.map(b=>`
  <details>
    <summary><span>${b.baslik}<time datetime="${b.tarih}">${new Date(b.tarih).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})}</time></span></summary>
    <p>${b.ozet}</p>
  </details>`).join('');

/* ---------- 3D sahne (three.js) ---------- */
const canvas = $('pasta-canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40,1,0.1,50);
camera.position.set(0,0.4,5);
scene.add(new THREE.HemisphereLight(0xffffff,0xd9a441,0.9));
const sun = new THREE.DirectionalLight(0xffffff,0.9); sun.position.set(3,4,4); scene.add(sun);

const mat = new THREE.MeshStandardMaterial({color:0xE9B949,roughness:.55,metalness:0,flatShading:true,side:THREE.DoubleSide});
const holder = new THREE.Group(); scene.add(holder);

function tube(points,r,seg=200){
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),seg,r,10,false),mat);
}

const MODELLER = {
  penne(){
    const g = new THREE.Group();
    [[-.7,.3,.4],[.5,-.5,-.3],[.1,.9,-.6]].forEach(([x,y,z],i)=>{
      const m = new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,1.7,14,1,true),mat);
      m.rotation.set(i*.9,i*1.3,i*.6+.5); m.position.set(x,y,z); g.add(m);
    });
    return g;
  },
  rigatoni(){
    const g = new THREE.Group();
    [[-.6,.4,0],[.6,-.4,.2]].forEach(([x,y,z],i)=>{
      const m = new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.5,22,1,true),mat);
      m.rotation.set(.6+i,i*1.1,.4*i); m.position.set(x,y,z); g.add(m);
    });
    return g;
  },
  burgu(){
    const g = new THREE.Group();
    [[-.8,.5,0,0],[.7,-.5,.3,1.2]].forEach(([x,y,z,r])=>{
      const pts=[]; for(let t=0;t<=1;t+=.01){const a=t*Math.PI*2*4;pts.push(new THREE.Vector3(Math.cos(a)*.38,(t-.5)*2.2,Math.sin(a)*.38));}
      const m = tube(pts,.17,320); m.position.set(x,y,z); m.rotation.set(r,r,.5); g.add(m);
    });
    return g;
  },
  kelebek(){
    const g = new THREE.Group();
    [[-.5,.4,0],[.6,-.5,.3]].forEach(([x,y,z],i)=>{
      const b = new THREE.Group();
      [1,-1].forEach(s=>{const k=new THREE.Mesh(new THREE.ConeGeometry(.55,.9,4),mat);k.rotation.z=s*Math.PI/2;k.position.x=s*.45;k.scale.z=.35;b.add(k);});
      b.rotation.set(.5+i,i*1.4,.3*i); b.position.set(x,y,z); g.add(b);
    });
    return g;
  },
  spagetti(){
    const g = new THREE.Group();
    for(let i=0;i<14;i++){
      const o=(i-7)*.07, s=Math.sin(i*1.7)*.25;
      g.add(tube([new THREE.Vector3(-1.8,o+s,o),new THREE.Vector3(-.6,.7+s,-o),new THREE.Vector3(.6,-.7-s,o),new THREE.Vector3(1.8,o-s,-o)],.035,120));
    }
    return g;
  }
};

let girisZamani = 0;
function modelYukle(tur){
  while(holder.children.length){const c=holder.children.pop(); c.traverse(n=>n.geometry&&n.geometry.dispose());}
  holder.add(MODELLER[tur]());
  holder.scale.setScalar(.01); girisZamani = performance.now();
}

/* Sürükleyerek döndürme */
let surukleme=false, hx=0, hy=0, vx=0, vy=0;
canvas.addEventListener('pointerdown',e=>{surukleme=true;hx=e.clientX;hy=e.clientY;canvas.setPointerCapture(e.pointerId);$('hint').classList.add('hide');});
canvas.addEventListener('pointermove',e=>{if(!surukleme)return;vy=(e.clientX-hx)*.01;vx=(e.clientY-hy)*.01;hx=e.clientX;hy=e.clientY;holder.rotation.y+=vy;holder.rotation.x+=vx;});
canvas.addEventListener('pointerup',()=>surukleme=false);

function boyutla(){
  const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight;
  renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
}
addEventListener('resize',boyutla);

const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
function dongu(t){
  if(!surukleme){
    holder.rotation.y += azHareket ? 0 : .004 + vy*.9;
    holder.rotation.x += vx*.9; vx*=.94; vy*=.94;
  }
  const k = Math.min((t-girisZamani)/500,1);
  holder.scale.setScalar(.01 + (1-Math.pow(1-k,3))*.99);   /* seçimde yumuşak büyüme */
  renderer.render(scene,camera);
  requestAnimationFrame(dongu);
}

/* Pişirme zamanlayıcısı */
const zbtn = $('timer'); let zid = null;
const ZVARSAYILAN = 'Pişirme zamanlayıcısını başlat';
function zdur(){clearInterval(zid);zid=null;zbtn.classList.remove('run');zbtn.textContent=ZVARSAYILAN;}
zbtn.addEventListener('click',()=>{
  if(zid){zdur();return;}
  let kalan = parseInt(PASTAS[aktif].sure)*60;
  const yaz=()=>{zbtn.textContent=`Kalan ${String(Math.floor(kalan/60)).padStart(2,'0')}:${String(kalan%60).padStart(2,'0')} (durdurmak için dokunun)`;};
  zbtn.classList.add('run'); yaz();
  zid=setInterval(()=>{kalan--; if(kalan<=0){zdur();zbtn.textContent='Süzme zamanı!';canvas.parentElement.classList.add('pulse');setTimeout(()=>{canvas.parentElement.classList.remove('pulse');zbtn.textContent=ZVARSAYILAN;},2000);}else yaz();},1000);
});
picker.addEventListener('click',zdur);

/* Sipariş formu: WhatsApp numarasını kendi numaranızla değiştirin (905xxxxxxxxx) */
const WHATSAPP = '905000000000';
$('o-tur').innerHTML = PASTAS.map(p=>`<option>${p.ad}</option>`).join('');
$('yil').textContent = new Date().getFullYear();
$('order').addEventListener('submit',e=>{
  e.preventDefault();
  const m = `Merhaba, ${$('o-ad').value||'bir müşteriniz'} olarak ${$('o-adet').value} koli ${$('o-tur').value} makarna sipariş vermek istiyorum.`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`,'_blank','noopener');
});
picker.addEventListener('click',e=>{const i=[...picker.children].indexOf(e.target); if(i>=0)$('o-tur').selectedIndex=i;});

boyutla(); sec(0); requestAnimationFrame(dongu);
