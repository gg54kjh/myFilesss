function getOrCreateOutputBlock() {
    let block = document.querySelector("#wh-translation-box");
    if (!block) {
        block = document.createElement("div");
        block.id = "wh-translation-box";
        Object.assign(block.style, {
            position: "fixed",
            bottom: "20px",
            right: "20px",
            zIndex: "999999",
            maxWidth: "350px",
            padding: "12px 16px",
            backgroundColor: "#ffffff",
            color: "#222222",
            border: "1px solid #cccccc",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            fontFamily: "sans-serif",
            fontSize: "14px",
            lineHeight: "1.4",
            display: "none"
        });
        document.body.appendChild(block);
    }
    return block;
}

async function getSelectedOrClipboardText() {
    const el = document.activeElement;
    if (el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && /^(text|search|url|tel|password)$/i.test(el.type)))) {
        const start = el.selectionStart;
        const end = el.selectionEnd;
        if (typeof start === "number" && typeof end === "number" && start !== end) {
            return el.value.substring(start, end).trim();
        }
    }

    const pageSelection = window.getSelection()?.toString().trim();
    if (pageSelection) {
        return pageSelection;
    }

    try {
        const clipText = await navigator.clipboard.readText();
        return clipText.trim();
    } catch (err) {
        return "";
    }
}

function translateWord(rawWord, targetElement) {
    const s = rawWord.trim();
    if (!s || !targetElement) return;

    targetElement.style.display = "block";

    const isEnToRu = /[a-zA-Z]/.test(s);
    const isRuToEn = /[а-яА-ЯёЁ]/.test(s);

    if (!isEnToRu && !isRuToEn) {
        targetElement.textContent = "Не удалось определить язык.";
        return;
    }

    targetElement.textContent = "Загрузка...";

    GM.xmlHttpRequest({
        method: "GET",
        url: "https://wooordhunt.ru/word/" + encodeURIComponent(s.toLowerCase()),
        onload: function(response) {
            if (/<title>Ooops<\/title>/i.test(response.responseText)) {
                targetElement.textContent = `Слово «${s}» не найдено.`;
                return;
            }

            const doc = new DOMParser().parseFromString(response.responseText, "text/html");
            const h1 = doc.querySelector("#wd_title h1") || doc.querySelector("h1");
            let wordTitle = s;
            if (h1) {
                const clone = h1.cloneNode(true);
                clone.querySelectorAll("sup").forEach(el => el.remove());
                wordTitle = clone.textContent.trim();
            }

            if (isEnToRu) {
                const us = doc.querySelector("#us_tr_sound")?.textContent.replace(/\s+/g, " ").trim() || "";
                const uk = doc.querySelector("#uk_tr_sound")?.textContent.replace(/\s+/g, " ").trim() || "";
                const translation = doc.querySelector(".t_inline_en")?.textContent.trim() || "";
                const transcriptions = [us, uk].filter(Boolean).join("   ");

                targetElement.innerHTML = `
                    <div><strong>${wordTitle}</strong></div>
                    ${transcriptions ? `<div style="color:#555;font-size:13px;">${transcriptions}</div>` : ""}
                    <div style="margin-top:4px;"><em>${translation}</em></div>
                `;
            } else if (isRuToEn) {
                let translation = doc.querySelector(".t_inline")?.textContent.trim() || "";
                if (!translation) {
                    const items = Array.from(doc.querySelectorAll("#wd_content .word_ex a, #wd_content .tr"))
                        .map(el => el.textContent.trim())
                        .filter(Boolean);
                    translation = [...new Set(items)].slice(0, 5).join(", ");
                }

                targetElement.innerHTML = `
                    <div><strong>${wordTitle}</strong></div>
                    <div style="margin-top:4px;"><em>${translation || "Перевод не найден"}</em></div>
                `;
            }
        },
        onerror: function() {
            targetElement.textContent = "Ошибка сети при обращении к WooordHunt.";
        }
    });
}

// Главная функция, которую вызывает загрузчик
async function runTranslator() {
    const outputBlock = getOrCreateOutputBlock();
    const text = await getSelectedOrClipboardText();

    if (text) {
        translateWord(text, outputBlock);
    } else {
        outputBlock.style.display = "block";
        outputBlock.textContent = "Нет выделенного текста и буфер обмена пуст.";
    }
}
