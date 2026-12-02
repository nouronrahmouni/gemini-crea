import { timingSafeEqual } from 'node:crypto';
import { accounts } from '../../../lib/accounts';
export const dynamic='force-dynamic';
export const maxDuration=60;
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req){
 const password=process.env.DASHBOARD_PASSWORD,key=process.env.WINDSOR_API_KEY;
 if(!password||!key)return reply({error:'Configure server environment variables first.'},503);
 const a=Buffer.from(req.headers.get('x-dashboard-password')||''),b=Buffer.from(password);
 if(a.length!==b.length||!timingSafeEqual(a,b))return reply({error:'Incorrect dashboard password.'},401);
 const p=new URL(req.url).searchParams,days=p.get('days')||'7',selection=p.get('account')||'all';
 if(!['1','7','14','30'].includes(days))return reply({error:'Invalid range.'},400);
 const selected=accounts.filter(a=>selection==='all'||selection===a.platform||selection===a.id);
 if(!selected.length)return reply({error:'Invalid account.'},400);
 const results=await Promise.all(selected.map(async a=>{
 const meta=a.platform==='facebook';
 const fields=meta?'date,campaign,campaign_id,campaign_status,objective,account_currency,spend,impressions,clicks,actions_omni_purchase,action_values_omni_purchase':'date,campaign,campaign_id,campaign_status,currency,spend,impressions,clicks,conversions,conversion_value';
 const url=new URL('https://connectors.windsor.ai/'+a.platform);
 url.search=new URLSearchParams({api_key:key,select_accounts:a.id,date_preset:days==='1'?'today':`last_${days}d`,fields}).toString();
 if(days==='1'){const date=new Date().toISOString().slice(0,10);url.searchParams.delete('date_preset');url.searchParams.set('date_from',date);url.searchParams.set('date_to',date);}
 try{const res=await fetch(url,{headers:{'User-Agent':'Windsor/1.0'},next:{revalidate:60},signal:AbortSignal.timeout(45000)});const j=await res.json();if(!res.ok||j.error||!Array.isArray(j.data))throw Error();return {rows:j.data.map(r=>({...r,platform:a.platform,account:a.name,account_id:a.id,account_currency:meta?r.account_currency:r.currency,actions_omni_purchase:meta?r.actions_omni_purchase:r.conversions,action_values_omni_purchase:meta?r.action_values_omni_purchase:r.conversion_value})),account:a.name};}catch{return {error:a.name};}
 }));
 const errors=results.filter(r=>r.error).map(r=>r.error);if(errors.length===selected.length)return reply({error:'Windsor data unavailable. Check API key, plan and account access.'},502);
 return reply({rows:results.flatMap(r=>r.rows||[]),errors,fetchedAt:new Date().toISOString()});
}
