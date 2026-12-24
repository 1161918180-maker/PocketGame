<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#fffdf6">
<title>口袋街机 · 选择游戏</title>
<style>
:root{--ink:#1b1b32;--line:3px solid var(--ink)}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;background:#f8f6ed;min-height:100vh;isolation:isolate;background-image:radial-gradient(#e1dfd6 1px,transparent 1.3px);background-size:18px 18px}
button{appearance:none;background:#fffefa;color:inherit;cursor:pointer;font:inherit;font-weight:800;display:inline-flex;align-items:center;justify-content:center;gap:10px;touch-action:manipulation;transition:transform .14s,box-shadow .14s}
button:focus-visible{outline:4px solid #2768ea;outline-offset:5px}
button svg{height:21px;width:21px}
header{background:#fffdf6;border-bottom:var(--line)}
.bar{width:min(1160px,90%);height:80px;display:flex;align-items:center;justify-content:space-between;margin:auto}
.brand,.tools,.headline,.name,.best,.record,.panelTitle,.modalbar{display:flex;align-items:center}
.brand{font-size:26px;gap:12px;font-weight:900;letter-spacing:1px;-webkit-text-stroke:.8px}
.brand svg{width:52px;height:42px}
.tools{gap:16px}
.bordered{border:2.5px solid var(--ink);box-shadow:2px 3px 0 var(--ink);border-radius:12px;padding:0 18px;height:42px;font-size:15px}
.help{width:42px;padding:0}
main{padding:clamp(38px,6vh,78px) 0 66px;margin:auto;width:min(1090px,90%)}
.headline{justify-content:center;gap:25px}
h1{font-size:clamp(40px,3.8vw,58px);line-height:1.25;letter-spacing:3px;font-weight:1000;-webkit-text-stroke:1.6px;margin:0}
.flair{width:55px;height:49px}
.flair:last-child{transform:scaleX(-1)}
.en{display:flex;align-items:center;justify-content:center;gap:14px;color:#747184;font:bold 14px Consolas,monospace;letter-spacing:4px;margin:9px 0 clamp(32px,4.5vh,56px)}
.en:before,.en:after{content:"";width:44px;height:3px;background:repeating-linear-gradient(to right,#a9a6ad 0 7px,transparent 7px 11px)}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,2.3vw,36px)}
.card{background:#fffefa;border:var(--line);border-radius:22px;overflow:hidden;box-shadow:5px 6px 0 var(--ink);position:relative}
.cover{display:block;width:100%;aspect-ratio:160/114;image-rendering:pixelated;border-bottom:var(--line);cursor:pointer}
.info{padding:20px 21px 23px}
.name{justify-content:space-between;gap:6px}
h2{margin:0;font-size:clamp(21px,1.85vw,28px);font-weight:950;letter-spacing:1px;-webkit-text-stroke:.6px}
.best{gap:6px;font:bold 18px Consolas,monospace;white-space:nowrap}
.best svg{width:22px;height:22px}
p{color:#626175;font-size:clamp(13px,1.1vw,16px);font-weight:500;line-height:1.65;margin:8px 0 21px}
.play{width:100%;height:52px;border:var(--line);border-radius:12px;font-size:18px;letter-spacing:1px;box-shadow:0 4px 0 var(--ink);background:var(--accent)}
.play svg{width:16px;height:18px}
.random{margin:clamp(35px,5.5vh,66px) auto 0;display:flex;font-size:17px;height:49px;border-radius:25px;padding:0 23px;gap:11px;box-shadow:3px 4px var(--ink)}
.random svg{height:24px;width:24px}
@media(hover:hover){.bordered:hover,.play:hover{transform:translateY(-3px);box-shadow:3px 6px 0 var(--ink)}}
.bordered:active,.play:active{transform:translate(1px,3px);box-shadow:0 1px var(--ink)}
#decor{position:fixed;bottom:0;left:0;z-index:-1;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}
dialog{border:var(--line);background:#fffdf7;border-radius:20px;box-shadow:5px 6px var(--ink);color:var(--ink);padding:0;width:min(440px,91vw);max-width:100%;max-height:97vh;max-height:97dvh;overflow:auto}
dialog::backdrop{background:rgba(22,20,47,.62);backdrop-filter:blur(4px)}
body:has(dialog[open]){overflow:hidden}
.panel{padding:23px}
.panelTitle,.modalbar{justify-content:space-between}
.close{border:2px solid var(--ink);border-radius:10px;width:34px;height:34px;padding:0}
.record{gap:14px;padding:18px 0;border-bottom:2px dashed #d9d8d8}
.record:last-child{border-bottom:none;padding-bottom:0}
.record canvas{width:76px;border-radius:10px;border:2px solid var(--ink);image-rendering:pixelated}
.record strong{font-size:18px}
.record p{margin:4px 0 0;font-size:14px}
.small{font-size:13px;color:#737285;margin:18px 0 0}
#game{width:auto;overflow:hidden}
.modalbar{height:51px;padding:0 12px;font-size:16px;border-bottom:var(--line)}
#screen{display:block;width:min(420px,calc(100vw - 20px),calc((97vh - 60px)*.55556));width:min(420px,calc(100vw - 20px),calc((97dvh - 60px)*.55556));touch-action:none;user-select:none;cursor:pointer;aspect-ratio:360/648}
@media(max-width:930px){.info{padding:14px 13px 18px}.grid{gap:16px}.best{font-size:16px}.best svg{width:18px}.card{border-radius:16px}main{width:94%}p{font-size:12px}}
@media(max-width:750px){
.bar{height:65px;width:92%}.brand{font-size:20px;gap:7px}.brand svg{width:39px}.tools{gap:10px}.tools button{height:36px;font-size:13px;padding:0 10px;gap:6px}.tools .help{padding:0;width:36px}.tools svg{width:18px}
.headline{gap:15px}h1{font-size:34px}.flair{width:38px}.en{font-size:12px;margin:4px 0 24px}
main{padding:26px 0 45px;width:min(480px,91%)}.grid{grid-template-columns:1fr;gap:18px}.card{display:grid;grid-template-columns:38% 62%;box-shadow:3px 4px var(--ink)}
.cover{width:100%;height:100%;object-fit:cover;border-bottom:0;border-right:var(--line)}.info{padding:14px 12px 16px}h2{font-size:19px}.best{font-size:15px;gap:4px}p{font-size:12px;line-height:1.5;margin:5px 0 12px}.play{height:38px;font-size:15px;border-width:2px;border-radius:9px;box-shadow:0 3px var(--ink)}.play svg{width:12px}
.random{margin-top:26px;height:42px;font-size:15px}
}
@media(max-width:370px){.brand{font-size:17px}.tools{gap:7px}.info{padding:10px 8px 12px}h2{font-size:17px}.best{font-size:13px}.card{grid-template-columns:33% 67%}}
header{padding-top:env(safe-area-inset-top)}
body.playing{overflow:hidden;overscroll-behavior:none}
dialog:not([open]){display:none}
dialog.fallback{position:fixed;inset:0;margin:auto;z-index:10;box-shadow:0 0 0 120vmax rgba(13,14,44,.65)}
#screen{height:auto;aspect-ratio:auto;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
@media(max-width:750px),(pointer:coarse){
  .play,.tools button,.close{min-height:44px}
  .close{width:44px}
  .panel{padding:16px}
  .play{height:44px}
  button,.cover{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
  #game[open]{display:flex;flex-direction:column;align-items:center;position:fixed;inset:0;border:none;border-radius:0;background:var(--ink);margin:0;width:100%;height:100vh;height:100dvh;max-height:none;max-width:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-shadow:none}
  .modalbar{flex:none;background:#fffdf6;width:100%;height:56px;padding:0 12px 0 18px}
  #screen{margin:auto;flex:none}
  main{padding-bottom:calc(42px + env(safe-area-inset-bottom))}
}
@media(max-width:750px) and (max-height:730px){
  main{padding-top:12px}.en{display:none}.headline{margin-bottom:12px}
  .grid{gap:13px}.random{margin-top:19px}.info{padding-top:9px;padding-bottom:13px}
}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" xmlns="http://www.w3.org/2000/svg">
<symbol id="pad" viewBox="0 0 26 19">
<path fill="#1b1b32" d="M4 1h6v1h6V1h6v1h2v3h1v5h1v7h-1v1h-1v1h-4v-1h-1v-1h-1v-2H8v2H7v1H6v1H2v-1H1v-1H0v-7h1V5h1V2h2z"/>
<path fill="#a990ff" d="M4 3h5v1h8V3h5v3h1v5h1v6h-3v-2h-1v-2H6v2H5v2H2v-6h1V6h1z"/>
<path fill="#e7dbff" d="M4 3h5v1H5v2H4zm13 0h5v1h-5z"/>
<path fill="#1b1b32" d="M6 5h2v2h2v2H8v2H6V9H4V7h2zm5 5h4v1h-4zm5-2h3v3h-3zm3-3h3v3h-3z"/>
<path fill="#ffdb38" d="M16 8h2v2h-2z"/><path fill="#ff6879" d="M19 5h2v2h-2z"/>
</symbol>
<symbol id="cup" viewBox="0 0 18 18">
<path fill="#1b1b32" d="M3 1h12v2h3v5h-1v1h-2v1h-2v1h-2v2h3v1h1v3H3v-3h1v-1h3v-2H5v-1H3V9H1V8H0V3h3z"/>
<path fill="#ffac18" d="M4 2h10v6h-1v1h-1v1h-2v4h3v2H5v-2h3v-4H6V9H5V8H4z"/>
<path fill="#ffdf3f" d="M4 2h9v5h-2v2H7V8H5V7H4zm-3 2h2v3h1v1H2V7H1zm14 0h2v3h-1v1h-2V7h1zM5 14h7v1H5z"/>
<path fill="#fff8c1" d="M5 3h2v4H5z"/>
</symbol>
<symbol id="flair" viewBox="0 0 36 32">
<path fill="#1b1b32" d="M20 0h4v6h3v3h3v2h6v4h-6v2h-3v3h-3v6h-4v-6h-3v-3h-3v-2H8v-4h6V9h3V6h3zM4 19h3v4h4v3H7v4H4v-4H0v-3h4z"/>
<path fill="#ffcb32" d="M22 4v4h2v2h2v2h6v2h-6v2h-2v2h-2v4h-1v-4h-2v-2h-2v-2h-5v-2h5v-2h2V8h2V4z"/>
</symbol>
<symbol id="close" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></symbol>
</svg>
<canvas id="decor" aria-hidden="true"></canvas>
<header><div class="bar">
<div class="brand"><svg><use href="#pad"/></svg>口袋街机</div>
<div class="tools">
<button class="bordered" id="stats"><svg><use href="#cup"/></svg>我的战绩</button>
<button class="bordered help" id="help" aria-label="玩法说明" title="玩法说明"><svg viewBox="0 0 20 20"><path d="M5 7Q5 2 10 2Q15 2 15 6C15 10 10 9 10 13M10 16v2" fill="none" stroke="currentColor" stroke-width="3"/></svg></button>
</div></div></header>
<main>
<div class="headline"><svg class="flair"><use href="#flair"/></svg><h1>选择游戏</h1><svg class="flair"><use href="#flair"/></svg></div>
<div class="en">SELECT GAME</div>
<div class="grid"><p id="openHint">如果看不到三款游戏，请先保存完整的 HTML 文件，再用支持 JavaScript 的浏览器打开。</p></div>
<button class="bordered random" id="random">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h2c6 0 7 12 13 12h3m-4-4 4 4-4 4M3 18h2q3 0 5-3m4-6q2-3 4-3h3m-4-4 4 4-4 4"/></svg>
随机来一局</button>
</main>
<dialog id="details"><div class="panel"><div class="panelTitle"><h2></h2><button class="close" aria-label="关闭"><svg><use href="#close"/></svg></button></div><div id="records"></div></div></dialog>
<dialog id="game"><div class="modalbar"><strong></strong><button class="close" aria-label="返回大厅" title="返回大厅"><svg><use href="#close"/></svg></button></div><canvas id="screen" width="720" height="1296"></canvas></dialog>
<script>
/*BUNDLE*/
</script>
</body></html>
