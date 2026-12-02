import {timingSafeEqual} from 'node:crypto';
export const runtime='nodejs';
export const maxDuration=300;
export const dynamic='force-dynamic';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req){
 const secret=process.env.DASHBOARD_PASSWORD,key=process.env.GEMINI_API_KEY;
 if(!secret||!key)return json({error:'Configure DASHBOARD_PASSWORD and GEMINI_API_KEY.'},503);
 const a=Buffer.from(req.headers.get('x-dashboard-password')||''),b=Buffer.from(secret);
 if(a.length!==b.length||!timingSafeEqual(a,b))return json({error:'Unauthorized'},401);
 if(Number(req.headers.get('content-length'))>3900000)return json({error:'Images too large.'},413);
 try{
 const {prompt,images,confirmed}=await req.json();
 if(confirmed!==true||typeof prompt!=='string'||!prompt.trim()||prompt.length>24000||!Array.isArray(images)||images.length!==4)return json({error:'Provide a prompt, four reference images and cost approval.'},400);
 if(images.some(i=>!['image/jpeg','image/png','image/webp'].includes(i.mime_type)||typeof i.data!=='string'||!/^[-A-Za-z0-9+/=]+$/.test(i.data))||images.reduce((s,i)=>s+i.data.length,0)>3500000)return json({error:'Invalid or oversized reference images.'},400);
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{method:'POST',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({model:'gemini-omni-1.2-flash',input:[...images.map(i=>({type:'image',mime_type:i.mime_type,data:i.data})),{type:'text',text:prompt}],response_format:{type:'video',aspect_ratio:'9:16',duration:'10s',resolution:'720p'}}),signal:AbortSignal.timeout(270000)});
 const j=await r.json();if(!r.ok)return json({error:`Google API returned ${r.status}. Check billing, model availability and reference permissions.`},502);
 const video=j.steps?.filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).find(c=>c.type==='video'&&c.data);
 if(!video)return json({error:`No inline video returned (status: ${j.status||'unknown'}). Do not retry blindly; check Google billing.`},502);
 return new Response(Buffer.from(video.data,'base64'),{headers:{'Content-Type':'video/mp4','Cache-Control':'no-store'}});
 }catch{return json({error:'Generation failed or timed out. Check Google billing before retrying.'},502);}
}
