import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// Private route estimator. The origin is retrieved from encrypted Vault storage via a service-role-only RPC.
Deno.serve(async (req: Request) => {
 const allowedOrigin=Deno.env.get("RILL_ALLOWED_ORIGIN")?.trim(),requestOrigin=req.headers.get("Origin")||"",originAllowed=!allowedOrigin||requestOrigin===allowedOrigin;
 const cors:Record<string,string>={"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
 if(originAllowed&&requestOrigin)cors["Access-Control-Allow-Origin"]=requestOrigin;else if(!allowedOrigin)cors["Access-Control-Allow-Origin"]="*";
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(!originAllowed)return json({ok:false,error:"Origin not allowed"},403,cors);
 if(req.method!=="POST")return json({ok:false,error:"Method not allowed"},405,cors);
 let origin:{lat:number;lng:number};try{origin=await getPrivateOrigin();}catch{return json({ok:false,error:"Private route origin is not configured or could not be resolved"},503,cors);}
 let body:{latitude?:number;longitude?:number};try{body=await req.json();}catch{return json({ok:false,error:"Invalid request"},400,cors);}
 const lat=Number(body.latitude),lng=Number(body.longitude);
 if(!validCoordinate(lat,lng)||lat<4||lat>12||lng< -4||lng>2)return json({ok:false,error:"A valid Ghana map location is required"},400,cors);
 try{
  const base=(Deno.env.get("RILL_ROUTE_BASE_URL")||"https://router.project-osrm.org").replace(/\/$/,"");
  const response=await fetch(base+"/route/v1/driving/"+origin.lng+","+origin.lat+";"+lng+","+lat+"?overview=false&alternatives=false&steps=false",{signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new Error("Route provider unavailable");
  const route=await response.json(),metres=Number(route?.routes?.[0]?.distance);
  if(route.code!=="Ok"||!Number.isFinite(metres)||metres<0||metres>300000)throw new Error("No route");
  return json({ok:true,distance_km:Math.round(metres/100)/10,travel_fee:null,travel_mode:"public_transport",requires_confirmation:true,currency:"GHS",indicative:true},200,cors);
 }catch{return json({ok:false,error:"Could not calculate a driving route"},502,cors);}
});
async function getPrivateOrigin():Promise<{lat:number;lng:number}>{
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key)throw new Error("Server credentials unavailable");
 const db=createClient(url,key);
 const {data,error}=await db.rpc("rill_edge_secret",{secret_name:"RILL_ORIGIN_MAPS_URL"});
 if(error||typeof data!=="string"||!data)throw new Error("Private origin secret unavailable");
 const mapsUrl=data,parsed=new URL(mapsUrl);
 if(parsed.protocol!=="https:"||!["maps.app.goo.gl","goo.gl","www.google.com","google.com","maps.google.com"].includes(parsed.hostname))throw new Error("Invalid Maps URL");
 const response=await fetch(mapsUrl,{redirect:"follow",signal:AbortSignal.timeout(10000)}),finalUrl=response.url||mapsUrl;
 const patterns=[/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,/[?&](?:q|query|destination)=(-?\d+(?:\.\d+)?)[,%20]+(-?\d+(?:\.\d+)?)/];
 for(const candidate of [finalUrl,decodeURIComponent(finalUrl)])for(const pattern of patterns){const m=candidate.match(pattern);if(m){const lat=Number(m[1]),lng=Number(m[2]);if(isGhanaCoordinate(lat,lng))return{lat,lng};}}
 throw new Error("Could not resolve Maps coordinates");
}
function isGhanaCoordinate(lat:number,lng:number){return validCoordinate(lat,lng)&&lat>=4&&lat<=12&&lng>=-4&&lng<=2;}
function validCoordinate(lat:number,lng:number){return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180;}
function json(data:unknown,status=200,headers:Record<string,string>={}){return new Response(JSON.stringify(data),{status,headers:{...headers,"Content-Type":"application/json"}});}