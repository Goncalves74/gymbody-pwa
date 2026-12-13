export default {async fetch(request,env){
 const url=new URL(request.url);
 const origin='https://goncalves74.github.io';
 const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':origin};
 if(url.pathname==='/access'&&request.method==='POST'){
 if(request.headers.get('Origin')!==origin)return new Response(null,{status:403});
 const day=new Date().toISOString().slice(0,10);
 await env.DB.prepare('INSERT INTO daily_access(day,total) VALUES (?,1) ON CONFLICT(day) DO UPDATE SET total=total+1').bind(day).run();
 return new Response(null,{status:204,headers});
 }
 if(url.pathname==='/unique'&&request.method==='POST'){
 if(request.headers.get('Origin')!==origin)return new Response(null,{status:403});
 const id=await request.text();
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return new Response(null,{status:400,headers});
 const day=new Date().toISOString().slice(0,10);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id)))).map(x=>x.toString(16).padStart(2,'0')).join('');
 await env.DB.batch([env.DB.prepare('INSERT OR IGNORE INTO installations(id,first_day) VALUES (?,?)').bind(hash,day),env.DB.prepare('INSERT OR IGNORE INTO installation_days(day,id) VALUES (?,?)').bind(day,hash)]);
 return new Response(null,{status:204,headers});
 }
 if(url.pathname==='/stats'&&request.method==='GET'){
 if(!env.ADMIN_TOKEN||request.headers.get('Authorization')!=='Bearer '+env.ADMIN_TOKEN)return new Response(null,{status:401,headers:{'Cache-Control':'no-store'}});
 const rows=await env.DB.prepare('SELECT day,total FROM daily_access ORDER BY day DESC').all();
 return Response.json(rows.results,{headers:{'Cache-Control':'no-store'}});
 }
 return new Response(null,{status:404});
}};