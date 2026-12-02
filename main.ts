import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const K=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d*(?::\$?[A-Z]\$?[1-9]\d*)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const isE=v=>v&&typeof v=='object';
const F=v=>{throw v.e?v:{e:v};};
const fin=x=>Number.isFinite(x)?x:F('#NUM!');
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=(v,m)=>typeof v=='number'?v:v==null?0:typeof v=='boolean'?v?1:0:(m=NR.exec(v))?m[2]?+m[1]/100:+m[1]:F('#VALUE!');
const S=v=>typeof v=='string'?v:v==null?'':isE(v)?F(v):typeof v=='boolean'?v?'TRUE':'FALSE':v==0?'0':''+ +v.toPrecision(15);
const B=(v,u)=>typeof v=='boolean'?v:v==null?false:typeof v=='number'?v!==0:['TRUE','FALSE'].includes(u=v.toUpperCase())?u=='TRUE':F('#VALUE!');
const D=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const C=(a,b)=>{if(a==null)a=D(b);if(b==null)b=D(a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;return a<b?-1:a>b?1:0;};
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||isE(x)||rk(x)!=rk(v))continue;const o=C(x,v);if(t==0){if(o==0)return k;}else if(t==1?o<=0:o>=0)f=k;else break;}return f;};
const DS=Date.UTC(1899,11,30);
function parse(src){
 const ts=[];let m,i=0;
 K.lastIndex=0;
 while(m=K.exec(src))ts.push(m);
 const op=v=>ts[i]?.[5]==v;
 const bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a;};
 const prim=()=>{
  const t=ts[i++];
  if(!t)throw 0;
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){
   const p=t[3].replaceAll('$','').split(':'),a=at(p[0]);
   if(p.length==1)return['r',a[0],a[1]];
   const b=at(p[1]);
   return['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
  }
  if(t[4]){
   const w=t[4].toUpperCase();
   if(op('(')){
    const a=[];
    for(i++;!op(')');op(',')&&i++)a.push(cmp());
    i++;
    return['f',w,a];
   }
   return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['m',w];
  }
  const e=cmp();
  i++;
  return e;
 };
 const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
 const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return cmp();
}
function workbook(text){
 const cells=new Map();
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref,f:s[0]=='='};
  if(x.f){try{x.ast=parse(s.slice(1));}catch{x.ast=['l',0];}}
  else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells.set(r*32+c,x);
 }
 const forms=[...cells.values()].filter(x=>x.f);
 const dep=f=>{const o=new Set(),st=[f.ast];while(st.length){const n=st.pop(),k=n[0];if(k=='r'){const y=cells.get(n[2]*32+n[1]);if(y&&y.f)o.add(y);}if(k=='g')for(const y of forms)if(y.c>=n[1]&&y.c<=n[3]&&y.r>=n[2]&&y.r<=n[4])o.add(y);if(k=='b')st.push(n[2],n[3]);if(k=='n'||k=='p')st.push(n[1+(k=='n')]);if(k=='f')st.push(...n[2]);}return o;};
 const circ=new Set();
 for(const f of forms){
  const seen=new Set(),st=[...dep(f)];
  while(st.length){
   const w=st.pop();
   if(w===f){circ.add(f);break;}
   if(seen.has(w))continue;
   seen.add(w);
   st.push(...dep(w));
  }
 }
 const qf=x=>x[0]=='g'?x.slice(1):x[0]=='r'?[x[1],x[2],x[1],x[2]]:null;
 const g=(c,r)=>{
  const x=cells.get(r*32+c);
  if(!x||!x.f)return x?x.v:null;
  if(circ.has(x))F('#CIRC!');
  if(x.v===undefined)x.v=ev(x.ast)??0;
  return isE(x.v)?F(x.v):x.v;
 };
 const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){try{o.push(g(c,r));}catch(e){o.push(e);}}return o;};
 const nums=a=>{const o=[];for(const x of a){const q=qf(x);if(q){for(const v of all(q)){if(isE(v))F(v);if(typeof v=='number')o.push(v);}}else o.push(N(ev(x)));}return o;};
 const J=n=>Math.trunc(N(ev(n)));
 const sm=x=>{let s=0;for(const v of x)s+=v;return s;};
 const ex=(a,h)=>{const x=nums(a);let m=x.length?x[0]:0;for(const v of x)if(h?v>m:v<m)m=v;return m;};
 function side(a,l){if(a.length<1||a.length>2)F('#VALUE!');const t=S(ev(a[0])),n=a.length==2?J(a[1]):1;if(n<0)F('#VALUE!');return l?t.slice(0,n):n==0?'':t.slice(-n);}
 function part(a,k){if(a.length!=1)F('#VALUE!');const n=Math.floor(N(ev(a[0])));if(!(n>=61&&n<=2958465))F('#NUM!');const t=new Date(DS+n*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];}
 const U={
  SUM:a=>fin(sm(nums(a))),
  AVERAGE:a=>{const x=nums(a);if(!x.length)F('#DIV/0!');return fin(sm(x)/x.length);},
  MIN:a=>ex(a,0),
  MAX:a=>ex(a,1),
  COUNT:a=>{let n=0;for(const x of a){const q=qf(x);if(q){for(const v of all(q))if(typeof v=='number')n++;continue;}let v;try{v=ev(x);}catch{continue}if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&NR.exec(v)))n++;}return n;},
  IF:a=>{if(a.length<2||a.length>3)F('#VALUE!');return B(ev(a[0]))?ev(a[1]):a.length==3?ev(a[2]):false;},
  VLOOKUP:a=>{if(a.length<3||a.length>4)F('#VALUE!');const v=ev(a[0]);if(v==null)F('#N/A');const q=qf(a[1]);if(!q)F('#VALUE!');const col=J(a[2]);const ap=a.length==4?B(ev(a[3])):true;if(col<1)F('#VALUE!');if(col>q[2]-q[0]+1)F('#REF!');const k=L(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)F('#N/A');return g(q[0]+col-1,q[1]+k);},
  INDEX:a=>{if(a.length<2||a.length>3)F('#VALUE!');const q=qf(a[0]);if(!q)F('#VALUE!');let row=J(a[1]);let col=1;if(a.length==3)col=J(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)F('#VALUE!');if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)F('#REF!');return g(q[0]+col-1,q[1]+row-1);},
  MATCH:a=>{if(a.length<2||a.length>3)F('#VALUE!');const v=ev(a[0]);if(v==null)F('#N/A');const q=qf(a[1]);if(!q)F('#VALUE!');let t=1;if(a.length==3)t=Math.sign(J(a[2]));if(q[1]!=q[3]&&q[0]!=q[2])F('#N/A');const k=L(v,all(q),t);if(k<0)F('#N/A');return k+1;},
  CONCAT:a=>{let s='';for(const x of a){const q=qf(x);for(const v of q?all(q):[ev(x)])s+=S(v);}return s;},
  LEFT:a=>side(a,1),
  RIGHT:a=>side(a,0),
  LEN:a=>{if(a.length!=1)F('#VALUE!');return S(ev(a[0])).length;},
  DATE:a=>{if(a.length!=3)F('#VALUE!');const y=J(a[0]),m=J(a[1]),d=J(a[2]);if(y<1900||y>9999)F('#NUM!');const s=(Date.UTC(y,m-1,d)-DS)/864e5;if(!(s>=61&&s<=2958465))F('#NUM!');return s;},
  YEAR:a=>part(a,0),
  MONTH:a=>part(a,1),
  DAY:a=>part(a,2)
 };
 function ev(n){
  const k=n[0];
  if(k=='l')return n[1];
  if(k=='r')return g(n[1],n[2]);
  if(k=='g')F('#VALUE!');
  if(k=='m')F('#NAME?');
  if(k=='n'){
   const v=ev(n[2]);
   if(n[1]=='+')return v;
   const x=N(v);
   return x==0?0:-x;
  }
  if(k=='p')return N(ev(n[1]))/100;
  if(k=='f')return U[n[1]]?U[n[1]](n[2]):F('#NAME?');
  return bn(n[1],ev(n[2]),ev(n[3]));
 }
 function bn(op,a,b){
  if(op=='&')return S(a)+S(b);
  if('<=>'.includes(op[0])){const o=C(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}
  const x=N(a),y=N(b);
  if(op=='+')return fin(x+y);
  if(op=='-')return fin(x-y);
  if(op=='*')return fin(x*y);
  if(op=='/')return y==0?F('#DIV/0!'):fin(x/y);
  if(x==0&&y<=0)F(y==0?'#NUM!':'#DIV/0!');
  const p=Math.pow(x,y);
  return Number.isNaN(p)?F('#NUM!'):fin(p);
 }
 const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?v?'TRUE':'FALSE':String(v||0);
 return forms.map(f=>{
  let v;
  try{v=g(f.c,f.r);}catch(e){v=e}
  return f.ref+'\t'+fmt(v)+'\n';
 }).join('');
}
for(const id of fs.readdirSync(I)){
 fs.mkdirSync(O+'/'+id,{recursive:true});
 fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
