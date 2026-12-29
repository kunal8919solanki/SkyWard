// Minimal static file server for local preview (development only).
const http=require("http");
const fs=require("fs");
const path=require("path");
const ROOT=__dirname;
const PORT=5173;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".svg":"image/svg+xml"};
http.createServer((req,res)=>{
  let urlPath;
  try{urlPath=decodeURIComponent((req.url||"/").split("?")[0])}catch(e){res.writeHead(400);res.end("Bad request");return}
  if(urlPath==="/")urlPath="/index.html";
  const filePath=path.resolve(ROOT,"."+urlPath);
  if(filePath!==ROOT&&!filePath.startsWith(ROOT+path.sep)){res.writeHead(403);res.end("Forbidden");return}
  fs.readFile(filePath,(err,data)=>{
    if(err){res.writeHead(err.code==="EACCES"?403:404,{"Content-Type":"text/plain; charset=utf-8"});res.end(err.code==="EACCES"?"Forbidden":"Not found");return}
    res.writeHead(200,{"Content-Type":MIME[path.extname(filePath).toLowerCase()]||"application/octet-stream","X-Content-Type-Options":"nosniff"});res.end(data)
  })
}).listen(PORT,"127.0.0.1",()=>console.log("SkyWard dev server on http://127.0.0.1:"+PORT));
