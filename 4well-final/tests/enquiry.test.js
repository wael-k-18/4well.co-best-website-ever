const test=require('node:test'),assert=require('node:assert/strict'),{validate,allow}=require('../api/enquiry');
const good={name:'Test Person',company:'Test business',email:'test@example.com',phone:'',services:['Strategy'],message:'A test enquiry.',consent:true,website:'',elapsed:4000};
test('valid minimal enquiry accepted',()=>assert.equal(validate(good).data.name,'Test Person'));
test('rejects invalid email',()=>assert.ok(validate({...good,email:'no'}).error));
test('rejects missing consent and spam fields',()=>{assert.ok(validate({...good,consent:false}).error);assert.ok(validate({...good,website:'spam'}).error);assert.ok(validate({...good,elapsed:99}).error)});
test('rejects oversized descriptions and unrecognised services',()=>{assert.ok(validate({...good,message:'a'.repeat(2501)}).error);assert.ok(validate({...good,services:['Fake']}).error)});
test('rejects empty service, null, array and header injection',()=>{assert.ok(validate({...good,services:[]}).error);assert.ok(validate(null).error);assert.ok(validate([]).error);assert.ok(validate({...good,email:'a@example.com\r\nBcc:x@y.com'}).error)});
test('rate limiting expires',()=>{const now=Date.now();for(let i=0;i<5;i++)assert.equal(allow('test',now),true);assert.equal(allow('test',now),false);assert.equal(allow('test',now+600001),true)});
test('endpoint fails closed without settings, accepts only confirmed provider success',async()=>{
 const handler=require('../api/enquiry'),keys=['SITE_ORIGIN','RESEND_API_KEY','ENQUIRY_FROM','ENQUIRY_TO'],old=Object.fromEntries(keys.map(k=>[k,process.env[k]])),oldFetch=global.fetch;
 function req(origin='https://test.invalid'){return{method:'POST',headers:{origin,'content-type':'application/json'},body:good,socket:{remoteAddress:'127.0.0.2'}}}
 function res(){return{code:0,body:null,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}}}
 try{for(const k of keys)delete process.env[k];let r=res();await handler(req(),r);assert.equal(r.code,503);
 Object.assign(process.env,{SITE_ORIGIN:'https://test.invalid',RESEND_API_KEY:'test-only',ENQUIRY_FROM:'test@example.com',ENQUIRY_TO:'test@example.com'});
 global.fetch=async()=>({ok:true,json:async()=>({id:'mock-id'})});
 r=res();await handler(req('https://wrong.invalid'),r);assert.equal(r.code,403);
 r=res();await handler(req(),r);assert.equal(r.code,200);assert.equal(r.body.ok,true);
 global.fetch=async()=>({ok:false});r=res();await handler(req(),r);assert.equal(r.code,502);
 }finally{global.fetch=oldFetch;for(const k of keys){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
});
