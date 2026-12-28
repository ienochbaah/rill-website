import test from "node:test";
import assert from "node:assert/strict";
import {normaliseRequestType,allowedRequestTypes} from "./intake.mjs";
const cases=[
 ["Plumbing booking",null,"Book a service"],
 ["Customer feedback",null,"Feedback"],
 ["Service complaint",null,"Complaint"],
 ["Talent pool application",null,"Career interest"],
 ["Apprenticeship interest",null,"Career interest"],
 ["Partner enquiry",null,"Partner enquiry"],
 ["Ask a Plumber",null,"Ask a Plumber"],
 ["Estate tenant fault report",null,"Estate tenant fault report"],
 ["General enquiry",null,"General enquiry"],
 ["Book a service","Electrical","Waitlist"],
 ["Book a service","Cooling","Waitlist"]
];
for(const [raw,division,expected] of cases)test(raw+" / "+(division||"default"),()=>assert.equal(normaliseRequestType(raw,division),expected));
test("all normalised request types belong to the database constraint",()=>{for(const [raw,division] of cases)assert.ok(allowedRequestTypes.has(normaliseRequestType(raw,division)));});
test("unknown request types fail before reaching the database",()=>assert.throws(()=>normaliseRequestType("Unexpected type",null)));
