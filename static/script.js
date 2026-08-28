// ==========================================================
// HEALTH ASSISTANT - SCRIPT
// ==========================================================


// ==========================================================
// ตัวแปรหลัก
// ==========================================================

const chat = document.getElementById("chat");
const userInput = document.getElementById("userInput");


// ==========================================================
// เพิ่มข้อความลงในแชต
// ==========================================================

function addMessage(text, type = "bot") {

    const message = document.createElement("div");

    message.className = "message " + type;

    if (type === "user") {

        message.innerHTML = `
            <strong>👤 คุณ</strong>
            <br><br>
            ${escapeHTML(text)}
        `;

    } else {

        message.innerHTML = `
            <strong>🩺 Health Assistant</strong>
            <br><br>
            ${formatText(text)}
        `;

    }

    chat.appendChild(message);

    chat.scrollTop = chat.scrollHeight;
}


// ==========================================================
// ป้องกัน HTML แปลก ๆ
// ==========================================================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// ==========================================================
// จัดรูปแบบข้อความตอบ
// ==========================================================

function formatText(text) {

    let result = escapeHTML(text);

    result = result.replace(/\n/g, "<br>");

    return result;
}


// ==========================================================
// ส่งคำถาม
// ==========================================================

async function sendQuestion() {

    const question = userInput.value.trim();


    // ถ้าไม่ได้พิมพ์อะไร

    if (!question) {

        userInput.focus();

        return;
    }


    // แสดงคำถามของผู้ใช้

    addMessage(question, "user");


    // ล้างช่องพิมพ์

    userInput.value = "";


    // ปิดช่องระหว่างกำลังตอบ

    userInput.disabled = true;


    // แสดงสถานะกำลังตรวจสอบ

    const loading = document.createElement("div");

    loading.className = "message bot";

    loading.id = "loading-message";

    loading.innerHTML = `
        <strong>🩺 Health Assistant</strong>
        <br><br>
        กำลังตรวจสอบข้อมูล...
    `;

    chat.appendChild(loading);

    chat.scrollTop = chat.scrollHeight;


    try {

        const response = await fetch("/ask", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })

        });


        // ถ้า Server ตอบผิดปกติ

        if (!response.ok) {

            throw new Error(
                "Server Error " + response.status
            );

        }


        const data = await response.json();


        // ลบข้อความกำลังโหลด

        removeLoading();


        if (data.success) {

            let answer = data.answer || "";

            let title = data.title || "";

            let level = data.level || "";


            let levelText = "";


            if (level === "ฉุกเฉิน") {

                levelText = `
                    <div class="health-level emergency-level">
                        🚨 ระดับความเร่งด่วน: ฉุกเฉิน
                    </div>
                `;

            } else if (level === "ควรเฝ้าระวัง") {

                levelText = `
                    <div class="health-level warning-level">
                        ⚠️ ระดับความเร่งด่วน: ควรเฝ้าระวัง
                    </div>
                `;

            } else if (level === "ควรพบแพทย์หากรุนแรง") {

                levelText = `
                    <div class="health-level warning-level">
                        ⚠️ ควรติดตามอาการ
                    </div>
                `;

            } else if (level === "ควรพบทันตแพทย์") {

                levelText = `
                    <div class="health-level info-level">
                        🦷 แนะนำให้พบทันตแพทย์
                    </div>
                `;

            }


            const message = document.createElement("div");

            message.className = "message bot";

            message.innerHTML = `
                <strong>🩺 Health Assistant</strong>

                <br><br>

                <strong>${escapeHTML(title)}</strong>

                ${levelText}

                <br>

                ${formatText(answer)}
            `;


            chat.appendChild(message);

            chat.scrollTop = chat.scrollHeight;


        } else {

            showError(
                data.message ||
                "ระบบไม่สามารถประมวลผลคำถามได้"
            );

        }


    } catch (error) {

        console.error(error);

        removeLoading();

        showError(
            "ไม่สามารถเชื่อมต่อกับระบบได้\n\n" +
            "กรุณาตรวจสอบว่า Python Server กำลังทำงานอยู่\n" +
            "และเปิดเว็บไซต์ผ่าน http://127.0.0.1:5000"
        );

    }


    // เปิดช่องพิมพ์กลับมา

    userInput.disabled = false;

    userInput.focus();

}


// ==========================================================
// ลบข้อความกำลังโหลด
// ==========================================================

function removeLoading() {

    const loading =
        document.getElementById("loading-message");

    if (loading) {

        loading.remove();

    }

}


// ==========================================================
// แสดง Error
// ==========================================================

function showError(text) {

    const message = document.createElement("div");

    message.className = "message bot";

    message.innerHTML = `
        <strong>⚠️ ระบบ</strong>

        <br><br>

        ${formatText(text)}
    `;

    chat.appendChild(message);

    chat.scrollTop = chat.scrollHeight;
}


// ==========================================================
// เลือกอาการจากปุ่ม
// ==========================================================

function selectSymptom(symptom) {

    userInput.value = symptom;

    sendQuestion();

}


// ==========================================================
// ล้างแชต
// ==========================================================

function clearChat() {

    const confirmClear =
        confirm("ต้องการล้างประวัติการสนทนาหรือไม่?");


    if (!confirmClear) {

        return;

    }


    chat.innerHTML = `

        <div class="message bot">

            <strong>🩺 Health Assistant</strong>

            <br><br>

            สวัสดีครับ

            <br>

            ผมคือระบบถามตอบปัญหาสุขภาพเบื้องต้น

            <br><br>

            คุณสามารถพิมพ์อาการของคุณ
            หรือเลือกอาการด้านบนได้เลยครับ

        </div>

    `;


    userInput.value = "";

    userInput.focus();

}


// ==========================================================
// ระบบฉุกเฉิน
// ==========================================================

function showEmergency() {

    addMessage(
        `🚨 ระบบฉุกเฉิน

หากมีอาการดังต่อไปนี้:

• หายใจไม่ออก
• หายใจลำบาก
• หมดสติ
• ชัก
• เจ็บหน้าอกรุนแรง
• เลือดออกมาก
• แขนขาอ่อนแรง
• พูดไม่ชัด
• หน้าหรือคอบวม
• ริมฝีปากเขียว

📞 กรุณาโทร 1669

หรือไปห้องฉุกเฉินของโรงพยาบาลใกล้ที่สุดทันที

⚠️ หากเป็นเหตุฉุกเฉินจริง ไม่ควรรอคำตอบจากระบบนี้

ระบบนี้ไม่สามารถใช้แทนการตรวจหรือการรักษาจากแพทย์ได้`,
        "bot"
    );

}


// ==========================================================
// กด Enter เพื่อส่งคำถาม
// ==========================================================

if (userInput) {

    userInput.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {

                event.preventDefault();

                sendQuestion();

            }

        }
    );

}


// ==========================================================
// ตรวจสอบว่า JavaScript ทำงาน
// ==========================================================

console.log(
    "Health Assistant JavaScript loaded successfully."
);