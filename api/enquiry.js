'use strict';
const crypto=require('node:crypto');
const allowedServices=new Set(['Strategy','Content','Branding','Growth']);
const rate=new Map(), WINDOW=10*60*1000, MAX=5;
function validate(input){
 if(!input||typeof input!=='object'||Array.isArray(input))return{error:'Invalid enquiry.'};
 const get=(key,max,required=false)=>{const v=input[key];if(v===undefined&&!required)return '';if(typeof v!=='string'||v.length>max)return null;const s=v.trim();return required&&!s?null:s};
 const name=get('name',100,true), company=get('company',120), email=get('email',180,true), phone=get('phone',30), message=get('message',2500,true);
 if([name,company,email,phone,message].some(x=>x===null)||!/^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]+$/.test(email)||/[\r\n]/.test(name))return{error:'Please check your contact details and project description.'};
 if(input.website||typeof input.elapsed!=='number'||input.elapsed<1200||input.consent!==true)return{error:'Please complete the form and consent notice.'};
 if(!Array.isArray(input.services)||!input.services.length||input.services.length>4||input.services.some(x=>!allowedServices.has(x)))return{error:'Please select a valid service.'};
 return{data:{name,company,email,phone,message,services:[...new Set(input.services)]}};
}
function allow(key,now=Date.now()){
 for(const[k,v]of rate)if(now-v.start>WINDOW)rate.delete(k);
 if(rate.size>4000)return false;
 const old=rate.get(key)||{start:now,count:0};old.count++;rate.set(key,old);return old.count<=MAX;
}
function response(res,status,body){return res.status(status).json(body)}
async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return response(res,405,{error:'Method not allowed.'})}
 const origin=process.env.SITE_ORIGIN;
 if(!origin||!process.env.RESEND_API_KEY||!process.env.ENQUIRY_FROM||!process.env.ENQUIRY_TO)return response(res,503,{error:'Email delivery is not configured.'});
 if(req.headers.origin!==origin)return response(res,403,{error:'Request origin not allowed.'});
 if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))return response(res,415,{error:'Expected JSON.'});
 const length=Number(req.headers['content-length']||0);if(length>16000)return response(res,413,{error:'Enquiry is too large.'});
 let body=req.body;try{if(typeof body==='string'){if(Buffer.byteLength(body)>16000)return response(res,413,{error:'Enquiry is too large.'});body=JSON.parse(body)}if(Buffer.byteLength(JSON.stringify(body||{}))>16000)return response(res,413,{error:'Enquiry is too large.'})}catch{return response(res,400,{error:'Invalid enquiry.'})}
 const rawIp=String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
 // Short-lived process-local counter; use a distributed edge rate limit for production.
 const key=crypto.createHash('sha256').update(rawIp).digest('hex');if(!allow(key)){res.setHeader('Retry-After','600');return response(res,429,{error:'Please wait before trying again.'})}
 const checked=validate(body);if(checked.error)return response(res,400,{error:checked.error});const d=checked.data;
 const text=['Name: '+d.name,'Company: '+(d.company||'Not supplied'),'Email: '+d.email,'Phone: '+(d.phone||'Not supplied'),'Services: '+d.services.join(', '),'','Project details:',d.message].join('\n');
 try{
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.RESEND_API_KEY},body:JSON.stringify({from:process.env.ENQUIRY_FROM,to:[process.env.ENQUIRY_TO],reply_to:d.email,subject:'New Fourwell project enquiry',text}),signal:AbortSignal.timeout(12000)});
  if(!r.ok)return response(res,502,{error:'Email provider unavailable. Please try later.'});
  const receipt=await r.json();if(!receipt.id)return response(res,502,{error:'Email provider did not accept the message.'});
  return response(res,200,{ok:true});
 }catch{return response(res,502,{error:'Email service unavailable. Please contact us directly.'})}
}
module.exports=handler;module.exports.validate=validate;module.exports.allow=allow;
