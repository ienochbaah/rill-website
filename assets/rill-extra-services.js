(function(){var a=window.RILL_PRICING&&window.RILL_PRICING.rates;if(!a)return;var items=[
["elec-fault","Electrical fault diagnosis","Electrical",["electrical fault","power keeps tripping","no power in room","socket not working","switch not working"]],
["socket-install","Socket / outlet installation","Electrical",["install socket","new socket","add power outlet","wall socket"]],
["switch-install","Switch installation","Electrical",["install switch","light switch","new switch"]],
["lighting-install","Lighting installation","Electrical",["install light","light fitting","ceiling light","outdoor lighting"]],
["fan-install","Ceiling fan installation","Electrical",["install ceiling fan","fan installation"]],
["wiring","Wiring and rewiring project","Electrical",["rewire house","new wiring","electrical wiring","house wiring"]],
["db-inspection","Distribution board inspection","Electrical",["breaker box","distribution board","circuit breaker","electrical panel"]],
["electrical-maintenance","Electrical maintenance enquiry","Electrical",["electrical maintenance","electrical inspection"]],
["electrical-project","New electrical installation / project","Electrical",["new electrical installation","electrical project","first fix electrical","second fix electrical"]],
["ac-repair","Air conditioner fault diagnosis","Cooling",["ac not cooling","air conditioner not cold","ac repair","ac blowing warm air"]],
["ac-install","Air conditioner installation","Cooling",["install air conditioner","new ac","split unit installation","ac installation"]],
["ac-service","Air conditioner servicing","Cooling",["ac servicing","clean air conditioner","aircon service","ac maintenance"]],
["ac-replace","Air conditioner replacement","Cooling",["replace air conditioner","change ac","new split unit"]],
["refrigeration","Refrigeration repair enquiry","Cooling",["fridge not cooling","freezer not freezing","refrigerator repair","cold room issue"]],
["cooling-maintenance","Cooling system maintenance","Cooling",["cooling maintenance","commercial ac maintenance","refrigeration maintenance"]],
["cooling-project","Cooling installation project","Cooling",["commercial cooling","cooling project","multiple air conditioners"]]
];items.forEach(function(x){if(a.some(function(r){return r.id===x[0];}))return;a.push({id:x[0],label:x[1],low:null,high:null,group:x[2],note:"Availability is confirmed by RILL after review.",publicNote:"Enquiry only. RILL confirms service availability and provides a quotation after review."});});})();