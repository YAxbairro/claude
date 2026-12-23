const t=require('topojson-client'),w=require('world-atlas/land-50m.json');const g=t.feature(w,w.objects.land);const K=270,c=Math.cos(16*Math.PI/180),out=[];
const inR=p=>p[0]>-100&&p[0]<40&&p[1]>-40&&p[1]<72;
for(const f of g.features)for(const P of(f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)){const r=P[0];if(!r.some(inR))continue;let q=r.map(p=>[Math.max(-112,Math.min(60,p[0])),Math.max(-52,Math.min(80,p[1]))]);const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);if((Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys))<.25)continue;if(Math.min(...xs)>-26&&Math.max(...xs)<-22&&Math.min(...ys)>14&&Math.max(...ys)<18)continue;
 const o=[];let l=null;for(const p of q){if(l&&Math.hypot(p[0]-l[0],p[1]-l[1])<.12)continue;o.push([+((p[0]+25.4)*K*c).toFixed(0),+((17.3-p[1])*K).toFixed(0)]);l=p}if(o.length>3)out.push(o)}
require('fs').writeFileSync('../mundo.js','window.MUNDO='+JSON.stringify(out));console.log(out.length,out.flat().length)
