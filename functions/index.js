const { onRequest } = require("firebase-functions/v2/https");
const { defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
const { google } = require("googleapis");
admin.initializeApp();
const dashboardOrigin = defineString("DASHBOARD_ORIGIN");
const ga4PropertyId = defineString("GA4_PROPERTY_ID");
let cachedReport; const CACHE_MS = 30000;
function send(res,status,payload){res.status(status).set("Cache-Control","private, no-store").json(payload)}
async function requireUser(req,res){
  const header=req.get("authorization")||"";
  const token=header.startsWith("Bearer ")?header.slice(7):"";
  if(!token){send(res,401,{error:"Sign in is required."});return null}
  try{return await admin.auth().verifyIdToken(token)}
  catch{send(res,401,{error:"Your session has expired. Please sign in again."});return null}
}
exports.analyticsApi=onRequest({region:"asia-south1",cors:false},async(req,res)=>{
  const origin=req.get("origin");
  if(origin&&origin!==dashboardOrigin.value())return send(res,403,{error:"This dashboard origin is not allowed."});
  if(req.method==="OPTIONS"){res.set("Access-Control-Allow-Origin",dashboardOrigin.value()).set("Access-Control-Allow-Headers","Authorization, Content-Type").set("Access-Control-Allow-Methods","GET, OPTIONS").status(204).send("");return}
  res.set("Access-Control-Allow-Origin",dashboardOrigin.value()).set("Vary","Origin");
  if(req.method!=="GET"||req.path!=="/report")return send(res,404,{error:"Not found."});
  if(!await requireUser(req,res))return;
  if(cachedReport&&Date.now()-cachedReport.createdAt<CACHE_MS)return send(res,200,{...cachedReport.payload,cached:true});
  try{
    const analyticsData=google.analyticsdata("v1beta");
    const auth=new google.auth.GoogleAuth({scopes:["https://www.googleapis.com/auth/analytics.readonly"]});
    const property="properties/"+ga4PropertyId.value();
    const [realtime,summary,pages,affiliates]=await Promise.all([
      analyticsData.properties.runRealtimeReport({auth,property,requestBody:{metrics:[{name:"activeUsers"}]}}),
      analyticsData.properties.runReport({auth,property,requestBody:{dateRanges:[{startDate:"7daysAgo",endDate:"today"}],metrics:[{name:"sessions"},{name:"screenPageViews"}]}}),
      analyticsData.properties.runReport({auth,property,requestBody:{dateRanges:[{startDate:"30daysAgo",endDate:"today"}],dimensions:[{name:"pagePath"}],metrics:[{name:"screenPageViews"}],limit:10,orderBys:[{metric:{metricName:"screenPageViews"},desc:true}]}}),
      analyticsData.properties.runReport({auth,property,requestBody:{dateRanges:[{startDate:"30daysAgo",endDate:"today"}],dimensions:[{name:"customEvent:affiliate_partner"}],metrics:[{name:"eventCount"}],dimensionFilter:{filter:{fieldName:"eventName",stringFilter:{value:"affiliate_click"}}}}})
    ]);
    const value=(r,i=0)=>Number(r.data.rows?.[0]?.metricValues?.[i]?.value||0);
    const payload={generatedAt:new Date().toISOString(),activeUsers:value(realtime),sessions7d:value(summary),pageViews7d:value(summary,1),pages:(pages.data.rows||[]).map(r=>({path:r.dimensionValues[0].value,views:Number(r.metricValues[0].value)})),affiliateClicks:(affiliates.data.rows||[]).map(r=>({partner:r.dimensionValues[0].value,clicks:Number(r.metricValues[0].value)}))};
    cachedReport={createdAt:Date.now(),payload};return send(res,200,{...payload,cached:false});
  }catch(error){console.error("GA4 report failed",error.message);return send(res,502,{error:"Analytics data is temporarily unavailable."})}
});