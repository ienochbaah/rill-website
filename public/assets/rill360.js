(function(){
"use strict";
var cfg=window.RILL360_CONFIG={
 baseLocation:"Kasoa",maxEstimatorRadiusKm:50,discountLabourPercent:10,
 travelAllowancePerVisit:{zone1:0,zone2:50,zone3:100,zone4:150},
 estatePlans:[
  {id:"estate-essential",label:"Essential",minUnits:1,maxUnits:10,baseMonthly:1000,visitsPerMonth:1,visitLabel:"Monthly",minorMinutes:60,emergencies:"1 included emergency attendance per quarter"},
  {id:"estate-plus-11-20",label:"Plus",minUnits:11,maxUnits:20,baseMonthly:2400,visitsPerMonth:2,visitLabel:"Every 2 weeks",minorMinutes:90,emergencies:"2 included emergency attendances per quarter"},
  {id:"estate-plus-21-30",label:"Plus",minUnits:21,maxUnits:30,baseMonthly:2900,visitsPerMonth:2,visitLabel:"Every 2 weeks",minorMinutes:90,emergencies:"2 included emergency attendances per quarter"},
  {id:"estate-partner-31-50",label:"Partner",minUnits:31,maxUnits:50,baseMonthly:4500,visitsPerMonth:4,visitLabel:"Weekly",minorMinutes:120,emergencies:"4 included emergency attendances per quarter"}
 ],
 commercialPlans:[
  {id:"business-essential",label:"Business Essential",minWashrooms:1,maxWashrooms:2,baseMonthly:450,visitsPerMonth:1,visitLabel:"Monthly",minorMinutes:30,emergencies:"1 included emergency attendance every 6 months"},
  {id:"building-care",label:"Building Care",minWashrooms:3,maxWashrooms:6,baseMonthly:900,visitsPerMonth:1,visitLabel:"Monthly",minorMinutes:60,emergencies:"1 included emergency attendance per quarter"},
  {id:"high-use-7-10",label:"High-Use Care",minWashrooms:7,maxWashrooms:10,baseMonthly:1800,visitsPerMonth:2,visitLabel:"Every 2 weeks",minorMinutes:90,emergencies:"2 included emergency attendances per quarter"},
  {id:"high-use-11-15",label:"High-Use Care",minWashrooms:11,maxWashrooms:15,baseMonthly:2400,visitsPerMonth:2,visitLabel:"Every 2 weeks",minorMinutes:90,emergencies:"2 included emergency attendances per quarter"}
 ],
 commercialAdders:{kitchenOrLaundry:200,multipleFloors:150,afterHoursVisits:300},
 homeownerCheck:{washrooms:{1:250,2:300,3:350},extraWashroom:50,extraKitchen:50,annex:100,cctvAddonDuringCheckFrom:250,bookingDeposit:100},
 audit:{smallBusiness:500,commercialBuilding:750,largeHighUse:1000},
 areas:{
  zone1:["Kasoa","Ofaakor","Akweley","Millennium City","Iron City","Tuba"],
  zone2:["Bawjiase","Kokrobite","Langma","Weija","Gbawe","Mallam","Anyaa","Ablekuma"],
  zone3:["Dansoman","Kaneshie","Circle","Osu","Labone","Cantonments","Airport","Dzorwulu","Achimota","Dome","Taifa","Amasaman","Pokuase"],
  zone4:["East Legon","Legon","Madina","Adenta","Spintex","Sakumono","Teshie","Nungua","Winneba"],
  custom:["Tema","Nsawam"]
 }
};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function options(a){return a.map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>'}).join("")}
window.RILL360_SITE_BOOT=function(){var path=String(location.pathname||"")+" "+String(location.hash||"");if(path.indexOf("/services/")>=0||path.indexOf("/book/")>=0||path.indexOf("/projects/")>=0||path.indexOf("/commercial/")>=0||path.indexOf("/property-assessment/")>=0||path.indexOf("/areas/")>=0){var root=document.getElementById("bundleRoot")||document.querySelector("main")||document.body;if(root.querySelector(".r360new"))return;if(root&&!root.querySelector(".r360-travel-note")){var n=document.createElement("p");n.className="r360-travel-note";n.textContent="Select your area to see an estimate with travel allowance included. No separate transport charge is added later. Areas outside the 50km coverage require a custom quotation.";var h=root.querySelector("h1");if(h&&h.parentNode)h.parentNode.insertBefore(n,h.nextSibling);}}};
window.RILL360_BOOT=function(){
 var root=document.getElementById("r360-estimator");if(!root||root.dataset.ready)return;root.dataset.ready="1";
 var type=document.getElementById("r360-type"),details=document.getElementById("r360-details"),area=document.getElementById("r360-area"),areaSearch=document.getElementById("r360-area-search"),amount=document.getElementById("r360-amount"),planName=document.getElementById("r360-plan"),copy=document.getElementById("r360-result-copy"),disclaimer=document.getElementById("r360-disclaimer"),send=document.getElementById("r360-send"),status=document.getElementById("r360-form-status"),latest=null;
 function money(n){return "GHS "+Math.round(n).toLocaleString("en-GH")}
 function field(id,label,html,full){return '<div class="field'+(full?' full':'')+'"><label for="'+id+'">'+label+'</label>'+html+'</div>'}
 function select(id,opts){return '<select id="'+id+'">'+opts+'</select>'}
 function renderFields(){
  var t=type.value,h="";
  if(t==="estate"){
   h='<span class="tag">Step 2 · Estate details</span><div class="fields" style="margin-top:12px">'+field("r360-units","Number of units",select("r360-units",'<option value="8">Up to 10 units</option><option value="15">11–20 units</option><option value="25">21–30 units</option><option value="40">31–50 units</option><option value="51">Over 50 units</option>'))+field("r360-tanks","Shared tanks or pumps?",select("r360-tanks",'<option>No</option><option>Yes</option>'))+field("r360-common","Common washrooms?",select("r360-common",'<option>No</option><option>Yes</option>'))+field("r360-drainage","Drainage concern?",select("r360-drainage",'<option>No</option><option>Yes</option>'))+field("r360-tenant","Current tenant complaints?",select("r360-tenant",'<option>No</option><option>Yes</option>'))+field("r360-term","Agreement term",select("r360-term",'<option>6-month pilot</option><option>12-month agreement</option>'))+'</div>';
  }else if(t==="commercial"){
   h='<span class="tag">Step 2 · Business details</span><div class="fields" style="margin-top:12px">'+field("r360-business","Business / building type",select("r360-business",options(["Office","School","Clinic","Church","Restaurant","Guest house","Hotel","Retail building","Warehouse","Event centre","Salon / barbershop","Shop / pharmacy","Factory","Other"])))+field("r360-washrooms","Number of washrooms",select("r360-washrooms",'<option value="2">1–2 washrooms</option><option value="5">3–6 washrooms</option><option value="8">7–10 washrooms</option><option value="13">11–15 washrooms</option><option value="16">Over 15 washrooms</option>'))+field("r360-floors","Number of floors",'<input id="r360-floors" type="number" min="1" value="1">')+field("r360-kitchen","Commercial kitchen or laundry?",select("r360-kitchen",'<option value="no">No</option><option value="yes">Yes</option>'))+field("r360-footfall","Footfall",select("r360-footfall",'<option value="normal">Normal</option><option value="high">High public use</option>'))+field("r360-afterhours","After-hours scheduled visits?",select("r360-afterhours",'<option value="no">No</option><option value="yes">Yes</option>'))+field("r360-frequency","High-use visit frequency",select("r360-frequency",'<option value="biweekly">Every 2 weeks</option><option value="weekly">Weekly</option>'))+field("r360-multifloor","Separate washroom blocks on multiple floors?",select("r360-multifloor",'<option value="no">No</option><option value="yes">Yes</option>'))+field("r360-cdrain","Drainage concern?",select("r360-cdrain",'<option>No</option><option>Yes</option>'))+'</div><div class="field" style="margin-top:12px"><label for="r360-audit">Request type</label>'+select("r360-audit",'<option value="agreement">RILL360 maintenance agreement estimate</option><option value="small">Small business audit — from GHS 500</option><option value="building">Commercial building audit — from GHS 750</option><option value="large">Large / high-use audit — from GHS 1,000</option>')+'</div><p class="hint">Weekly scheduled visits or more than 15 washrooms require a custom quotation.</p>';
  }else{
   h='<span class="tag">Step 2 · Home details</span><div class="fields" style="margin-top:12px">'+field("r360-wash","Number of washrooms",select("r360-wash",'<option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option>'))+field("r360-kitchens","Number of kitchens",select("r360-kitchens",'<option value="1">1</option><option value="2">2</option><option value="3">3</option>'))+field("r360-annex","Boys quarters or annex?",select("r360-annex",'<option value="no">No</option><option value="yes">Yes</option>'))+field("r360-homepump","Tank or pump present?",select("r360-homepump",'<option>No</option><option>Yes</option>'))+field("r360-cctv","Add CCTV during the check?",select("r360-cctv",'<option value="no">No</option><option value="yes">Yes — from GHS 250</option>'))+'</div><p class="hint">GHS 100 booking deposit, credited toward the final price. Balance after the visit and report.</p>';
  }
  details.innerHTML=h;details.querySelectorAll("input,select").forEach(function(el){el.addEventListener("change",update);el.addEventListener("input",update)});
  update();
 }
 function selectedZone(){
  var v=area.value;if(!v)return null;
  for(var z of ["zone1","zone2","zone3","zone4"]){if(cfg.areas[z].indexOf(v)>=0)return z}
  if(v==="__notlisted")return "unknown";return "custom";
 }
 function update(){
  var t=type.value,z=selectedZone(),zoneFee=z&&cfg.travelAllowancePerVisit[z],result={ok:false,price:null,plan:"",html:"",note:"",custom:false};
  if(!z){result.note="Choose an area to calculate your estimate."}
  else if(z==="unknown"){result.custom=true;result.note="RILL will confirm your area and coverage before giving a final price."}
  else if(z==="custom"){result.custom=true;result.note="This area requires a custom quotation. No automatic final price is shown."}
  else if(t==="estate"){
   var units=Number(document.getElementById("r360-units").value),plan=cfg.estatePlans.find(function(x){return units>=x.minUnits&&units<=x.maxUnits});
   if(!plan){result.custom=true;result.note="Over 50 units requires a custom quotation."}
   else{var travel=zoneFee*plan.visitsPerMonth,total=plan.baseMonthly+travel;result={ok:true,price:total,basePrice:plan.baseMonthly,adders:0,travelPerVisit:zoneFee,visitsPerMonth:plan.visitsPerMonth,internalTravel:travel,plan:"Estate "+plan.label,html:"<ul class='included'><li>"+plan.visitLabel+" scheduled shared-systems inspection.</li><li>Up to "+plan.minorMinutes+" minutes of minor-fix labour per visit.</li><li>Photo report and service record.</li><li>Priority Response · "+plan.emergencies+".</li><li>One free CCTV drainage inspection each contract year.</li><li>Next step: book a property walkthrough.</li><li>Flat 10% off eligible additional labour.</li></ul>",note:"Final agreement price is confirmed after walkthrough. Monthly invoice in advance."}}
  }else if(t==="commercial"){
   var audit=document.getElementById("r360-audit").value,w=Number(document.getElementById("r360-washrooms").value),frequency=document.getElementById("r360-frequency").value,high=document.getElementById("r360-footfall").value==="high",after=document.getElementById("r360-afterhours").value==="yes",kitchen=document.getElementById("r360-kitchen").value==="yes",multi=document.getElementById("r360-multifloor").value==="yes",floors=Number(document.getElementById("r360-floors").value||1);
   if(audit!=="agreement"){var ab={small:cfg.audit.smallBusiness,building:cfg.audit.commercialBuilding,large:cfg.audit.largeHighUse}[audit];result={ok:true,price:ab+zoneFee,basePrice:ab,adders:0,travelPerVisit:zoneFee,visitsPerMonth:1,internalTravel:zoneFee,plan:"Commercial Plumbing Audit",html:"<ul class='included'><li>Inspection and minor tightening within agreed time.</li><li>Photo report and priced priority list.</li><li>Audit fee credited toward first month if an agreement is signed within 30 days.</li><li>Next step: book the commercial audit.</li></ul>",note:"Audit estimate includes travel allowance. Final audit price depends on scope."}}
   else if(w>15){result.custom=true;result.note="More than 15 washrooms requires an assessment and custom quotation."}else if(frequency==="weekly"){result.custom=true;result.note="Weekly scheduled visits require an assessment and custom quotation."}
   else if(high&&w<7){var hp=cfg.commercialPlans[2],add=(kitchen?200:0)+(multi&&floors>1?150:0)+(after?300:0),total=hp.baseMonthly+add+zoneFee*hp.visitsPerMonth;result={ok:true,price:total,basePrice:hp.baseMonthly,adders:add,travelPerVisit:zoneFee,visitsPerMonth:hp.visitsPerMonth,internalTravel:zoneFee*hp.visitsPerMonth,plan:hp.label,html:"<ul class='included'><li>Every 2 weeks · up to 90 minutes minor-fix labour by agreement.</li><li>Washroom uptime checklist and monthly one-page report.</li><li>Staff fault-reporting by WhatsApp or QR-style prompt and agreed minor-parts approval limit. Out-of-hours scheduled visits can be agreed for restaurants, clinics and schools.</li><li>Priority Response · 2 included emergency attendances per quarter.</li><li>Annual free CCTV drainage inspection.</li><li>Next step: book a walkthrough or commercial audit.</li><li>Flat 10% off eligible labour.</li></ul>",note:"High public use requires walkthrough confirmation."}}
   else{
    var cp=cfg.commercialPlans.find(function(x){return w>=x.minWashrooms&&w<=x.maxWashrooms});
    if(!cp){result.custom=true;result.note="This washroom count or weekly visit requirement needs a custom quotation."}
    else if(after&&false){result.custom=true}
    else{var add2=(kitchen?200:0)+(multi&&floors>1?150:0)+(after?300:0),total2=cp.baseMonthly+add2+zoneFee*cp.visitsPerMonth;result={ok:true,price:total2,basePrice:cp.baseMonthly,adders:add2,travelPerVisit:zoneFee,visitsPerMonth:cp.visitsPerMonth,internalTravel:zoneFee*cp.visitsPerMonth,plan:cp.label,html:"<ul class='included'><li>"+cp.visitLabel+" scheduled visit · up to "+cp.minorMinutes+" minutes minor-fix labour.</li><li>Washroom uptime checklist, tanks, pumps, supply lines and drainage checks.</li><li>Monthly one-page photo report and staff fault-reporting process.</li><li>Priority Response · "+cp.emergencies+".</li><li>One free CCTV drainage inspection each contract year.</li><li>Flat 10% off eligible labour.</li></ul>",note:"Final agreement price is confirmed after walkthrough or audit."}}
   }
  }else{
   var wash=Number(document.getElementById("r360-wash").value),kitchens=Number(document.getElementById("r360-kitchens").value),annex=document.getElementById("r360-annex").value==="yes",cctv=document.getElementById("r360-cctv").value==="yes";
   var base=cfg.homeownerCheck.washrooms[wash]||cfg.homeownerCheck.washrooms[3]+(wash-3)*cfg.homeownerCheck.extraWashroom;
   if(wash>3)base=cfg.homeownerCheck.washrooms[3]+(wash-3)*cfg.homeownerCheck.extraWashroom;
   var basePrice=base,adders=(kitchens-1)*cfg.homeownerCheck.extraKitchen+(annex?cfg.homeownerCheck.annex:0)+(cctv?cfg.homeownerCheck.cctvAddonDuringCheckFrom:0);
   base+=adders;
   result={ok:true,price:base+zoneFee,basePrice:basePrice,adders:adders,travelPerVisit:zoneFee,visitsPerMonth:1,internalTravel:zoneFee,plan:"RILL Plumbing Check",html:"<ul class='included'><li>Whole-home plumbing check and minor tightening during the visit.</li><li>Photo report within 24 hours and priced priority list.</li><li>10% off eligible repair labour approved within 14 days.</li><li>GHS 100 booking deposit, credited toward the final price.</li><li>No subscription. One clear check.</li></ul>",note:"Materials and replacement parts are separate. No repair begins without your approval and price."}
  }
  latest={type:t,zone:z,area:area.value,result:result,fee:zoneFee};
  planName.textContent=result.plan|| (result.custom?"Custom quotation / confirmation":"Select your area");
  amount.textContent=result.ok?money(result.price)+(t==="homeowner"?" one-off":(document.getElementById("r360-audit")&&document.getElementById("r360-audit").value!=="agreement"?" one-off":"/month")):"Price to be confirmed";
  amount.classList.toggle("no-price",result.custom||!result.ok);
  copy.innerHTML=result.html||("<p>"+(result.note||"Choose your property details and area.")+"</p>");
  disclaimer.textContent=result.note||"Travel allowance included. Materials and major works are quoted and approved separately.";
  var travel=root.querySelector(".travel");travel.textContent=z&&z.indexOf("zone")===0?"Travel allowance included.":"Travel allowance included once the area is confirmed.";
 }
 function summary(){
  var r=latest||{},d=r.result||{},t=r.type,vals=[];
  vals.push("RILL360 enquiry", "Customer type: "+t,"Area: "+(r.area==="__notlisted"?"Not listed":(r.area||"Not selected")),"Area listed: "+(r.area==="__notlisted"?"No — manual confirmation required":"Yes / requires coverage check"),"Zone / distance band: "+(r.zone||"Not selected"),"Recommended: "+(d.plan||"To be confirmed"),"Base price: "+(d.basePrice==null?"To be confirmed":money(d.basePrice)),"Commercial / property adders: "+(d.adders==null?"To be confirmed":money(d.adders)),"Internal travel allowance per visit: "+(d.travelPerVisit==null?"To be confirmed":money(d.travelPerVisit)),"Internal travel allowance total: "+(d.internalTravel==null?"To be confirmed":money(d.internalTravel)),"Visits per month: "+(isOneOff?"Not applicable — one-off":(d.visitsPerMonth==null?"To be confirmed":d.visitsPerMonth)),"Final estimate: "+(d.ok?money(d.price)+(isOneOff?" one-off":"/month"):"Custom quotation / confirmation"),"Customer-facing note: Travel allowance included.");
  details.querySelectorAll("input,select").forEach(function(x){if(x.id)vals.push(x.id+": "+x.value)});
  vals.push("Current issues: "+Array.from(root.querySelectorAll("#r360-issues input:checked")).map(function(x){return x.value}).join(", "));
  vals.push("Name: "+document.getElementById("r360-name").value,"Phone: "+document.getElementById("r360-phone").value,"Property: "+document.getElementById("r360-property-name").value,"Preferred date: "+document.getElementById("r360-date").value,"Access notes: "+document.getElementById("r360-access").value,"Consent: "+(document.getElementById("r360-consent").checked?"Yes":"No"));
  return vals.join("\n");
 }
 type.addEventListener("change",renderFields);area.addEventListener("change",update);if(areaSearch){areaSearch.addEventListener("input",function(){var q=areaSearch.value.trim().toLowerCase();Array.from(area.options).forEach(function(o){o.hidden=!!q&&o.value!==""&&o.value!=="__notlisted"&&o.textContent.toLowerCase().indexOf(q)<0;});});}

 function customerSummary(){
  var d=latest&&latest.result||{},areaName=area.value==="__notlisted"?"Not listed":area.value;
  var estimate=d.ok?money(d.price)+(latest.type==="homeowner"?" one-off":(document.getElementById("r360-audit")&&document.getElementById("r360-audit").value!=="agreement"?" one-off":"/month")):"Custom quotation after RILL review";
  return ["RILL360 enquiry","Property type: "+(latest.type==="estate"?"Estate or apartment block":latest.type==="commercial"?"Commercial building / business":"Homeowner / landlord"),"Area: "+areaName,"Recommended: "+(d.plan||"To be confirmed"),"Estimate: "+estimate,"Travel allowance included.","Name: "+document.getElementById("r360-name").value.trim(),"Phone / WhatsApp: "+document.getElementById("r360-phone").value.trim(),"Property: "+document.getElementById("r360-property-name").value.trim(),"Preferred date / walkthrough: "+document.getElementById("r360-date").value.trim(),"Access notes: "+document.getElementById("r360-access").value.trim(),"Current issues: "+Array.from(root.querySelectorAll("#r360-issues input:checked")).map(function(x){return x.value}).join(", ")].join("\n");
 }
 type.addEventListener("change",renderFields);area.addEventListener("change",update);if(areaSearch){areaSearch.addEventListener("input",function(){var q=areaSearch.value.trim().toLowerCase();Array.from(area.options).forEach(function(o){o.hidden=!!q&&o.value!==""&&o.value!=="__notlisted"&&o.textContent.toLowerCase().indexOf(q)<0;});});}
 send.addEventListener("click",async function(){
  var name=document.getElementById("r360-name").value.trim(),phone=document.getElementById("r360-phone").value.trim(),consent=document.getElementById("r360-consent").checked;
  if(name.length<2||phone.length<7||!consent||!area.value){status.textContent="Please enter a valid name and phone number, select an area and agree to be contacted.";return}
  if(!latest||(!latest.result.ok&&!latest.result.custom)){status.textContent="Please complete the property details first.";return}
  var cfgClient=window.RILL_CFG||{},d=latest.result,customerType=latest.type,issues=Array.from(root.querySelectorAll("#r360-issues input:checked")).map(function(x){return x.value});
  var propertyType=customerType==="estate"?"Estate or apartment block":customerType==="commercial"?(document.getElementById("r360-business").value||"Commercial building"):"Residential property";
  var selectedService={id:d.plan?d.plan.toLowerCase().replace(/[^a-z0-9]+/g,"-"):"rill360-custom",label:d.plan||"RILL360 custom quotation",group:"RILL360",low:d.ok?d.price:null,high:null,base_price:d.basePrice==null?null:d.basePrice,adders:d.adders==null?null:d.adders,internal_travel:d.internalTravel==null?null:d.internalTravel,travel_per_visit:d.travelPerVisit==null?null:d.travelPerVisit,visits_per_month:(customerType==="homeowner"||(customerType==="commercial"&&document.getElementById("r360-audit")&&document.getElementById("r360-audit").value!=="agreement"))?null:(d.visitsPerMonth==null?null:d.visitsPerMonth)};
  var payload={name:name,phone:phone,email:null,request_type:customerType==="homeowner"?"Book a service":"Commercial enquiry",service:selectedService.label,selected_services:[selectedService],property_type:propertyType,location:area.value==="__notlisted"?"Not listed":area.value,address:null,preferred_time:document.getElementById("r360-date").value.trim()||null,description:summary(),preferred_date:null,estimate_low:d.ok?d.price:null,estimate_high:null,location_fee:d.internalTravel==null?0:d.internalTravel,route_distance_km:null,estimate_label:d.ok?"Indicative RILL360 estimate; travel allowance included":"Custom quotation after review; travel allowance included",latitude:null,longitude:null,location_method:"manual",urgency:issues.indexOf("Urgent fault")>=0?"Urgent":"Standard request",photo_paths:[],status:"new"};
  if(!cfgClient.supabaseUrl||!cfgClient.supabaseAnonKey){
   status.textContent="Online enquiry is not connected. You can send the customer-facing request summary to RILL on WhatsApp.";
   var fallback=document.createElement("a");fallback.href="https://wa.me/233531399010?text="+encodeURIComponent(customerSummary());fallback.target="_blank";fallback.rel="noopener";fallback.textContent=" Send via WhatsApp";status.appendChild(fallback);return;
  }
  send.disabled=true;send.textContent="Sending request…";status.textContent="Submitting your RILL360 enquiry securely…";
  try{
   var base=cfgClient.supabaseUrl.replace(/\/+$/,"");
   var response=await fetch(base+"/rest/v1/booking_requests",{method:"POST",headers:{"Content-Type":"application/json","apikey":cfgClient.supabaseAnonKey,"Authorization":"Bearer "+cfgClient.supabaseAnonKey,"Prefer":"return=representation"},body:JSON.stringify(payload)});
   if(!response.ok)throw new Error("Request could not be saved ("+response.status+").");
   var rows=await response.json(),saved=rows&&rows[0];if(!saved||!saved.id)throw new Error("RILL did not return a request reference.");
   var reference="RILL-"+new Date(saved.created_at||Date.now()).toISOString().slice(0,10).replace(/-/g,"")+"-"+saved.id.replace(/-/g,"").slice(-6).toUpperCase();
   var notify=await fetch(base+"/functions/v1/rill-booking-notify",{method:"POST",headers:{"Content-Type":"application/json","apikey":cfgClient.supabaseAnonKey,"Authorization":"Bearer "+cfgClient.supabaseAnonKey},body:JSON.stringify({action:"new_booking",booking_id:saved.id})});
   var customerEstimate=d.ok?money(d.price)+(customerType==="homeowner"?" one-off":(document.getElementById("r360-audit")&&document.getElementById("r360-audit").value!=="agreement"?" one-off":"/month")):"Custom quotation after RILL review";
   status.textContent="Request received. Your RILL reference is "+reference+". Estimate: "+customerEstimate+". Travel allowance included. This is not an appointment confirmation; RILL will review the details and contact you to confirm the next step."+(notify.ok?"":" Your request is saved, but the email alert could not be sent; RILL can still review it in the admin dashboard.");
   send.textContent="Request received ✓";
  }catch(err){
   status.textContent="We could not save the online enquiry. You can send the request to RILL by WhatsApp instead.";
   send.disabled=false;send.textContent="Try sending again";
   var fallback2=document.createElement("a");fallback2.href="https://wa.me/233531399010?text="+encodeURIComponent(customerSummary());fallback2.target="_blank";fallback2.rel="noopener";fallback2.textContent=" Send via WhatsApp";status.appendChild(fallback2);
  }
 });

 root.querySelectorAll("#r360-issues input").forEach(function(x){x.addEventListener("change",update)});
 renderFields();
};
})();
