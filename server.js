require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const { Client } = require("ssh2");

const app = express();
app.use(cors());
app.use(express.json({limit:"32kb"}));
const PORT = Number(process.env.PORT || 8787);
const API_KEY = process.env.BRIDGE_API_KEY || "";
const DEFAULT_HOST = process.env.PAGER_HOST || "172.16.52.1";

app.use((req,res,next)=>{
  if (req.path === "/health") return next();
  if (API_KEY && req.header("x-api-key") !== API_KEY) return res.status(401).json({error:"Invalid bridge API key"});
  next();
});

app.get("/health",(_req,res)=>res.json({ok:true,service:"CIPHERX Pager Bridge",version:"1.0.0",mode:"read-only"}));

function runSSH(host, command, timeout=10000) {
  return new Promise((resolve,reject)=>{
    const conn = new Client();
    let settled=false;
    const finish=(err,value)=>{if(settled)return;settled=true;conn.end();err?reject(err):resolve(value);};
    const config={host,port:Number(process.env.PAGER_PORT||22),username:process.env.PAGER_USER||"root",readyTimeout:timeout};
    if(process.env.PAGER_PASSWORD) config.password=process.env.PAGER_PASSWORD;
    if(process.env.PAGER_KEY_PATH) config.privateKey=fs.readFileSync(process.env.PAGER_KEY_PATH);
    conn.on("ready",()=>conn.exec(command,(err,stream)=>{
      if(err)return finish(err);
      let out="",error="";
      stream.on("data",d=>out+=d.toString());
      stream.stderr.on("data",d=>error+=d.toString());
      stream.on("close",code=>finish(null,{code,stdout:out.slice(0,12000),stderr:error.slice(0,4000)}));
    })).on("error",err=>finish(err));
    conn.connect(config);
    setTimeout(()=>finish(new Error("SSH operation timed out")),timeout+1000).unref();
  });
}
function validHost(h){
  if(typeof h!=="string" || h.length>253) return false;
  // Restrict to IPv4 literals or simple hostnames; no shell metacharacters.
  return /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}|[a-zA-Z0-9.-]+)$/.test(h);
}
app.post("/pager/check",async(req,res)=>{
  const host=req.body.host||DEFAULT_HOST;
  if(!validHost(host)) return res.status(400).json({error:"Invalid Pager host"});
  try { const r=await runSSH(host,"printf 'CIPHERX_PAGER_SSH_OK\\n'"); res.json({connected:r.code===0,host,stdout:r.stdout}); }
  catch(e){res.status(502).json({connected:false,error:e.message});}
});
app.post("/pager/diagnostics",async(req,res)=>{
  const host=req.body.host||DEFAULT_HOST;
  if(!validHost(host)) return res.status(400).json({error:"Invalid Pager host"});
  // Fixed, read-only commands only. No user-supplied shell command is accepted.
  const commands=[
    ["system","uname -a"],
    ["uptime","uptime"],
    ["storage","df -h"],
    ["interfaces","ip -brief address 2>/dev/null || ip addr"]
  ];
  try {
    const results={host,createdAt:new Date().toISOString(),mode:"read-only"};
    for(const [name,cmd] of commands) results[name]=await runSSH(host,cmd);
    res.json(results);
  } catch(e){res.status(502).json({error:e.message});}
});
app.listen(PORT,process.env.HOST||"0.0.0.0",()=>console.log(`CIPHERX Pager Bridge listening on ${process.env.HOST||"0.0.0.0"}:${PORT}`));
