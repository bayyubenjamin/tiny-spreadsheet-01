const fs=require('fs');
const IN=process.env.MAKEFUN_INPUT_DIR||'/input',OUT=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const z=v=>v&&v[0]=='\x01';
const V='\x01#VALUE!',Y='\x01#DIV/0!',F='\x01#REF!',N='\x01#NAME?',A='\x01#N/A',U='\x01#NUM!',C='\x01#CIRC!';
function K(v){if(v==null)return 0;if(z(v))return v;if(typeof v!='string')return+v;return(m=>m?+m[1]/(m[2]?100:1):V)(/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))(%?)\s*$/.exec(v));}
function T(v){if(v==null)return'';if(typeof v=='boolean')return v?'TRUE':'FALSE';if(typeof v=='number')return''+(+v.toPrecision(15));return v;}
function B(v){if(typeof v=='boolean')return v;if(typeof v=='number')return v!==0;if(v==null)return false;if(z(v))return v;return v=='TRUE'?true:v=='FALSE'?false:V;}
function p(a,b){let x=(typeof a)[0],y=(typeof b)[0];if(x!=y)return x<y?-1:1;if(x=='s'){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;}
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const FN=['SUM','AVERAGE','MIN','MAX','COUNT','CONCAT','IF','VLOOKUP','INDEX','MATCH','LEFT','RIGHT','LEN','DATE','YEAR','MONTH','DAY'];
for(let id of fs.readdirSync(IN).sort()){
let txt=fs.readFileSync(IN+'/'+id+'/workbook.txt','utf8');
let f={},L={},O=[];
for(let ln of txt.split('\n')){if(!ln)continue;let[r,c]=ln.split('\t'),k=((+r.slice(1))<<5)|(r.charCodeAt(0)&31);if(c[0]=='='){f[k]=c.slice(1);O.push(k);}else L[k]=c[0]=="'"?c.slice(1):c=='TRUE'?true:c=='FALSE'?false:/^-?[\d.]+$/.test(c)?+c:c;}
let s,i;
function R(){let m=/^\$?([A-Za-z]+)\$?(\d+)/.exec(s.slice(i));return m?(i+=m[0].length,((+m[2])<<5)|(m[1].charCodeAt(0)&31)):0;}
function u(){if(s[i]=='-'){i++;return['u-',u()];}let x=j();while(s[i]=='%'){i++;x=['%',x];}return x;}
function j(){let c=s[i],m;if(c=='('){i++;let x=P(1);i++;return x;}if(c=='"'){m=/^"([^"]*)"/.exec(s.slice(i));i+=m[0].length;return m[1];}if(c>='0'&&c<='9'||c=='.'){m=/^[\d.]+/.exec(s.slice(i));i+=m[0].length;return+m[0];}let k=R();if(k){if(s[i]==':'){i++;let q=R();return['R',k&31,k>>5,q&31,q>>5];}return['r',k];}m=/^([A-Za-z]+)/.exec(s.slice(i));if(m){i+=m[0].length;if(s[i]=='('){i++;let g=[];if(s[i]!=')')for(;;){g.push(P(1));if(s[i]!=',')break;i++;}i++;return['f',m[1],g];}return m[1]=='TRUE'?true:m[1]=='FALSE'?false:N;}i++;return N;}
function P(m){let x=u();for(;;){let t=s.slice(i,i+2),o=t=='<='||t=='>='||t=='<>'?t:s[i];if(!(PR[o]>=m))break;i+=o.length;x=[o,x,P(PR[o]+1)];}return x;}
for(let k of O){s=f[k];i=0;f[k]=P(1);}
let M={},Q={},W=[];
function G(k){if(Q[k])return C;if(M[k]!==undefined)return M[k];if(f[k]!==undefined){let j=W.indexOf(k);if(j>=0){for(let t=j;t<W.length;t++)Q[W[t]]=1;return C;}W.push(k);let v=E(f[k]);W.pop();if(Q[k])return C;M[k]=v;return v;}if(L[k]!==undefined)return L[k];return null;}
function g(n){if(n[0]=='r')return[n[1]];let o=[];for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)o.push((r<<5)|c);return o;}
function rf(n){return n.map&&(n[0]=='r'||n[0]=='R');}
function X(v){v=E(v);return z(v)?v:K(v);}
function l(v,n,t){let w=-1;for(let j=1;j<=n;j++){let x=G((j<<5)|1);if(x==null||z(x))continue;let c=p(x,v);if(t==0){if(c==0)return j;}else if(t==1){if(c>0)break;w=j;}else{if(c<0)break;w=j;}}return w;}
function o(v){return v==null?'0':typeof v=='number'?v+'':typeof v=='boolean'?v?'TRUE':'FALSE':z(v)?v.slice(1):JSON.stringify(v);}
function fn(nm,args){
let d=FN.indexOf(nm);
if(d<0)return N;
if(d<6){
let s=[],c=0,t='';
for(let a of args){let R2=rf(a),vs=R2?g(a).map(G):[E(a)];
for(let v of vs){if(z(v)){if(d==4)continue;return v;}
if(d==4){if(typeof v=='number'||!R2&&v!=null&&!z(K(v)))c++;continue;}
if(d==5){t+=T(v);continue;}
let n=R2?v:K(v);if(z(n))return n;if(typeof n=='number')s.push(n);}}
if(d==4)return c;
if(d==5)return t;
let x=0;for(let n of s)x+=n;
return d==0?x:d==1?(s.length?x/s.length:Y):s.length?Math[d==2?'min':'max'](...s):0;}
if(d==6){let c=B(E(args[0]));if(z(c))return c;return c?E(args[1]):E(args[2]);}
if(d==7){
let v=E(args[0]);if(z(v))return v;if(v==null)return A;
let t=args[1],c2=t[3],r2=t[4];
let n=E(args[2]);if(z(n))return n;
let ap=args.length>3?E(args[3]):true;
if(n<1)return V;
if(n>c2)return F;
let j=l(v,r2,ap?1:0);
if(j<0)return A;
return G((j<<5)|n);}
if(d==8){
let t=args[0],c1=t[1],c2=t[3],r2=t[4];
let n=E(args[1]);if(z(n))return n;
let rw=n,cl=1;
if(args.length>2){let m=E(args[2]);if(z(m))return m;cl=m;}
if(rw<1||cl<1)return V;
if(rw>r2||cl>c2-c1+1)return F;
return G((rw<<5)|(c1+cl-1));}
if(d==9){
let v=E(args[0]);if(z(v))return v;if(v==null)return A;
let ty=1;
if(args.length>2){let x=E(args[2]);if(z(x))return x;ty=x>0?1:x<0?-1:0;}
let j=l(v,args[1][4],ty);
return j<0?A:j;}
if(d==10||d==11){
let v=E(args[0]);if(z(v))return v;let s2=T(v),n=1;
if(args.length>1){n=E(args[1]);if(z(n))return n;}
if(n<0)return V;
return d==10?s2.slice(0,n):s2.slice(Math.max(0,s2.length-n));}
if(d==12){let v=E(args[0]);if(z(v))return v;return T(v).length;}
if(d==13){
let y=E(args[0]);if(z(y))return y;
let m=E(args[1]);if(z(m))return m;
let dd=E(args[2]);if(z(dd))return dd;
return y<1900||y>9999?U:(Date.UTC(y,m-1,dd)+2209161600000)/864e5;}
let n=X(args[0]);if(z(n))return n;
let dt=new Date(n*864e5-2209161600000);
return d==14?dt.getUTCFullYear():d==15?dt.getUTCMonth()+1:dt.getUTCDate();}
function E(n){
if(!n.map)return n;
let o=n[0],a,b;
if(o=='r')return G(n[1]);
if(o=='R')return V;
if(o=='f')return fn(n[1],n[2]);
if(o=='u-'){a=X(n[1]);return z(a)?a:-a||0;}
if(o=='%'){a=X(n[1]);return z(a)?a:a/100;}
a=E(n[1]);if(z(a))return a;
if(z(b=E(n[2])))return b;
if(o=='&')return T(a)+T(b);
if(PR[o]==1){
if(a==null&&b==null)return o[1]=='='||o=='=';
if(a==null)a=[0,'',false]['nsb'.indexOf((typeof b)[0])];
if(b==null)b=[0,'',false]['nsb'.indexOf((typeof a)[0])];
let c=p(a,b);
return c==0?o[1]=='='||o=='=':c<0?o[0]=='<'||o=='<>':o[0]=='>'||o=='<>';}
a=K(a);if(z(a))return a;
b=K(b);if(z(b))return b;
if(o=='^'&&a==0)return b==0?U:b<0?Y:0;
if(o=='/'&&b==0)return Y;
let r=o=='+'?a+b:o=='-'?a-b:o=='*'?a*b:o=='/'?a/b:a**b;
return r==r?r:U;}
let out='';
for(let k of O)out+=String.fromCharCode(k&31|64)+(k>>5)+'\t'+o(G(k))+'\n';
fs.mkdirSync(OUT+'/'+id,{recursive:true});
fs.writeFileSync(OUT+'/'+id+'/values.txt',out);}
