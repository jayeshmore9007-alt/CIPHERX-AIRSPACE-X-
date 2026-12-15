import React, { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

const C = { bg:"#05080F", panel:"#0D1422", line:"#1B2A3D", cyan:"#00F0FF", green:"#10B981", purple:"#A855F7", white:"#EAF4FF", muted:"#8BA0B8", amber:"#F59E0B" };
type Tab = "Home"|"Network"|"Pager"|"Reports"|"AI"|"Settings";
type Device = { id:string; name:string; address:string; type:string; trust:"Trusted"|"Review"; note:string };
const seed: Device[] = [
 {id:"d1",name:"Local Gateway",address:"192.168.1.1",type:"Router",trust:"Trusted",note:"Manually recorded example"},
 {id:"d2",name:"Pineapple Pager",address:"172.16.52.1",type:"Security device",trust:"Review",note:"Verify that this is your Pager"}
];
const styles = {
 page:{flex:1,backgroundColor:C.bg,paddingTop:48} as const,
 title:{color:C.white,fontSize:23,fontWeight:"900",letterSpacing:1} as const,
 sub:{color:C.muted,fontSize:11,letterSpacing:1,marginTop:4} as const,
 card:{backgroundColor:C.panel,borderColor:C.line,borderWidth:1,borderRadius:15,padding:14,marginBottom:11} as const,
 label:{color:C.muted,fontSize:11,letterSpacing:1,fontWeight:"700"} as const,
 value:{color:C.white,fontSize:21,fontWeight:"800",marginTop:7} as const,
 body:{color:C.white,fontSize:13,lineHeight:20} as const,
 input:{borderColor:C.line,borderWidth:1,borderRadius:10,padding:12,color:C.white,marginTop:8,backgroundColor:"#080F1B"} as const,
};
function Button({title,onPress,outline=false}:any){return <TouchableOpacity onPress={onPress} style={{padding:12,borderRadius:10,borderWidth:1,borderColor:outline?C.line:C.cyan,backgroundColor:outline?"transparent":"#07303A",marginTop:8,alignItems:"center"}}><Text style={{color:outline?C.white:C.cyan,fontWeight:"800"}}>{title}</Text></TouchableOpacity>}
function Card({children}:any){return <View style={styles.card}>{children}</View>}
export default function Home(){
 const [tab,setTab]=useState<Tab>("Home");
 const [api,setApi]=useState("http://192.168.1.20:8787");
 const [apiKey,setApiKey]=useState("");
 const [pagerHost,setPagerHost]=useState("172.16.52.1");
 const [status,setStatus]=useState("Not checked");
 const [devices,setDevices]=useState<Device[]>(seed);
 const [logs,setLogs]=useState<string[]>(["System ready. No scan has been started."]);
 const [question,setQuestion]=useState("");
 const [answer,setAnswer]=useState("नमस्कार! मी CIPHERX AIRSPACE X मराठी ऑफलाइन सहाय्यक आहे. नेटवर्क सुरक्षिततेबद्दल प्रश्न विचारा.");
 const [busy,setBusy]=useState(false);
 const [report,setReport]=useState<any>(null);
 const tabs:Tab[]=["Home","Network","Pager","Reports","AI","Settings"];
 const addLog=(s:string)=>setLogs(p=>[new Date().toLocaleString()+" — "+s,...p].slice(0,40));
 const headers=useMemo(()=>({"Content-Type":"application/json",...(apiKey?{"x-api-key":apiKey}:{})}),[apiKey]);
 async function bridge(path:string,body?:any){
   const r=await fetch(api.replace(/\/$/,"")+path,{method:body?"POST":"GET",headers,...(body?{body:JSON.stringify(body)}:{})});
   const j=await r.json(); if(!r.ok) throw new Error(j.error||"Bridge request failed"); return j;
 }
 async function checkBridge(){
   try{setBusy(true);const j=await bridge("/health");setStatus("Bridge online");addLog("Bridge reachable: "+JSON.stringify(j));Alert.alert("Bridge online","Android app can reach the LAN bridge.");}
   catch(e:any){setStatus("Offline");Alert.alert("Connection failed",e.message+"\\nCheck the bridge URL and same-LAN connection.");}
   finally{setBusy(false);}
 }
 async function checkPager(){
   try{setBusy(true);const j=await bridge("/pager/check",{host:pagerHost});setStatus(j.connected?"Pager connected":"Pager not reachable");addLog("Pager connection check completed.");Alert.alert("Pager check",j.connected?"SSH connection successful.":"Pager could not be reached.");}
   catch(e:any){setStatus("Check failed");Alert.alert("Pager check failed",e.message);}
   finally{setBusy(false);}
 }
 async function getDiagnostics(){
   try{setBusy(true);const j=await bridge("/pager/diagnostics",{host:pagerHost});setReport(j);addLog("Read-only Pager diagnostics collected.");Alert.alert("Diagnostics","Read-only diagnostics received.");}
   catch(e:any){Alert.alert("Diagnostics unavailable",e.message);}
   finally{setBusy(false);}
 }
 function copilot(q:string){
   const s=q.toLowerCase();
   if(!q.trim()) return "कृपया प्रश्न लिहा.";
   if(s.includes("pager")||s.includes("pineapple")) return "Pager तपासण्यासाठी आधी तो तुमच्या अधिकृत नेटवर्कला जोडा. Settings मध्ये Bridge URL आणि Pager IP तपासा. नंतर Pager tab मधील Connection Test वापरा.";
   if(s.includes("wifi")||s.includes("network")||s.includes("नेटवर्क")) return "सुरक्षित सुरुवात: स्वतःच्या राउटरमधील connected devices यादी तपासा, अनोळखी devices नोंदवा आणि प्रत्येक device चा मालक पडताळा. परवानगीशिवाय इतर नेटवर्क स्कॅन करू नका.";
   if(s.includes("report")||s.includes("रिपोर्ट")) return "Reports विभागात उपलब्ध inventory export करा. रिपोर्टमध्ये वेळ, device address, trust status आणि निरीक्षण नोंद ठेवा. Export केलेली फाईल सुरक्षित ठेवा.";
   if(s.includes("iot")) return "IoT audit साठी device model, firmware version, default credentials बदलले आहेत का, आणि अनावश्यक services बंद आहेत का हे अधिकृत पद्धतीने तपासा.";
   if(s.includes("security")||s.includes("सुरक्षा")) return "सुरक्षा सुधारण्यासाठी firmware अपडेट करा, मजबूत unique passwords वापरा, guest network वेगळे ठेवा आणि अनावश्यक remote administration बंद करा.";
   return "मी offline नियम-आधारित Marathi Copilot आहे. मी नेटवर्क inventory, Pager setup, IoT सुरक्षा, reports आणि सुरक्षित configuration याबद्दल मार्गदर्शन करू शकतो. अधिक अचूक मदतीसाठी प्रश्न थोडा स्पष्ट लिहा.";
 }
 async function exportReport(){
   const payload={product:"CIPHERX AIRSPACE X",version:"1.0.0",createdAt:new Date().toISOString(),devices,events:logs, pagerDiagnostics:report};
   const path=FileSystem.documentDirectory+"cipherx-airspace-report.json";
   await FileSystem.writeAsStringAsync(path,JSON.stringify(payload,null,2));
   if(await Sharing.isAvailableAsync()) await Sharing.shareAsync(path);
   else Alert.alert("Report saved",path);
 }
 function addDemoDevice(){
   const id="d"+Date.now();
   setDevices(p=>[...p,{id,name:"New device (manual)",address:"Not provided",type:"Unclassified",trust:"Review",note:"Manual placeholder; edit source to add real record"}]);
   addLog("Manual placeholder device added.");
 }
 const nav=<View style={{flexDirection:"row",flexWrap:"wrap",gap:6,marginTop:12,marginBottom:12}}>{tabs.map(t=><TouchableOpacity key={t} onPress={()=>setTab(t)} style={{paddingVertical:8,paddingHorizontal:10,borderRadius:9,backgroundColor:tab===t?"#07303A":C.panel,borderWidth:1,borderColor:tab===t?C.cyan:C.line}}><Text style={{color:tab===t?C.cyan:C.muted,fontSize:11,fontWeight:"800"}}>{t}</Text></TouchableOpacity>)}</View>;
 return <View style={styles.page}>
  <View style={{paddingHorizontal:16}}>
   <Text style={styles.title}>CIPHERX <Text style={{color:C.cyan}}>AIRSPACE X</Text></Text>
   <Text style={styles.sub}>DEFENSIVE NETWORK INTELLIGENCE • v1.0.0</Text>
   {nav}
  </View>
  <ScrollView contentContainerStyle={{paddingHorizontal:16,paddingBottom:35}}>
   {tab==="Home"&&<>
    <Card><Text style={styles.label}>MASTER STATUS</Text><Text style={[styles.value,{color:C.green}]}>● SYSTEM READY</Text><Text style={[styles.body,{color:C.muted,marginTop:6}]}>Offline-first • No API key • Defensive mode</Text></Card>
    <View style={{flexDirection:"row",gap:9}}><View style={{flex:1}}><Card><Text style={styles.label}>INVENTORY</Text><Text style={styles.value}>{devices.length}</Text></Card></View><View style={{flex:1}}><Card><Text style={styles.label}>EVENTS</Text><Text style={styles.value}>{logs.length}</Text></Card></View></View>
    <Card><Text style={styles.label}>QUICK ACTIONS</Text><Button title="CHECK PAGER CONNECTION" onPress={checkPager}/><Button title="OPEN DEVICE INVENTORY" outline onPress={()=>setTab("Network")}/><Button title="ASK MARATHI COPILOT" outline onPress={()=>setTab("AI")}/></Card>
    <Card><Text style={styles.label}>RECENT EVENTS</Text>{logs.slice(0,4).map((l,i)=><Text key={i} style={[styles.body,{color:C.muted,marginTop:7}]}>{l}</Text>)}</Card>
   </>}
   {tab==="Network"&&<>
    <Text style={styles.title}>Device Inventory</Text><Text style={[styles.sub,{marginBottom:12}]}>MANUAL INVENTORY • NO ACTIVE PROBING</Text>
    {devices.map(d=><Card key={d.id}><Text style={{color:C.white,fontWeight:"800"}}>{d.name}</Text><Text style={[styles.body,{color:C.muted}]}>{d.address} • {d.type}</Text><Text style={{color:d.trust==="Trusted"?C.green:C.amber,marginTop:5,fontWeight:"800"}}>{d.trust}</Text><Text style={[styles.body,{color:C.muted,marginTop:4}]}>{d.note}</Text></Card>)}
    <Button title="ADD MANUAL PLACEHOLDER" onPress={addDemoDevice}/><Button title="EXPORT INVENTORY REPORT" outline onPress={exportReport}/>
   </>}
   {tab==="Pager"&&<>
    <Text style={styles.title}>Pager Integration</Text><Text style={[styles.sub,{marginBottom:12}]}>SSH BRIDGE • READ-ONLY DIAGNOSTICS</Text>
    <Card><Text style={styles.label}>PAGER ADDRESS</Text><TextInput value={pagerHost} onChangeText={setPagerHost} style={styles.input} autoCapitalize="none"/><Text style={[styles.body,{color:C.muted,marginTop:8}]}>Default address: 172.16.52.1. The app talks to a LAN bridge; the bridge performs SSH checks.</Text><Button title="TEST PAGER SSH" onPress={checkPager}/><Button title="COLLECT READ-ONLY DIAGNOSTICS" outline onPress={getDiagnostics}/></Card>
    <Card><Text style={styles.label}>CONNECTION STATUS</Text><Text style={[styles.value,{fontSize:17}]}>{status}</Text></Card>
    {report&&<Card><Text style={styles.label}>LATEST DIAGNOSTICS</Text><Text style={styles.body}>{JSON.stringify(report,null,2)}</Text></Card>}
   </>}
   {tab==="Reports"&&<>
    <Text style={styles.title}>Evidence Center</Text><Text style={[styles.sub,{marginBottom:12}]}>LOCAL JSON EXPORT</Text>
    <Card><Text style={styles.body}>Export contains manually recorded device inventory, event log, timestamp, and any diagnostics returned by the bridge.</Text><Button title="EXPORT JSON REPORT" onPress={exportReport}/></Card>
   </>}
   {tab==="AI"&&<>
    <Text style={styles.title}>Marathi AI Copilot</Text><Text style={[styles.sub,{marginBottom:12}]}>OFFLINE • RULE-BASED • NO CLOUD API</Text>
    <Card><Text style={styles.body}>{answer}</Text></Card>
    <TextInput value={question} onChangeText={setQuestion} placeholder="तुमचा प्रश्न मराठीत लिहा..." placeholderTextColor={C.muted} multiline style={[styles.input,{minHeight:90,textAlignVertical:"top"}]}/>
    <Button title="ASK COPILOT" onPress={()=>{setAnswer(copilot(question));addLog("Offline Copilot used.");}}/>
    <Text style={[styles.body,{color:C.muted,marginTop:10}]}>टीप: हा पहिल्या build मधील offline rule-based assistant आहे; तो मोठा language model नाही.</Text>
   </>}
   {tab==="Settings"&&<>
    <Text style={styles.title}>Settings</Text><Text style={[styles.sub,{marginBottom:12}]}>LOCAL BRIDGE CONFIGURATION</Text>
    <Card><Text style={styles.label}>BRIDGE BASE URL</Text><TextInput value={api} onChangeText={setApi} autoCapitalize="none" keyboardType="url" style={styles.input}/><Text style={styles.label}>BRIDGE API KEY (OPTIONAL)</Text><TextInput value={apiKey} onChangeText={setApiKey} secureTextEntry style={styles.input} placeholder="Set same key as bridge" placeholderTextColor={C.muted}/><Button title={busy?"CHECKING...":"TEST BRIDGE"} onPress={checkBridge}/><Text style={[styles.body,{color:C.muted,marginTop:8}]}>Android आणि bridge एकाच trusted LAN वर असावेत. Default URL बदलून bridge host चा LAN IP द्या.</Text></Card>
    <Card><Text style={styles.label}>PRIVACY</Text><Text style={styles.body}>No telemetry upload. No third-party AI API. Reports remain on the device until you share them.</Text></Card>
   </>}
  </ScrollView>
 </View>;
}
