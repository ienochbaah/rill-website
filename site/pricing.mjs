export function areaFor(config, area) {
  const wanted = String(area || "").trim().toLowerCase();
  return config.coverage.zones.find(zone => zone.areas.some(name => name.toLowerCase() === wanted)) || null;
}
export function calculateEstimate(config, input) {
  const type = input.customerType;
  const count = Math.max(0, Number(input.count) || 0);
  const kitchens = Math.max(0, Number(input.kitchens) || 0);
  const zone = areaFor(config, input.area);
  if (!zone) return {status: input.area === "Over 50km" ? "custom" : "confirm_area", area: input.area};
  let base = 0, visits = 1, plan = "", detail = "", includedMinutes = 0;
  if (type === "homeowner") {
    if (count < 1 || kitchens < 1) return {status:"invalid", message:"Enter at least one washroom and one kitchen."};
    const p = config.pricing.plumbingCheck;
    base = p.base + Math.max(0, count - p.includesWashrooms) * p.extraWashroom + Math.max(0, kitchens - p.includesKitchens) * p.extraKitchen;
    if (input.annex) base += p.annex;
    if (input.cctv) base += p.cctvFrom;
    plan = "RILL Plumbing Check";
    detail = "One-off · GHS 100 booking deposit credited toward the final price.";
  } else if (type === "estate" || type === "commercial") {
    const plans = type === "estate" ? config.pricing.estates : config.pricing.commercial;
    const selected = plans.find(item => count >= item.min && count <= item.max);
    if (!selected) return {status:"custom", message:"This property size needs a custom quotation."};
    base = selected.base; visits = selected.visits; includedMinutes = selected.minutes;
    plan = selected.name; detail = selected.frequency + " · " + selected.minutes + " minutes included minor-fix labour per visit.";
    if (type === "commercial") {
      const a = config.pricing.commercialAdders;
      if (input.kitchenAddon) base += a.kitchenOrLaundry;
      if (input.floorAddon) base += a.multipleFloors;
      if (input.afterHours) base += a.afterHours;
    }
  } else return {status:"invalid", message:"Choose a customer type."};
  const travelAllowance = config.coverage.travelAllowancePerVisit * visits;
  const total = base + travelAllowance;
  return {status:"estimate", customerType:type, count, kitchens, plan, basePrice:base, zone:zone.id, travelAllowance, visitsPerMonth:visits, includedMinutes, finalEstimate:total, frequency:detail, priceType:type==="homeowner"?"one-off":"monthly", display:"Travel allowance included."};
}
