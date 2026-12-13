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
 if(url.pathname==='/stats'&&request.method==='GET'){
 if(!env.ADMIN_TOKEN||request.headers.get('Authorization')!=='Bearer '+env.ADMIN_TOKEN)return new Response(null,{status:401,headers:{'Cache-Control':'no-store'}});
 const rows=await env.DB.prepare('SELECT day,total FROM daily_access ORDER BY day DESC').all();
 return Response.json(rows.results,{headers:{'Cache-Control':'no-store'}});
 }
 return new Response(null,{status:404});
}};