const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const send = (res,status,data) => {res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const alphaUsage={day:'',count:0,active:false,last:0};
const matches=(header,token)=>{if(!token)return false;const a=Buffer.from(header||''),b=Buffer.from('Bearer '+token);return a.length===b.length&&crypto.timingSafeEqual(a,b);};
http.createServer(async (req,res)=>{
 const origin=req.headers.origin;
 if(origin && ['https://localhost','http://localhost','capacitor://localhost'].includes(origin)){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');}
 res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
 res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
 if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
 if(req.method==='GET' && req.url==='/health')return send(res,200,{status:'ok',service:'Helena Cloud',chatConfigured:Boolean(process.env.OPENROUTER_API_KEY&&process.env.HELENA_ACCESS_TOKEN)});
 if(req.method==='GET' && req.url==='/'){return send(res,200,{service:'Helena Cloud',health:'/health'});}
 if(req.method!=='POST'||req.url!=='/v1/chat/completions')return send(res,404,{error:'Not found'});
 const token=process.env.HELENA_ACCESS_TOKEN;
 if(!token||!process.env.OPENROUTER_API_KEY)return send(res,503,{error:'Server not configured'});
 const owner=matches(req.headers.authorization,token);
 const alpha=!owner&&matches(req.headers.authorization,process.env.HELENA_ALPHA_TOKEN);
 if(!owner&&!alpha)return send(res,401,{error:'Unauthorized'});
 if(alpha){
 const day=new Date().toISOString().slice(0,10);
 if(alphaUsage.day!==day){alphaUsage.day=day;alphaUsage.count=0;}
 if(alphaUsage.active||alphaUsage.count>=30||Date.now()-alphaUsage.last<5000){res.setHeader('Retry-After','60');return send(res,429,{error:'Alpha usage limit'});}
 alphaUsage.active=true;alphaUsage.count++;alphaUsage.last=Date.now();
 }
 try{
 let body='',size=0;
 for await(const chunk of req){size+=chunk.length;if(size>65536){return send(res,413,{error:'Request too large'});}body+=chunk;}
 const data=JSON.parse(body);
 if(!Array.isArray(data.messages)||data.messages.length>50||!data.messages.every(m=>m&&['user','assistant','system'].includes(m.role)&&typeof m.content==='string'))return send(res,400,{error:'Invalid messages'});
 const upstream=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENROUTER_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.HELENA_MODEL||'openrouter/free',messages:data.messages,max_tokens:alpha?768:1024,stream:false}),signal:AbortSignal.timeout(45000)});
 if(!upstream.ok)return send(res,upstream.status===429?429:502,{error:'AI provider unavailable'});
 return send(res,200,await upstream.json());
 }catch(e){return send(res,400,{error:'Request failed'});}finally{if(alpha)alphaUsage.active=false;}
}).listen(Number(process.env.PORT)||3000,'0.0.0.0');
