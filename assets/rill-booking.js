(function(){
"use strict";
function init(){
 if(document.documentElement.dataset.rillBookingBound==="1")return;
 document.documentElement.dataset.rillBookingBound="1";
 document.addEventListener("submit",async function(e){
  var form=e.target;
  if(!form||form.id!=="rill-booking-form")return;
  var cfg=window.RILL_CFG||{};
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey)return; /* keep the existing WhatsApp fallback until configured */
  e.preventDefault();e.stopImmediatePropagation();
  var status=document.getElementById("rill-form-status"),button=document.getElementById("rill-submit");
  var val=function(id){var el=document.getElementById(id);return el?el.value.trim():"";};
  var selected=Array.prototype.slice.call(document.querySelectorAll("#rill-service-list label")).filter(function(x){var c=x.querySelector('input[type="checkbox"]');return c&&c.checked;}).map(function(x){var b=x.querySelector("b");return b?b.textContent.trim():"";}).filter(Boolean);
  if(!selected.length){status.textContent="Please select at least one service.";return;}
  var rates=(window.RILL_PRICING&&window.RILL_PRICING.rates)||[];
  var chosen=rates.filter(function(x){return selected.indexOf(x.label)!==-1;});
  var area=document.getElementById("rill-area-search"),areaName=area?area.value.trim():"",areaKnown=!!areaName;
  var known=chosen.filter(function(x){return x.low!=null;});
  var low=known.reduce(function(n,x){return n+Number(x.low||0);},0);
  var high=known.reduce(function(n,x){return n+Number(x.high==null?x.low:x.high||0);},0);
  var hasQuote=chosen.some(function(x){return x.low==null;});
  var payload={
   name:val("rill-name"),phone:val("rill-phone"),email:val("rill-email")||null,
   request_type:val("rill-request-type")||"Book a service",
   service:selected.join(", "),selected_services:chosen.map(function(x){return {id:x.id,label:x.label,group:x.group,low:x.low,high:x.high};}),
   property_type:val("rill-property")||null,location:areaName||null,address:val("rill-address"),
   preferred_time:val("rill-time"),description:val("rill-description")+"\nCoverage: "+(areaKnown?"Area supplied; final coverage to be confirmed":"Area not supplied"),
   preferred_date:val("rill-date")||null,estimate_low:known.length&&areaKnown?low:null,estimate_high:hasQuote||!known.length||!areaKnown?null:high,
   location_fee:0,estimate_label:hasQuote?(known.length&&areaKnown?"Indicative subtotal plus quotation after review; travel allowance included":(!known.length&&areaKnown?"Quotation after review; travel allowance included":"Quotation after area confirmation; travel allowance included")):(areaKnown?"Indicative service subtotal; one flat travel allowance is included in the final confirmed price":"Estimate pending area confirmation")
  };
  if(!form.reportValidity())return;
  button.disabled=true;button.textContent="Sending request…";status.textContent="Submitting your request securely to RILL…";
  try{
   var base=cfg.supabaseUrl.replace(/\/+$/,"");
   var response=await fetch(base+"/rest/v1/booking_requests",{method:"POST",headers:{"Content-Type":"application/json","apikey":cfg.supabaseAnonKey,"Prefer":"return=minimal"},body:JSON.stringify(payload)});
   if(!response.ok){var detail=await response.text();throw new Error("Request could not be saved ("+response.status+"). "+detail.slice(0,180));}
   var estimateText=!areaKnown?"Final estimate pending area confirmation":(hasQuote?(known.length?"Estimate from GHS "+Math.round(low).toLocaleString("en-GH")+"; remaining work quoted after review":"Quotation after review"):("Estimated total GHS "+Math.round(low).toLocaleString("en-GH")+"–GHS "+Math.round(high).toLocaleString("en-GH")));status.textContent="Your request has been received by RILL. "+estimateText+". The final confirmed price includes one flat travel allowance for covered areas. We’ll contact you to confirm availability, scope and final price.";
   button.textContent="Request sent ✓";form.reset();
  }catch(err){
   status.textContent="We couldn’t submit the online request. Please try WhatsApp instead, or try again shortly.";
   button.disabled=false;button.textContent="Try sending again";
   var link=document.createElement("a");link.href="https://wa.me/233531399010?text="+encodeURIComponent("RILL booking request\nServices: "+selected.join(", ")+"\nLocation: "+payload.location+"\nAddress: "+payload.address+"\nName: "+payload.name+"\nPhone: "+payload.phone+"\nEstimate: "+(areaKnown?("GHS "+Math.round(low).toLocaleString("en-GH")+"–GHS "+Math.round(high).toLocaleString("en-GH")):"To be confirmed after area review")+"\nOne flat travel allowance included in final confirmed price.\nDetails: "+payload.description);link.target="_blank";link.rel="noopener";link.textContent=" Send via WhatsApp";status.appendChild(link);
  }
 },true);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
