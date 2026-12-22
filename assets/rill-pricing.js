/* RILL working service-price guide. These provisional figures require owner approval before public launch. */
window.RILL_PRICING = {
  draft: true,
  currency: "GHS",
  rates: [
    {id:"assessment",label:"Property / plumbing assessment",low:80,high:150,group:"Assessment",note:"Assessment scope and travel may affect the final fee.",publicNote:"Scope and travel may affect the fee."},
    {id:"tap-repair",label:"Tap or faucet repair",low:100,high:180,group:"Repairs",note:"Labour/service guide; parts are additional.",publicNote:"Parts and replacement fittings are additional."},
    {id:"minor-leak",label:"Minor visible pipe leak",low:150,high:250,group:"Repairs",note:"Assumes the leak is accessible and straightforward.",publicNote:"Assumes a visible, accessible leak."},
    {id:"shower-toilet",label:"Shower mixer or toilet mechanism",low:150,high:250,group:"Repairs",note:"Replacement parts are additional.",publicNote:"Replacement parts are additional."},
    {id:"burst-pipe",label:"Burst or damaged pipe repair",low:200,high:450,group:"Repairs",note:"Access, pipe material and extent of damage affect cost.",publicNote:"Access and extent of damage affect cost."},
    {id:"wc-work",label:"WC repair or installation",low:250,high:400,group:"Sanitaryware",note:"WC model, fittings and removal/disposal may add cost.",publicNote:"Fixture, fittings and disposal may add cost."},
    {id:"water-heater",label:"Water heater installation",low:350,high:600,group:"Installations",note:"Unit, accessories and electrical connection requirements are additional.",publicNote:"Heater unit and accessories are additional."},
    {id:"drain-unblock",label:"Drain unblocking",low:150,high:250,group:"Drainage",note:"Straightforward accessible blockage.",publicNote:"For straightforward accessible blockages."},
    {id:"blocked-toilet",label:"Blocked toilet",low:180,high:300,group:"Drainage",note:"Severity and access affect the final price.",publicNote:"Severity and access affect the final price."},
    {id:"machine-clean",label:"Mechanical / electric drain cleaning",low:250,high:500,group:"Drainage",note:"Length, diameter, access and equipment requirements affect cost.",publicNote:"Length, diameter and equipment needs affect cost."},
    {id:"difficult-blockage",label:"Difficult or recurring blockage",low:400,high:800,group:"Drainage",note:"May require specialist equipment or further investigation.",publicNote:"Specialist equipment or investigation may be required."},
    {id:"cctv",label:"CCTV drain inspection",low:250,high:400,group:"Inspection",note:"Inspection scope and access affect cost.",publicNote:"Scope and access affect cost."},
    {id:"cctv-report",label:"CCTV inspection with recorded report",low:400,high:700,group:"Inspection",note:"Includes inspection and recorded findings; confirm report scope.",publicNote:"Report scope to be agreed before work."},
    {id:"maintenance",label:"Maintenance visit",low:250,high:900,group:"Maintenance",note:"Depends on property size, number of systems and visit scope.",publicNote:"Depends on property size and scope."},
    {id:"installation-quote",label:"New installation / first fix / second fix / renovation",low:null,high:null,group:"Projects",note:"Requires a scoped quotation."},
    {id:"other",label:"Other plumbing work",low:null,high:null,group:"Other",note:"Requires review and a quotation."}
  ]
};
