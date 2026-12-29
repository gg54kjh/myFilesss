(()=> {
let dv = document.createElement("div"); dv.id = 'urldcdr'; dv.className = 'mydiv_class';
let st = document.createElement("style");
st.textContent = `
#urldcdr {position: fixed; top:0; left:1px; z-Index:2147483647; background:white}
#urldcdr button:not(#btcls) {all: revert; width: 17%}
#urldcdr #btcls {all: revert; width: 48%}
#txtar {padding-left:7px; border:none; width:1140px; height:150px; background:azure; color:#000} `;
let br =()=>document.createElement("br");
let b =()=> document.createElement("button");
let textarea = document.createElement("textarea");  textarea.id = 'txtar';
textarea.ondblclick=()=>textarea.select();
let bt1 = b(); bt1.innerHTML='DECODE'; bt1.onclick=()=>textarea.value=DecodeURI(textarea.value);
let bt2 = b(); bt2.innerHTML='ENCODE'; bt2.onclick=
()=>textarea.value=encodeURIComponent(textarea.value);
let bt3 = b(); bt3.innerHTML='Entity Dec.'; bt3.onclick=
()=>{
   let tx = document.createElement("textarea");
   tx.innerHTML = DecodeURI(textarea.value);
   textarea.value = tx.value
}
let bt4 = b(); bt4.innerHTML=' Entity Enc.'; bt4.onclick = function() {textarea.value = enc(textarea.value)};
function enc(str) {
   return Array.from(str).map(c => {
      const code = c.charCodeAt(0);
      if (
         (code >= 48 && code <= 57) || // 0-9
         (code >= 65 && code <= 90) || // A-Z
         (code >= 97 && code <= 122) || // a-z
         code === 32  //<<-- добавлен код пробела
      ) {
         return c;
      }
      // Для всех остальных — кодируем
      return `&#${code};`;
   }).join('');
}
let bt5 = b(); bt5.innerHTML = 'RGB<>HEX'; bt5.onclick = 
()=>{ dv.remove(); runRgbHex() }
let clear = b(); clear.innerHTML='=CLEAR='; clear.onclick=
()=>{textarea.value = ''; textarea.focus()}
let btcls = b(); btcls.id = 'btcls'; btcls.innerHTML='CLOSE'; btcls.onclick=()=>dv.remove();
//bt1.style.width=bt2.style.width=bt3.style.width=bt4.style.width=bt5.style.width=clear.style.width='17%';
//btcls.style.width='48%';
dv.append(st, textarea, br(), bt1, bt2, clear, btcls, br(), bt3, bt4, bt5);
document.body.appendChild(dv);
textarea.focus(); 
    
function DecodeURI(str) { 
   try {
     return decodeURIComponent(str);
   } catch (e) {}
   return str.replace(/(?:%[\dA-F]{2})+/g, function(s) {
     var rest = "";
     do {
         try {
              return decodeURIComponent(s) + rest;
         } catch (e) {}
         // Strip last %NN and try decode again
          rest = s.slice(-3) + rest;
          s = s.slice(0, -3);
         }
            while (s.length >= 3);
            return s + rest;
        });
    }
function runRgbHex() {
let s = `
  <div id="rgbconv" class="mydiv_class mydrg">
    <style>
       #rgbconv {
           position:fixed; top:0; left:350px; background:white; 
           z-index:99999; border: solid 2px; padding-right: 30px;
       }
       #rgbconv input[type="button"] {all: revert; position: relative}
       #rgbconv input[type="text"] {backgrond:#fff; color:#000}
       #rgbconv #in0 {left: 100px}
       #in1 {position: relative; width: 8rem; text-align: center}
       #rgbconv #in2 {left: 100px}
       #in4 {width: 8rem}
       #rgbconv #in5 {margin-top:3px;left: 100px}
       #colorSample {position: relative; top: 2px; display:inline-block; border: 1px solid; width: 40px}
       #shablon {position: relative; left: 0px; bottom: 0px; width: 40px; height: 25px; border: 1px solid}              
    </style>
   <p><br></p>
<form name="rgb"> 
   <input id="in0" value="hex to rgb" type="button">
  <div style="flex; margin: 3px 0 1px 0">
    <div id="colorSample">
       &nbsp;
   </div>
   <input id="in1" type="text">
   <input id="in4" type="text" name="hex">
 </div>
 <input id="in5" value="rgb to hex" type="button">
 <input id="in2" value=" Clear " type="button">
</form>
<input id="shablon" type="text">
<p><br></p>
</div> `
document.body.insertAdjacentHTML('beforeend', s);
Drag();
let shablon = document.querySelector('#shablon');
function hexToRgb() {
   hex = document.querySelector('#in1').value.replace('#', '').replace('0x', '');
   var bigint = parseInt(hex, 16);
   var r = (bigint >> 16) & 255;
   var g = (bigint >> 8) & 255;
   var b = bigint & 255;
   document.querySelector('[name="hex"]').value = r + ", " + g + ", " + b;
   let backCol = "rgb(" +r + ",  " + g + ",  " + b+ ")";  
   shablon.style.backgroundColor = document.querySelector('#colorSample').style.backgroundColor=backCol  
}
document.querySelector('#in0').onclick = hexToRgb;
document.querySelector('#in2').onclick =()=> {
    document.getElementById('in1').value=''; 
    document.getElementsByName('hex')[0].value=''; 
    shablon.style.background = document.getElementById('colorSample').style.background=''
}
document.querySelector('#in5').onclick = function() {
    let val=document.getElementById('in1').value;
    let R=val.split(',')[0].replace(/\D/g, ''); 
    let G=val.split(',')[1];
    let B=val.split(',')[2].replace(/\D/g, '');
    function rgbToHex(R,G,B) {return toHex(R)+toHex(G)+toHex(B)}
    function toHex(n) {
       n = parseInt(n,10);
       if (isNaN(n)) return '00';
       n = Math.max(0,Math.min(n,255));
       return '0123456789ABCDEF'.charAt((n-n%16)/16) + '0123456789ABCDEF'.charAt(n%16)
    }
    document.getElementsByName('hex')[0].value='#  ' +rgbToHex(R,G,B);  shablon.style.background = 
    document.getElementById('colorSample').style.background='#' +rgbToHex(R,G,B)
} }

})()
