(()=> {
var a = document.activeElement;
var s = String(getSelection()) || a.value?.substring(a.selectionStart, a.selectionEnd);
if (!s) s = a.contentWindow?.getSelection().toString();
if (s) translate(s);
else translate(prompt());
function translate(x) {
fetch('https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=ru&q=' + encodeURIComponent(x))
.then( async (response) => {
    var ip = await response.json(), 
          d = document.querySelector('#google-translator'); d.className = 'mydiv_class getTitle';
    d.style.cssText='position: fixed; top: 0px; left: 0px; background: snow; padding: 10px; font-family: verdana; z-index: 2147483647; font-size: 20px !important; color: black; min-width: 500px; max-width: 1000px; overflow: auto; border: 4px solid maroon; display: inline-block;text-align:center; white-space:pre-wrap';
    var t = document.createTextNode(`[ ${ip[0][1].toUpperCase()} ]\n${ip[0][0]}`);
    document.addEventListener('click', e=> {
      if (!e.target.closest('#google-translator')) 
         d.remove()
    }, {once: true})
    d.append(t); 
})
}
})()
