export const config = {
  brand:{name:"RILL",slogan:"WHEN THINGS GO WRONG, GO RILL.",principle:"POWER UNDERNEATH. SIMPLICITY ON TOP.",blue:"#3E79B8",black:"#070B05"},
  contact:{phone:"+233531399010",displayPhone:"0531 399 010",whatsapp:"233531399010",email:null,base:"Kasoa"},
  supabase:{url:"https://zbkkntisrxoklswjxbbq.supabase.co",key:"sb_publishable_TpK_d8qZuokFk36r3kFOVA_YOUmwCoP"},
  coverage:{radiusKm:50,zones:[
    {id:1,allowance:0,areas:["Kasoa","Ofaakor","Akweley","Millennium City","Iron City","Tuba"]},
    {id:2,allowance:50,areas:["Bawjiase","Kokrobite","Langma","Weija","Gbawe","Mallam","Anyaa","Ablekuma"]},
    {id:3,allowance:100,areas:["Dansoman","Kaneshie","Circle","Osu","Labone","Cantonments","Airport","Dzorwulu","Achimota","Dome","Taifa","Amasaman","Pokuase"]},
    {id:4,allowance:150,areas:["East Legon","Legon","Madina","Adenta","Spintex","Sakumono","Teshie","Nungua","Winneba"]}
  ],custom:["Tema","Nsawam"]},
  divisions:{plumbing:"accepting_enquiries",electrical:"in_development",cooling:"in_development"},
  pricing:{labourDiscount:10,currency:"GHS",plumbingCheck:{base:[250,300,350],extraWashroom:50,extraKitchen:50,annex:100,cctvFrom:250,deposit:100},
    estates:[{name:"Essential",min:1,max:10,base:1000,visits:1,minutes:60,frequency:"Monthly"},{name:"Plus",min:11,max:20,base:2400,visits:2,minutes:90,frequency:"Every 2 weeks"},{name:"Plus",min:21,max:30,base:2900,visits:2,minutes:90,frequency:"Every 2 weeks"},{name:"Partner",min:31,max:50,base:4500,visits:4,minutes:120,frequency:"Weekly"}],
    commercial:[{name:"Business Essential",min:1,max:2,base:450,visits:1,minutes:30,frequency:"Monthly"},{name:"Building Care",min:3,max:6,base:900,visits:1,minutes:60,frequency:"Monthly"},{name:"High-Use Care",min:7,max:10,base:1800,visits:2,minutes:90,frequency:"Every 2 weeks"},{name:"High-Use Care",min:11,max:15,base:2400,visits:2,minutes:90,frequency:"Every 2 weeks"}],
    commercialAdders:{kitchenOrLaundry:200,multipleFloors:150,afterHours:300},audit:{small:500,building:750,large:1000},cctvAgreement:{metres:30,frequencyMonths:12}},
  social:{instagram:null,facebook:null,linkedin:null},vacancies:[],features:{turnstile:false,statusLookup:false,publicWorkRecords:false,capabilityDownload:false}
};