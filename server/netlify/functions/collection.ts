// Collection membership only; no badge awards and no user-supplied storage keys.
import { authUser } from './me';
import registry from '../../../src/data/reader-collections.json';
export const config = { path: '/api/collection' };
const ORIGINS = new Set(['https://inukasastudio.com','https://www.inukasastudio.com','https://inuyatadahiro.github.io']);
type Anchor={entryId:string};
type Manifest={enabled:boolean;seasonId:string;sourceVersion:string|null;collectibles:Anchor[]};
const allowed = new Map<string,Set<string>>();
for (const manifest of Object.values(registry) as Manifest[]) {
  if (manifest.enabled && manifest.sourceVersion) allowed.set(manifest.seasonId,new Set(manifest.collectibles.map(a=>a.entryId)));
}
async function kv<T>(...cmd:string[]):Promise<T>{
  const r=await fetch(process.env.KV_REST_API_URL??'',{method:'POST',headers:{Authorization:`Bearer ${process.env.KV_REST_API_TOKEN??''}`,'content-type':'application/json'},body:JSON.stringify(cmd)});
  const d=await r.json() as {result:T;error?:string};
  if(!r.ok||d.error)throw new Error('storage unavailable');
  return d.result;
}
const key=(uid:number,season:string)=>`collection:v1:${uid}:${season}`;
export default async function handler(req:Request):Promise<Response>{
  const origin=req.headers.get('origin')??'';
  const headers={'access-control-allow-origin':ORIGINS.has(origin)?origin:'https://inukasastudio.com','access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'content-type, authorization','cache-control':'no-store',vary:'origin'};
  const json=(d:unknown,status=200)=>new Response(JSON.stringify(d),{status,headers:{...headers,'content-type':'application/json'}});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(!['GET','POST'].includes(req.method))return json({ok:false,error:'method'},405);
  try {
    const user=await authUser(req);
    if(!user||!Number.isSafeInteger(user.uid)||user.uid<=0)return json({ok:false,error:'请重新登录'},401);
    if(req.method==='POST'){
      const raw=await req.text();
      if(raw.length>24000)return json({ok:false,error:'request too large'},413);
      let body;
      try{body=JSON.parse(raw);}catch{return json({ok:false,error:'invalid JSON'},400);}
      if(body?.uid!==user.uid||!Array.isArray(body?.items)||body.items.length>100)return json({ok:false,error:'invalid collection'},400);
      const grouped=new Map<string,Set<string>>();
      for(const item of body.items){
        if(!item||typeof item.seasonId!=='string'||typeof item.entryId!=='string'||!allowed.get(item.seasonId)?.has(item.entryId))return json({ok:false,error:'未开放的收集词条'},400);
        if(!grouped.has(item.seasonId))grouped.set(item.seasonId,new Set());
        grouped.get(item.seasonId)!.add(item.entryId);
      }
      for(const [season,ids] of grouped)if(ids.size)await kv<number>('SADD',key(user.uid,season),...ids);
    }
    const keys:string[]=[];
    for(const [season,ids] of allowed){
      if(!ids.size)continue;
      const saved=await kv<string[]>('SMEMBERS',key(user.uid,season));
      for(const id of saved??[])if(ids.has(id))keys.push(season+'/'+id);
    }
    return json({ok:true,uid:user.uid,keys});
  }catch{return json({ok:false,error:'收集同步暂不可用'},503);}
}
