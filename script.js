
"use strict";
var KEY="tousi072palette",palette=[];
function $(id){return document.getElementById(id);}
function hex(r,g,b){return "#"+[r,g,b].map(function(v){return Math.round(v).toString(16).padStart(2,"0");}).join("").toUpperCase();}
function hsl(r,g,b){
  r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
  if(d){s=l>0.5?d/(2-mx-mn):d/(mx+mn);
    if(mx===r)h=((g-b)/d+(g<b?6:0));else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;}
  return "hsl("+Math.round(h)+", "+Math.round(s*100)+"%, "+Math.round(l*100)+"%)";
}
// Real extraction: downscale to <=160px, bucket pixels into 4-bit-per-channel
// cubes, average the true colors inside each bucket, rank by pixel count.
function extract(source,w,h){
  var scale=Math.min(1,160/Math.max(w,h));
  var cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
  var cv=document.createElement("canvas");cv.width=cw;cv.height=ch;
  var ctx=cv.getContext("2d");ctx.drawImage(source,0,0,cw,ch);
  var data=ctx.getImageData(0,0,cw,ch).data;
  var buckets={},total=0;
  for(var i=0;i<data.length;i+=4){
    if(data[i+3]<125)continue; // skip transparent pixels
    var key=(data[i]>>4)+","+(data[i+1]>>4)+","+(data[i+2]>>4);
    if(!buckets[key])buckets[key]={r:0,g:0,b:0,n:0};
    var bk=buckets[key];bk.r+=data[i];bk.g+=data[i+1];bk.b+=data[i+2];bk.n++;total++;
  }
  if(!total)return[];
  return Object.keys(buckets).map(function(k){var bk=buckets[k];
    return{r:bk.r/bk.n,g:bk.g/bk.n,b:bk.b/bk.n,pct:bk.n/total*100};})
    .sort(function(a,b){return b.pct-a.pct;});
}
var allColors=[];
function render(){
  var n=+$("countRange").value;$("countLabel").textContent=n;
  palette=allColors.slice(0,n);
  if(!palette.length){$("palette").innerHTML='<p class="empty">No colors found — the image may be fully transparent.</p>';$("cssOut").value="";return;}
  $("palette").innerHTML='<div class="palette">'+palette.map(function(c){
    var hx=hex(c.r,c.g,c.b);
    return '<button class="swatch" data-hex="'+hx+'" title="Copy '+hx+'"><div class="chip" style="background:'+hx+'"></div>'+
      '<div class="meta"><b>'+hx+"</b><br>rgb("+Math.round(c.r)+", "+Math.round(c.g)+", "+Math.round(c.b)+")<br>"+hsl(c.r,c.g,c.b)+"<br>"+c.pct.toFixed(1)+"% of image</div></button>";
  }).join("")+"</div>";
  Array.prototype.forEach.call(document.querySelectorAll(".swatch"),function(s){
    s.onclick=function(){copyText(s.getAttribute("data-hex"));};});
  $("cssOut").value=":root {\n"+palette.map(function(c,i){return "  --color-"+(i+1)+": "+hex(c.r,c.g,c.b)+";";}).join("\n")+"\n}";
  try{localStorage.setItem(KEY,JSON.stringify(palette.map(function(c){return hex(c.r,c.g,c.b);})));}catch(e){}
}
function copyText(t){
  function done(){$("copyMsg").textContent="Copied "+t;}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){$("copyMsg").textContent=t+" (copy manually)";});}
  else{$("copyMsg").textContent=t+" (clipboard unavailable — copy manually)";}
}
function showSource(source,w,h,label){
  var pv=$("preview"),ctx=pv.getContext("2d");
  var scale=Math.min(pv.width/w,pv.height/h,1);
  ctx.clearRect(0,0,pv.width,pv.height);
  ctx.drawImage(source,0,0,Math.round(w*scale),Math.round(h*scale));
  allColors=extract(source,w,h);
  $("imgInfo").textContent=label+" · "+w+"×"+h+"px · "+allColors.length+" color buckets found";
  $("error").textContent="";render();
}
function loadFile(file){
  if(!file)return;
  if(file.type.indexOf("image/")!==0){$("error").textContent="That file is not an image. Choose a PNG, JPG, GIF or WebP.";return;}
  if(file.size>25*1024*1024){$("error").textContent="Image is over 25 MB — please use a smaller file.";return;}
  var url=URL.createObjectURL(file),img=new Image();
  img.onload=function(){showSource(img,img.naturalWidth,img.naturalHeight,file.name);URL.revokeObjectURL(url);};
  img.onerror=function(){$("error").textContent="Could not read that image file.";URL.revokeObjectURL(url);};
  img.src=url;
}
$("fileInput").addEventListener("change",function(){loadFile(this.files[0]);});
var drop=$("drop");
["dragover","dragenter"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("over");});});
["dragleave","drop"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove("over");});});
drop.addEventListener("drop",function(e){if(e.dataTransfer&&e.dataTransfer.files.length)loadFile(e.dataTransfer.files[0]);});
$("demoBtn").onclick=function(){
  // Built-in SAMPLE image, painted on a canvas: sunset bands + sun + sea.
  var cv=document.createElement("canvas");cv.width=480;cv.height=320;var ctx=cv.getContext("2d");
  var bands=["#2e86ab","#f0a202","#e4572e","#7a2e1d","#1c3d5a"];
  bands.forEach(function(c,i){ctx.fillStyle=c;ctx.fillRect(0,i*64,480,64);});
  ctx.fillStyle="#fdf6ec";ctx.beginPath();ctx.arc(340,110,52,0,7);ctx.fill();
  ctx.fillStyle="#14161a";ctx.fillRect(0,288,480,32);
  showSource(cv,480,320,"Built-in sample image (generated, not a photo)");
};
$("countRange").addEventListener("input",render);
$("copyAll").onclick=function(){
  if(!palette.length){$("error").textContent="Extract a palette first.";return;}
  copyText(palette.map(function(c){return hex(c.r,c.g,c.b);}).join(", "));
};
$("downloadJson").onclick=function(){
  if(!palette.length){$("error").textContent="Extract a palette first.";return;}
  var payload=JSON.stringify(palette.map(function(c){return{hex:hex(c.r,c.g,c.b),
    rgb:[Math.round(c.r),Math.round(c.g),Math.round(c.b)],hsl:hsl(c.r,c.g,c.b),percent:+c.pct.toFixed(2)};}),null,2);
  var a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([payload],{type:"application/json"}));
  a.download="palette.json";document.body.appendChild(a);a.click();a.remove();
  $("copyMsg").textContent="Palette JSON downloaded.";
};
