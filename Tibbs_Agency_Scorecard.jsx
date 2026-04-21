import { useState, useEffect, useCallback } from "react";

const NAVY = "#003087";
const BLUE = "#0066cc";
const BLUE_LT = "#cce0f5";
const NAVY_LT = "#e6ecf5";
const RED = "#cc0000";
const WHITE = "#ffffff";
const BORDER = "#d0d8e8";
const TEXT_DK = "#001f5c";
const TEXT_MD = "#3a5080";
const TEXT_LT = "#6b80a0";
const GREEN_BG = "#dff3e8"; const GREEN_TX = "#0a5c2a";
const YELLOW_BG = "#fef3d9"; const YELLOW_TX = "#7a5200";
const RED_BG = "#fde8e8";   const RED_TX = "#8b0000";

const STORAGE_KEY = "tibbs-scorecard-v6";

const AGENTS = [
  { id: "kelsey",   name: "Kelsey",   code: "135655" },
  { id: "riley",    name: "Riley",    code: "174140" },
  { id: "savannah", name: "Savannah", code: "98866"  },
  { id: "nicole",   name: "Nicole",   code: "127842" },
  { id: "admin",    name: "Admin",    code: "tibbs2026admin" },
];

const DEFAULT_TARGETS = {
  calls:     { daily: 60,   weekly: 300,   monthly: 1200  },
  referrals: { daily: 2,    weekly: 10,    monthly: 40    },
  vc:        { daily: 3,    weekly: 15,    monthly: 60    },
  premium:   { daily: 3400, weekly: 17000, monthly: 68000 },
  quotes:    { daily: null, weekly: 12,    monthly: 48    },
};

const METRIC_DEFS = [
  { id: "calls",     label: "Calls Made",          category: "OUTBOUND ACTIVITY", unit: "calls"     },
  { id: "referrals", label: "Referrals Requested", category: "OUTBOUND ACTIVITY", unit: "referrals" },
  { id: "vc",        label: "VC Items Bound",       category: "PRODUCTION",        unit: "items"     },
  { id: "premium",   label: "Bound Premium",        category: "PRODUCTION",        unit: "$"         },
  { id: "quotes",    label: "360 Quotes Generated", category: "PIPELINE",          unit: "quotes"    },
];

const QUARTERS = [
  { id:"q1",label:"Q1 2026",months:["jan","feb","mar"],monthLabels:["January","February","March"],    weekRange:"Weeks 1-12"  },
  { id:"q2",label:"Q2 2026",months:["apr","may","jun"],monthLabels:["April","May","June"],            weekRange:"Weeks 13-24" },
  { id:"q3",label:"Q3 2026",months:["jul","aug","sep"],monthLabels:["July","August","September"],     weekRange:"Weeks 25-36" },
  { id:"q4",label:"Q4 2026",months:["oct","nov","dec"],monthLabels:["October","November","December"], weekRange:"Weeks 37-48" },
];

const DAYS = ["Mon","Tue","Wed","Thu","Fri"];
const TODAY_IDX = Math.min(Math.max(new Date().getDay()-1,0),4);
const AGENT_COLORS = { kelsey:"#003087", riley:"#0066cc", savannah:"#e87722", nicole:"#6b3fa0" };

function emptyWeeks(){ const o={}; METRIC_DEFS.forEach(m=>{o[m.id]=Array(12).fill(null);}); return o; }
function emptyDaily(){ const o={}; METRIC_DEFS.forEach(m=>{o[m.id]=Array(5).fill(null);}); return o; }
function emptyMonthly(){
  const o={};
  METRIC_DEFS.forEach(m=>{o[m.id]={jan:null,feb:null,mar:null,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null};});
  return o;
}

function buildDefault(){
  const d={};
  AGENTS.filter(a=>a.id!=="admin").forEach(a=>{
    d[a.id]={wk:{q1:emptyWeeks(),q2:emptyWeeks(),q3:emptyWeeks(),q4:emptyWeeks()},daily:emptyDaily(),monthly:emptyMonthly()};
  });
  d.kelsey.wk.q1={calls:[58,44,63,61,38,52,67,60,65,62,55,68],referrals:[8,6,10,9,5,7,11,9,12,10,8,11],vc:[16,10,18,13,9,12,17,16,19,15,14,18],premium:[18240,11300,20180,14760,9450,13200,19890,17600,22100,17050,15880,20440],quotes:[13,10,14,12,7,10,15,13,16,12,13,14]};
  d.kelsey.monthly={calls:{jan:1248,feb:1041,mar:1340,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},referrals:{jan:38,feb:30,mar:44,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},vc:{jan:63,feb:50,mar:64,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},premium:{jan:71480,feb:52200,mar:75910,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},quotes:{jan:51,feb:39,mar:58,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null}};
  d.riley.wk.q1={calls:[55,48,60,58,42,50,64,57,62,60,52,65],referrals:[7,5,9,8,4,6,10,8,11,9,7,10],vc:[14,9,16,12,8,11,15,14,17,13,13,16],premium:[16800,10500,18900,13800,8900,12400,18500,16200,20800,16100,14900,19200],quotes:[12,9,13,11,6,9,14,12,15,11,12,13]};
  d.riley.monthly={calls:{jan:1180,feb:980,mar:1260,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},referrals:{jan:34,feb:27,mar:40,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},vc:{jan:58,feb:46,mar:61,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},premium:{jan:68200,feb:48900,mar:72400,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null},quotes:{jan:47,feb:36,mar:54,apr:null,may:null,jun:null,jul:null,aug:null,sep:null,oct:null,nov:null,dec:null}};
  return d;
}

function cellBg(val,target){
  if(val==null||!target)return{background:"transparent",color:TEXT_LT};
  const p=val/target;
  if(p>=0.95)return{background:GREEN_BG,color:GREEN_TX};
  if(p>=0.80)return{background:YELLOW_BG,color:YELLOW_TX};
  return{background:RED_BG,color:RED_TX};
}
function fmt(val,unit){ if(val==null)return "—"; if(unit==="$")return "$"+Number(val).toLocaleString(); return Number(val).toLocaleString(); }
function avg(arr){ const v=arr.filter(x=>x!=null); return v.length?v.reduce((a,b)=>a+b,0)/v.length:null; }
function fmtAvg(a,unit){ if(a==null)return "—"; return fmt(Math.round(a),unit); }
function sumArr(arr){ return arr.filter(x=>x!=null).reduce((a,b)=>a+b,0); }

const thS={background:NAVY,color:WHITE,fontWeight:600,fontSize:11,padding:"7px 5px",textAlign:"center",letterSpacing:".03em"};
const tdS={padding:"5px 4px",borderBottom:`1px solid ${BORDER}`,textAlign:"center",color:TEXT_DK,fontSize:12};
const catS={background:NAVY_LT,color:NAVY,fontSize:10,fontWeight:700,textAlign:"left",padding:"8px 5px 4px",letterSpacing:".07em",textTransform:"uppercase",borderBottom:`2px solid ${BORDER}`};

function MiniBar({value,target,color}){
  const pct=target?Math.min((value||0)/target,1):0;
  return(
    <div style={{width:"100%",height:8,background:"#e8eef5",borderRadius:4,overflow:"hidden"}}>
      <div style={{width:`${Math.min(pct*100,100)}%`,height:"100%",background:pct>=1?"#0a5c2a":color,borderRadius:4}}/>
    </div>
  );
}

function DonutGauge({pct,label,sub,color}){
  const r=36,c=2*Math.PI*r,fill=Math.min(pct,1),dash=fill*c,over=pct>=1;
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
      <div style={{position:"relative",width:90,height:90}}>
        <svg width="90" height="90" viewBox="0 0 90 90">
          <circle cx="45" cy="45" r={r} fill="none" stroke="#e8eef5" strokeWidth="10"/>
          <circle cx="45" cy="45" r={r} fill="none" stroke={over?"#0a5c2a":color} strokeWidth="10"
            strokeDasharray={`${dash} ${c}`} strokeLinecap="round" transform="rotate(-90 45 45)"/>
        </svg>
        <div style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{fontSize:15,fontWeight:700,color:over?GREEN_TX:NAVY}}>{Math.round(pct*100)}%</span>
        </div>
      </div>
      <div style={{fontSize:12,fontWeight:600,color:TEXT_DK,textAlign:"center"}}>{label}</div>
      <div style={{fontSize:11,color:TEXT_MD,textAlign:"center"}}>{sub}</div>
    </div>
  );
}

export default function App(){
  const [screen,setScreen]=useState("login");
  const [agent,setAgent]=useState(null);
  const [code,setCode]=useState("");
  const [err,setErr]=useState("");
  const [appData,setAppData]=useState(null);
  const [saving,setSaving]=useState(false);
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{
    (async()=>{
      try{
        const r=await window.storage.get(STORAGE_KEY);
        if(r){
          const p=JSON.parse(r.value);
          setAppData({agentData:p.agentData||buildDefault(),targets:p.targets||DEFAULT_TARGETS});
        } else {
          setAppData({agentData:buildDefault(),targets:DEFAULT_TARGETS});
        }
      } catch {
        setAppData({agentData:buildDefault(),targets:DEFAULT_TARGETS});
      }
      setLoaded(true);
    })();
  },[]);

  const persist=useCallback(async(newAgentData,newTargets)=>{
    setSaving(true);
    const nd=newAgentData||appData.agentData;
    const nt=newTargets||appData.targets;
    const next={agentData:nd,targets:nt};
    setAppData(next);
    try{ await window.storage.set(STORAGE_KEY,JSON.stringify(next)); } catch(e){ console.error(e); }
    setTimeout(()=>setSaving(false),600);
  },[appData]);

  async function refreshFromStorage(){
    try{
      const r=await window.storage.get(STORAGE_KEY);
      if(r){ const p=JSON.parse(r.value); setAppData({agentData:p.agentData||buildDefault(),targets:p.targets||DEFAULT_TARGETS}); }
    } catch {}
  }

  function login(){
    const m=AGENTS.find(a=>a.code===code.trim());
    if(!m){setErr("Incorrect code. Please try again.");return;}
    setAgent(m);setErr("");setCode("");
    if(m.id==="admin"){ refreshFromStorage().then(()=>setScreen("admin")); }
    else setScreen("lsp");
  }
  function logout(){ setAgent(null);setScreen("login"); }

  if(!loaded) return <div style={{padding:"2rem",color:TEXT_MD,fontSize:14}}>Loading...</div>;

  const {agentData,targets}=appData;

  return(
    <div style={{fontFamily:"system-ui,sans-serif"}}>
      <div style={{background:NAVY,padding:"14px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:36,height:36,borderRadius:"50%",background:BLUE,display:"flex",alignItems:"center",justifyContent:"center",color:WHITE,fontWeight:700,fontSize:12}}>TIA</div>
          <div>
            <div style={{color:WHITE,fontWeight:700,fontSize:15}}>Tibbs Insurance Agency</div>
            <div style={{color:BLUE_LT,fontSize:11}}>Performance Scorecard · 2026</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {saving&&<span style={{fontSize:11,color:BLUE_LT}}>Saving...</span>}
          {agent&&<>
            <span style={{fontSize:12,color:BLUE_LT,fontWeight:500}}>{agent.name}</span>
            <button onClick={logout} style={{padding:"5px 14px",background:"transparent",color:WHITE,border:"1.5px solid rgba(255,255,255,0.4)",borderRadius:6,fontSize:12,fontWeight:600,cursor:"pointer"}}>Sign out</button>
          </>}
        </div>
      </div>
      <div style={{padding:"1rem"}}>
        {screen==="login"&&<LoginScreen code={code} setCode={setCode} err={err} onLogin={login}/>}
        {screen==="lsp"  &&<LSPView agent={agent} agentData={agentData} targets={targets} persist={persist}/>}
        {screen==="admin"&&<AdminView agentData={agentData} targets={targets} persist={persist}/>}
      </div>
    </div>
  );
}

function LoginScreen({code,setCode,err,onLogin}){
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"3rem 1rem",gap:16}}>
      <div style={{width:56,height:56,borderRadius:"50%",background:NAVY_LT,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke={NAVY} strokeWidth="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke={NAVY} strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="16" r="1.5" fill={NAVY}/></svg>
      </div>
      <div style={{fontSize:18,fontWeight:700,color:NAVY}}>Agent Sign In</div>
      <div style={{fontSize:13,color:TEXT_MD}}>Enter your personal access code to continue</div>
      <input type="password" value={code} onChange={e=>setCode(e.target.value)} onKeyDown={e=>e.key==="Enter"&&onLogin()} placeholder="......" autoFocus
        style={{width:180,border:`1.5px solid ${BORDER}`,borderRadius:6,padding:"8px 10px",fontSize:15,textAlign:"center",background:WHITE,color:TEXT_DK}}/>
      {err&&<div style={{fontSize:12,color:RED,fontWeight:500}}>{err}</div>}
      <button onClick={onLogin} style={{padding:"10px 28px",background:BLUE,color:WHITE,border:"none",borderRadius:6,fontSize:14,fontWeight:600,cursor:"pointer"}}>Sign In</button>
      <div style={{fontSize:11,color:TEXT_LT}}>Agent use only · Confidential</div>
    </div>
  );
}

function LSPView({agent,agentData,targets,persist}){
  const [submitted,setSubmitted]=useState(false);
  const [entry,setEntry]=useState({});
  const myData=agentData[agent.id];
  const todayName=DAYS[TODAY_IDX]||"Today";

  function handleSubmit(){
    const newDaily={};
    METRIC_DEFS.forEach(m=>{
      const existing=[...(myData.daily[m.id]||Array(5).fill(null))];
      if(entry[m.id]!=null&&entry[m.id]!==""){
        existing[TODAY_IDX]=Number(entry[m.id]);
      }
      newDaily[m.id]=existing;
    });
    const updatedAgent={...myData,daily:newDaily};
    const updatedAgentData={...agentData,[agent.id]:updatedAgent};
    persist(updatedAgentData,null);
    setSubmitted(true);
  }

  const daily=myData.daily;

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:"1.25rem",padding:"14px 16px",background:NAVY_LT,borderRadius:8,border:`1px solid ${BLUE_LT}`}}>
        <div style={{width:40,height:40,borderRadius:"50%",background:NAVY,display:"flex",alignItems:"center",justifyContent:"center",color:WHITE,fontWeight:700,fontSize:14}}>{agent.name.slice(0,2).toUpperCase()}</div>
        <div>
          <div style={{fontWeight:700,fontSize:14,color:NAVY}}>Welcome, {agent.name}</div>
          <div style={{fontSize:12,color:TEXT_MD}}>Enter your numbers for {todayName} · Due by 5:15 PM</div>
        </div>
      </div>

      {submitted?(
        <div style={{background:NAVY_LT,borderRadius:10,padding:"2rem",textAlign:"center",border:`1px solid ${BLUE_LT}`}}>
          <div style={{width:48,height:48,borderRadius:"50%",background:GREEN_BG,margin:"0 auto 12px",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke={GREEN_TX} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div style={{fontWeight:700,fontSize:15,color:NAVY}}>Numbers submitted for {todayName}!</div>
          <div style={{fontSize:12,color:TEXT_MD,marginTop:4}}>Your data has been saved and will appear on the admin scorecard.</div>
          <button onClick={()=>setSubmitted(false)} style={{marginTop:16,padding:"6px 20px",background:WHITE,color:NAVY,border:`1.5px solid ${NAVY}`,borderRadius:6,fontSize:12,fontWeight:600,cursor:"pointer"}}>Edit entry</button>
        </div>
      ):(
        <div>
          {METRIC_DEFS.map(m=>{
            const tgtLabel=targets[m.id].daily!=null?fmt(targets[m.id].daily,m.unit)+"/day":fmt(targets[m.id].weekly,m.unit)+"/wk";
            const todayVal=daily[m.id]?.[TODAY_IDX];
            return(
              <div key={m.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",background:WHITE,borderRadius:8,border:`1px solid ${BORDER}`,marginBottom:8}}>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:NAVY}}>{m.label}</div>
                  <div style={{fontSize:11,color:TEXT_LT}}>Target: {tgtLabel}{todayVal!=null?` · Today: ${fmt(todayVal,m.unit)}`:""}</div>
                </div>
                <input type="number" min="0" value={entry[m.id]??""} onChange={e=>setEntry(p=>({...p,[m.id]:e.target.value}))} placeholder={todayVal!=null?String(todayVal):"Enter"}
                  style={{width:100,border:`1.5px solid ${BORDER}`,borderRadius:6,padding:"7px 8px",fontSize:14,textAlign:"center",background:WHITE,color:TEXT_DK}}/>
              </div>
            );
          })}
          <button onClick={handleSubmit} style={{width:"100%",marginTop:8,padding:12,background:BLUE,color:WHITE,border:"none",borderRadius:8,fontWeight:700,fontSize:14,cursor:"pointer"}}>
            Submit {todayName}'s numbers
          </button>
        </div>
      )}

      <div style={{marginTop:"1.5rem"}}>
        <div style={{fontSize:11,fontWeight:700,color:NAVY,marginBottom:8,textTransform:"uppercase",letterSpacing:".06em"}}>Your week so far</div>
        <div style={{overflowX:"auto",borderRadius:8,border:`1px solid ${BORDER}`,overflow:"hidden"}}>
          <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
            <thead><tr>
              <th style={{...thS,textAlign:"left",minWidth:130}}>Metric</th>
              {DAYS.map((d,i)=><th key={d} style={{...thS,background:i===TODAY_IDX?BLUE:NAVY}}>{d}</th>)}
              <th style={thS}>Total</th>
            </tr></thead>
            <tbody>{METRIC_DEFS.map(m=>{
              const vals=daily[m.id]||Array(5).fill(null);
              const tgt=m.id==="quotes"?targets[m.id].weekly/5:targets[m.id].daily;
              return(<tr key={m.id}>
                <td style={{...tdS,textAlign:"left",fontWeight:500}}>{m.label}</td>
                {vals.map((v,i)=><td key={i} style={{...tdS,...cellBg(v,tgt),borderRadius:4,fontWeight:500}}>{fmt(v,m.unit)}</td>)}
                <td style={{...tdS,fontWeight:600,color:NAVY}}>{fmt(sumArr(vals),m.unit)}</td>
              </tr>);
            })}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminView({agentData,targets,persist}){
  const [tab,setTab]=useState("snapshot");
  const [activeQ,setActiveQ]=useState("q1");
  const [activeAgent,setActiveAgent]=useState("kelsey");
  const lsps=AGENTS.filter(a=>a.id!=="admin");

  const tabs=[
    {id:"snapshot",label:"Leadership Snapshot"},
    {id:"daily",label:"Daily View"},
    {id:"tracker",label:"12-Week Tracker"},
    {id:"monthly",label:"Monthly Summary"},
    {id:"settings",label:"Goals & Targets"},
  ];

  function updateWk(aid,qId,mid,wi,raw){
    const val=raw===""?null:Number(raw);
    const ad=agentData[aid];
    const newWkQ={...ad.wk[qId],[mid]:ad.wk[qId][mid].map((v,i)=>i===wi?val:v)};
    persist({...agentData,[aid]:{...ad,wk:{...ad.wk,[qId]:newWkQ}}},null);
  }
  function updateMonthly(aid,mid,mo,raw){
    const val=raw===""?null:Number(raw);
    const ad=agentData[aid];
    persist({...agentData,[aid]:{...ad,monthly:{...ad.monthly,[mid]:{...ad.monthly[mid],[mo]:val}}}},null);
  }
  function updateTarget(mid,type,raw){
    const val=raw===""?null:Number(raw);
    persist(null,{...targets,[mid]:{...targets[mid],[type]:val}});
  }

  const tabBtn=(id)=>({padding:"7px 12px",fontSize:12,fontWeight:tab===id?600:400,background:"none",border:"none",borderBottom:tab===id?`3px solid ${BLUE}`:"3px solid transparent",color:tab===id?NAVY:TEXT_MD,cursor:"pointer",whiteSpace:"nowrap"});
  const qBtn=(id,active)=>({padding:"5px 12px",fontSize:12,borderRadius:20,cursor:"pointer",fontWeight:active?500:400,border:active?`1.5px solid ${NAVY}`:`1.5px solid ${BORDER}`,background:active?NAVY:WHITE,color:active?WHITE:TEXT_MD});

  return(
    <div>
      <div style={{display:"flex",gap:0,borderBottom:`2px solid ${BORDER}`,marginBottom:"1.25rem",overflowX:"auto"}}>
        {tabs.map(t=><button key={t.id} style={tabBtn(t.id)} onClick={()=>setTab(t.id)}>{t.label}</button>)}
      </div>

      {(tab==="tracker"||tab==="monthly")&&(
        <div style={{display:"flex",gap:10,marginBottom:"1rem",flexWrap:"wrap",alignItems:"center"}}>
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{lsps.map(a=><button key={a.id} style={qBtn(a.id,activeAgent===a.id)} onClick={()=>setActiveAgent(a.id)}>{a.name}</button>)}</div>
          <div style={{width:1,height:20,background:BORDER}}/>
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{QUARTERS.map(q=><button key={q.id} style={qBtn(q.id,activeQ===q.id)} onClick={()=>setActiveQ(q.id)}>{q.label}</button>)}</div>
        </div>
      )}

      {tab==="snapshot"&&<SnapshotView agentData={agentData} targets={targets} lsps={lsps}/>}
      {tab==="daily"   &&<DailyView agentData={agentData} targets={targets} lsps={lsps}/>}
      {tab==="tracker" &&<TrackerView agentData={agentData} agentId={activeAgent} qId={activeQ} targets={targets} updateWk={updateWk}/>}
      {tab==="monthly" &&<MonthlyView agentData={agentData} agentId={activeAgent} qId={activeQ} targets={targets} updateMonthly={updateMonthly}/>}
      {tab==="settings"&&<SettingsView targets={targets} updateTarget={updateTarget}/>}
    </div>
  );
}

function SnapshotView({agentData,targets,lsps}){
  const teamTotals={};
  METRIC_DEFS.forEach(m=>{
    teamTotals[m.id]=sumArr(lsps.map(a=>sumArr(agentData[a.id]?.wk?.q1?.[m.id]||[])));
  });
  const weeklyTeamTarget=(mid)=>targets[mid].weekly*lsps.length*12;

  const weeklyTotals={};
  METRIC_DEFS.forEach(m=>{
    weeklyTotals[m.id]=sumArr(lsps.flatMap(a=>agentData[a.id]?.daily?.[m.id]||[]));
  });

  const agentAvgs=lsps.map(a=>({
    name:a.name, color:AGENT_COLORS[a.id]||NAVY,
    callsRaw:avg(agentData[a.id]?.wk?.q1?.calls||[]),
    premiumRaw:avg(agentData[a.id]?.wk?.q1?.premium||[]),
    vcRaw:avg(agentData[a.id]?.wk?.q1?.vc||[]),
    quotesRaw:avg(agentData[a.id]?.wk?.q1?.quotes||[]),
  }));

  const maxCalls=Math.max(...agentAvgs.map(a=>a.callsRaw||0),1);
  const maxPrem=Math.max(...agentAvgs.map(a=>a.premiumRaw||0),1);

  const gauges=[
    {id:"calls",label:"Calls Made"},{id:"vc",label:"VC Items Bound"},
    {id:"premium",label:"Bound Premium"},{id:"quotes",label:"360 Quotes"},
  ];

  return(
    <div>
      <div style={{fontSize:13,fontWeight:700,color:NAVY,marginBottom:2}}>Q1 2026 · Team Overview</div>
      <div style={{fontSize:12,color:TEXT_MD,marginBottom:"1.25rem"}}>Live snapshot across all agents</div>

      <SectionLabel>Q1 goal attainment — all agents combined</SectionLabel>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))",gap:16,marginBottom:"1.75rem"}}>
        {gauges.map(g=>{
          const m=METRIC_DEFS.find(x=>x.id===g.id);
          const tgt=weeklyTeamTarget(g.id);
          const pct=tgt?teamTotals[g.id]/tgt:0;
          return <DonutGauge key={g.id} pct={pct} label={g.label} sub={fmt(teamTotals[g.id],m.unit)+" / "+fmt(tgt,m.unit)} color={BLUE}/>;
        })}
      </div>

      <SectionLabel>This week — all agents combined</SectionLabel>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10,marginBottom:"1.75rem"}}>
        {METRIC_DEFS.map(m=>{
          const wt=targets[m.id].weekly*lsps.length;
          const val=weeklyTotals[m.id];
          const pct=wt?val/wt:0;
          const cs=pct>=0.95?{bg:GREEN_BG,tx:GREEN_TX}:pct>=0.80?{bg:YELLOW_BG,tx:YELLOW_TX}:{bg:RED_BG,tx:RED_TX};
          return(
            <div key={m.id} style={{background:cs.bg,borderRadius:8,padding:"12px 14px",border:`1px solid ${BORDER}`}}>
              <div style={{fontSize:11,color:cs.tx,fontWeight:600,marginBottom:4}}>{m.label}</div>
              <div style={{fontSize:20,fontWeight:700,color:cs.tx}}>{fmt(val,m.unit)}</div>
              <div style={{fontSize:11,color:cs.tx,marginBottom:6}}>of {fmt(wt,m.unit)} team target</div>
              <MiniBar value={val} target={wt} color={BLUE}/>
            </div>
          );
        })}
      </div>

      <SectionLabel>Agent comparison — Q1 avg weekly calls</SectionLabel>
      <div style={{background:WHITE,borderRadius:8,border:`1px solid ${BORDER}`,padding:"16px",marginBottom:"1.5rem"}}>
        {agentAvgs.map(a=>(
          <div key={a.name} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:a.color}}/>
                <span style={{fontSize:13,fontWeight:600,color:TEXT_DK}}>{a.name}</span>
              </div>
              <span style={{fontSize:13,fontWeight:600,color:TEXT_DK}}>{fmtAvg(a.callsRaw,"calls")} avg/wk</span>
            </div>
            <div style={{width:"100%",height:10,background:"#e8eef5",borderRadius:5,overflow:"hidden"}}>
              <div style={{width:`${Math.min((a.callsRaw||0)/maxCalls*100,100)}%`,height:"100%",background:a.color,borderRadius:5}}/>
            </div>
          </div>
        ))}
      </div>

      <SectionLabel>Agent comparison — Q1 avg weekly bound premium</SectionLabel>
      <div style={{background:WHITE,borderRadius:8,border:`1px solid ${BORDER}`,padding:"16px",marginBottom:"1.5rem"}}>
        {agentAvgs.map(a=>(
          <div key={a.name} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:a.color}}/>
                <span style={{fontSize:13,fontWeight:600,color:TEXT_DK}}>{a.name}</span>
              </div>
              <span style={{fontSize:13,fontWeight:600,color:TEXT_DK}}>{fmtAvg(a.premiumRaw,"$")} avg/wk</span>
            </div>
            <div style={{width:"100%",height:10,background:"#e8eef5",borderRadius:5,overflow:"hidden"}}>
              <div style={{width:`${Math.min((a.premiumRaw||0)/maxPrem*100,100)}%`,height:"100%",background:a.color,borderRadius:5}}/>
            </div>
          </div>
        ))}
      </div>

      <SectionLabel>Agent scorecards — Q1 weekly averages</SectionLabel>
      <div style={{overflowX:"auto",borderRadius:8,border:`1px solid ${BORDER}`,overflow:"hidden"}}>
        <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
          <thead><tr>
            <th style={{...thS,textAlign:"left"}}>Agent</th>
            {METRIC_DEFS.map(m=><th key={m.id} style={thS}>{m.label}</th>)}
            <th style={thS}>Premium Status</th>
          </tr></thead>
          <tbody>{agentAvgs.map(a=>{
            const premPct=a.premiumRaw!=null?a.premiumRaw/targets.premium.weekly:null;
            const cs=cellBg(a.premiumRaw,targets.premium.weekly);
            return(<tr key={a.name}>
              <td style={{...tdS,textAlign:"left"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:24,height:24,borderRadius:"50%",background:a.color,display:"flex",alignItems:"center",justifyContent:"center",color:WHITE,fontSize:10,fontWeight:700}}>{a.name.slice(0,2).toUpperCase()}</div>
                  <span style={{fontWeight:600,color:TEXT_DK}}>{a.name}</span>
                </div>
              </td>
              <td style={tdS}>{fmtAvg(a.callsRaw,"calls")}</td>
              <td style={tdS}>{fmtAvg(a.vcRaw,"items")}</td>
              <td style={{...tdS,...cs,borderRadius:4}}>{fmtAvg(a.premiumRaw,"$")}</td>
              <td style={tdS}>{fmtAvg(a.quotesRaw,"quotes")}</td>
              <td style={{...tdS,fontWeight:600,color:premPct==null?TEXT_LT:premPct>=0.95?GREEN_TX:premPct>=0.80?YELLOW_TX:RED_TX}}>
                {premPct!=null?(premPct>=0.95?"On Target":premPct>=0.80?"Watch":"Below Target"):"No data"}
              </td>
            </tr>);
          })}</tbody>
        </table>
      </div>
    </div>
  );
}

function SectionLabel({children}){
  return <div style={{fontSize:11,fontWeight:700,color:TEXT_MD,textTransform:"uppercase",letterSpacing:".06em",marginBottom:10}}>{children}</div>;
}

function DailyView({agentData,targets,lsps}){
  return(
    <div>
      <div style={{fontSize:11,color:TEXT_LT,marginBottom:"1rem",fontWeight:500,textTransform:"uppercase",letterSpacing:".05em"}}>All agents · Current week · Due 5:15 PM daily</div>
      {lsps.map(a=>(
        <div key={a.id} style={{marginBottom:"1.5rem"}}>
          <div style={{fontSize:13,fontWeight:700,color:NAVY,marginBottom:6,paddingBottom:5,borderBottom:`2px solid ${BLUE}`,display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:26,height:26,borderRadius:"50%",background:AGENT_COLORS[a.id]||NAVY,display:"flex",alignItems:"center",justifyContent:"center",color:WHITE,fontSize:11,fontWeight:700}}>{a.name.slice(0,2).toUpperCase()}</div>
            {a.name}
          </div>
          <div style={{overflowX:"auto",borderRadius:8,border:`1px solid ${BORDER}`,overflow:"hidden"}}>
            <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
              <thead><tr>
                <th style={{...thS,textAlign:"left",minWidth:130}}>Metric</th>
                {DAYS.map(d=><th key={d} style={thS}>{d}</th>)}
                <th style={thS}>Total</th><th style={thS}>Status</th>
              </tr></thead>
              <tbody>{METRIC_DEFS.map(m=>{
                const vals=(agentData[a.id]?.daily||{})[m.id]||Array(5).fill(null);
                const tgt=m.id==="quotes"?targets[m.id].weekly/5:targets[m.id].daily;
                const wt=targets[m.id].weekly;
                const tot=sumArr(vals);
                const entered=vals.filter(v=>v!=null).length;
                const status=entered===0?"—":tot>=wt*0.95?"On Target":tot>=wt*0.80?"Watch":"Below Target";
                const sc=status==="On Target"?GREEN_TX:status==="Watch"?YELLOW_TX:status==="—"?TEXT_LT:RED;
                return(<tr key={m.id}>
                  <td style={{...tdS,textAlign:"left",fontWeight:500}}>{m.label}</td>
                  {vals.map((v,i)=><td key={i} style={{...tdS,...cellBg(v,tgt),borderRadius:4,fontWeight:500}}>{fmt(v,m.unit)}</td>)}
                  <td style={{...tdS,fontWeight:600,color:NAVY}}>{fmt(tot,m.unit)}</td>
                  <td style={{...tdS,fontWeight:600,color:sc}}>{status}</td>
                </tr>);
              })}</tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

function TrackerView({agentData,agentId,qId,targets,updateWk}){
  const wk=agentData[agentId]?.wk?.[qId]||emptyWeeks();
  let lastCat=null;
  const rows=[];
  METRIC_DEFS.forEach(m=>{
    if(m.category!==lastCat){lastCat=m.category;rows.push(<tr key={m.category+"-h"}><td colSpan={16} style={catS}>{m.category}</td></tr>);}
    const vals=wk[m.id];
    const a=avg(vals);
    const tgt=targets[m.id].weekly;
    const vs=a!=null?((a-tgt)/tgt*100):null;
    rows.push(<tr key={m.id}>
      <td style={{...tdS,textAlign:"left",fontWeight:500}}>{m.label}</td>
      <td style={{...tdS,color:TEXT_LT,fontSize:11}}>{fmt(tgt,m.unit)}/wk</td>
      {vals.map((v,i)=>{
        const ct=m.id==="calls"?targets[m.id].daily*5:targets[m.id].weekly;
        const cs=cellBg(v,ct);
        return(<td key={i} style={tdS}><input type="number" value={v==null?"":v} onChange={e=>updateWk(agentId,qId,m.id,i,e.target.value)} placeholder="-"
          style={{width:58,border:`1px solid ${BORDER}`,borderRadius:4,padding:"3px 4px",fontSize:11,textAlign:"center",background:cs.background,color:cs.color}}/></td>);
      })}
      <td style={{...tdS,...cellBg(a,tgt),borderRadius:4,fontWeight:600}}>{fmtAvg(a,m.unit)}</td>
      <td style={{...tdS,fontWeight:600,fontSize:12,color:vs==null?TEXT_LT:vs>=0?GREEN_TX:RED}}>{vs!=null?(vs>=0?"+":"")+vs.toFixed(1)+"%":"—"}</td>
    </tr>);
  });
  return(
    <div style={{overflowX:"auto",borderRadius:8,border:`1px solid ${BORDER}`,overflow:"hidden"}}>
      <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
        <thead><tr>
          <th style={{...thS,textAlign:"left",minWidth:130}}>Metric</th>
          <th style={{...thS,color:BLUE_LT,fontSize:10}}>Target</th>
          {Array.from({length:12},(_,i)=><th key={i} style={thS}>Wk {i+1}</th>)}
          <th style={thS}>Avg</th><th style={thS}>vs Target</th>
        </tr></thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

function MonthlyView({agentData,agentId,qId,targets,updateMonthly}){
  const q=QUARTERS.find(x=>x.id===qId);
  const md=agentData[agentId]?.monthly||emptyMonthly();
  let lastCat=null;
  const rows=[];
  METRIC_DEFS.forEach(m=>{
    if(m.category!==lastCat){lastCat=m.category;rows.push(<tr key={m.category+"-h"}><td colSpan={8} style={catS}>{m.category}</td></tr>);}
    const mdata=md[m.id]||{};
    const mt=targets[m.id].monthly;
    const qt=sumArr(q.months.map(mo=>mdata[mo]));
    const vs=qt>0?((qt-mt*3)/(mt*3)*100):null;
    rows.push(<tr key={m.id}>
      <td style={{...tdS,textAlign:"left",fontWeight:500}}>{m.label}</td>
      <td style={{...tdS,color:TEXT_LT,fontSize:11}}>{fmt(mt,m.unit)}/mo</td>
      {q.months.map(mo=>{
        const v=mdata[mo];
        const cs=cellBg(v,mt);
        return(<td key={mo} style={tdS}><input type="number" value={v==null?"":v} onChange={e=>updateMonthly(agentId,m.id,mo,e.target.value)} placeholder="-"
          style={{width:80,border:`1px solid ${BORDER}`,borderRadius:4,padding:"3px 4px",fontSize:11,textAlign:"center",background:cs.background,color:cs.color}}/></td>);
      })}
      <td style={{...tdS,fontWeight:600,color:NAVY}}>{qt>0?fmt(qt,m.unit):"—"}</td>
      <td style={{...tdS,fontWeight:600,fontSize:12,color:vs==null?TEXT_LT:vs>=0?GREEN_TX:RED}}>{vs!=null?(vs>=0?"+":"")+vs.toFixed(1)+"%":"—"}</td>
    </tr>);
  });
  return(
    <div>
      <div style={{fontSize:13,fontWeight:700,color:NAVY,marginBottom:8}}>{q.label} · {q.monthLabels.join(" / ")}</div>
      <div style={{overflowX:"auto",borderRadius:8,border:`1px solid ${BORDER}`,overflow:"hidden"}}>
        <table style={{borderCollapse:"collapse",width:"100%",fontSize:12}}>
          <thead><tr>
            <th style={{...thS,textAlign:"left",minWidth:130}}>Metric</th>
            <th style={{...thS,color:BLUE_LT,fontSize:10}}>Monthly target</th>
            {q.monthLabels.map(ml=><th key={ml} style={thS}>{ml}</th>)}
            <th style={thS}>Q Total</th><th style={thS}>vs Goal</th>
          </tr></thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsView({targets,updateTarget}){
  const types=[{key:"daily",label:"Daily"},{key:"weekly",label:"Weekly"},{key:"monthly",label:"Monthly"}];
  return(
    <div>
      <div style={{fontSize:13,fontWeight:700,color:NAVY,marginBottom:4}}>Goals & Targets</div>
      <div style={{fontSize:12,color:TEXT_MD,marginBottom:"1.25rem"}}>Edit targets below. Changes apply immediately to all calculations and color coding.</div>
      {METRIC_DEFS.map(m=>(
        <div key={m.id} style={{background:WHITE,border:`1px solid ${BORDER}`,borderRadius:8,padding:"14px 16px",marginBottom:10}}>
          <div style={{fontSize:13,fontWeight:700,color:NAVY,marginBottom:10}}>{m.label}</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}>
            {types.map(t=>{
              if(t.key==="daily"&&targets[m.id].daily==null)return null;
              return(
                <div key={t.key}>
                  <div style={{fontSize:11,color:TEXT_MD,fontWeight:500,marginBottom:4}}>{t.label} target ({m.unit})</div>
                  <input type="number" min="0" value={targets[m.id][t.key]??""} onChange={e=>updateTarget(m.id,t.key,e.target.value)}
                    style={{width:"100%",border:`1.5px solid ${BORDER}`,borderRadius:6,padding:"7px 10px",fontSize:14,background:WHITE,color:TEXT_DK,boxSizing:"border-box"}}/>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{marginTop:12,padding:"10px 14px",background:NAVY_LT,borderRadius:8,fontSize:12,color:TEXT_MD}}>
        Changes save automatically and update all scorecard calculations, color coding, and the leadership snapshot in real time.
      </div>
    </div>
  );
}
