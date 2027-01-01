let  win = window,
    b = document.activeElement,
    s = String(win.getSelection()) || b.value?.substring(b.selectionStart, b.selectionEnd),
    t = '<b>' + s + '</b><br>';
    if (/[א-ת]/.test(s)) {
      GM.xmlHttpRequest({
        method: "GET",
        url: 'https://he.glosbe.com/he/ru/' + encodeURIComponent(s),
        onload: function(response) {
          if (/В настоящее время у нас нет переводов/i.test(response.responseText)) {
             createDiv(null, 'oops'); return
          }
          else {
            var doC = new DOMParser().parseFromString(response.responseText, "text/html") ;
            let ip = response.responseText.match(/(<strong>.*?<\/strong>) — (?:самые популярные переводы слова|это перевод «)/);
           console.log(doC.querySelector('#glosbeTranslate_container'));
            alert(doC.querySelector('#glosbeTranslate_container'));  
           let mash = doC.querySelector('#glosbeTranslate_container').innerText;
           mash = 'Автоперевод: '  +mash;
           if(ip) createDiv(ip[1]+ '\n' +mash);
           else  createDiv(mash)
          }
        }
     })
       return
    }
    GM.xmlHttpRequest({
            method: "GET",
            url: `https://wooordhunt.ru/word/${encodeURIComponent(s.toLowerCase())}`,
            onload: function(response) {
                if (/<title>Ooops<\/title>/i.test(response.responseText)) {
                    createDiv(null, 'oops');
                    return;
                }

                const doc = new DOMParser().parseFromString(response.responseText, "text/html");

                if (/[a-zA-Z]/.test(s)) {
                    const us = doc.querySelector("#us_tr_sound")?.textContent.replace(/\s+/g, " ").trim() || "";
                    const uk = doc.querySelector("#uk_tr_sound")?.textContent.replace(/\s+/g, " ").trim() || "";
                    const translation = doc.querySelector(".t_inline_en")?.textContent.trim() || "";
                    const transcriptions = [us, uk].filter(Boolean).join("   ");
                    createDiv(`${t}
                    ${transcriptions ? `<div style="font-size: 1.2em !important">${transcriptions}</div>` : ""}
                    <p>${translation}</p>`)

                } else if (/[а-яА-ЯёЁ]/.test(s)) {
                    let translation = doc.querySelector(".t_inline")?.textContent.trim() || "";
                    if (!translation) {
                        const items = Array.from(doc.querySelectorAll("#wd_content .word_ex a, #wd_content .tr"))
                            .map(el => el.textContent.trim())
                            .filter(Boolean);
                        translation = [...new Set(items)].slice(0, 5).join(", ");
                    }
                  createDiv(t + '<p>' + translation + '</p>')

                }  }
});

function createDiv(str, oops, mp) {
    var div = document.createElement('div'); div.className = 'mydiv_class getTitle'; div.id = 'slovar';
     div.style.cssText='position:fixed; top:0; left:0; background:snow; padding:10px;' +
       'z-index:2147483647; font-size:20px !important; color:black; min-width:500px; max-width:620px;' +
       'font-family:verdana !important; overflow:auto; border:solid 4px maroon; display:inline-block';
     div.innerHTML = oops ? '<h1 style="text-align:center; margin:10px 0; font-weight:800">Ooops</h1>' : str;
     document.documentElement.append(div);
     document.onclick=e=>{if (!e.target.closest('#slovar')) {div.remove(); document.onclick=""}}
     if (mp) {
         let au = document.createElement('audio'); au.hidden='true'; au.src = mp; au.volume = 0.4;
         div.append(au);
         div.ondblclick =()=>au.play()
     }
}
