import test from "node:test";
import assert from "node:assert/strict";
import {config} from "./config.mjs";
import {calculateEstimate} from "./pricing.mjs";
const cases = [
 ["Homeowner 1 washroom and 1 kitchen East Legon", {customerType:"homeowner",count:1,kitchens:1,area:"East Legon"},430,"one-off"],
 ["Homeowner 3 washrooms and 1 kitchen Kasoa", {customerType:"homeowner",count:3,kitchens:1,area:"Kasoa"},430,"one-off"],
 ["Estate 8 units Weija", {customerType:"estate",count:8,area:"Weija"},1080,"monthly"],
 ["Commercial 5 washrooms Dansoman", {customerType:"commercial",count:5,area:"Dansoman"},980,"monthly"],
 ["High-use school Madina", {customerType:"commercial",count:8,area:"Madina"},1960,"monthly"],
 ["Estate Partner 40 Spintex", {customerType:"estate",count:40,area:"Spintex"},4820,"monthly"],
 ["Salon 2 washrooms Kasoa", {customerType:"commercial",count:2,area:"Kasoa"},530,"monthly"]
];
for (const [name,input,expected,priceType] of cases) test(name,()=>{const result=calculateEstimate(config,input);assert.equal(result.status,"estimate");assert.equal(result.finalEstimate,expected);assert.equal(result.priceType,priceType);assert.equal(result.display,"Travel allowance included.");});
test("additional washroom adds GHS 50 and additional kitchen adds GHS 30",()=>{const r=calculateEstimate(config,{customerType:"homeowner",count:4,kitchens:2,area:"Kasoa"});assert.equal(r.basePrice,430);assert.equal(r.finalEstimate,510);});
test("annex adds GHS 100",()=>{const r=calculateEstimate(config,{customerType:"homeowner",count:3,kitchens:1,annex:true,area:"Kasoa"});assert.equal(r.finalEstimate,530);});
test("area over 50 km returns custom quote, not a false price",()=>{assert.equal(calculateEstimate(config,{customerType:"homeowner",count:3,kitchens:1,area:"Over 50km"}).status,"custom");});
test("unlisted area requires RILL confirmation",()=>{assert.equal(calculateEstimate(config,{customerType:"estate",count:8,area:"Not listed"}).status,"confirm_area");});
test("flat travel allowance is charged once for each scheduled visit",()=>{const r=calculateEstimate(config,{customerType:"commercial",count:8,area:"Madina"});assert.equal(r.visitsPerMonth,2);assert.equal(r.travelAllowance,160);});
