/* =======================
Inject Button into the Page
======================= */

function injectButton() {

  //return if the button already exists to avoid duplicates
  if (document.getElementById('taqeem-btn')) return;

  //find the element that contains the text "عدد التعليقات" or "Reviews" to determine where to inject our button
  const allElements = document.querySelectorAll('.fontBodySmall');
  const targetElement = Array.from(allElements).find(el => 
    el.innerText.includes('عدد التعليقات') || el.innerText.includes('Reviews')
  );
  // If we can't find the target element, we won't inject the button to avoid breaking the page layout
  if (!targetElement) return;

  // Create the button element
  const btn = document.createElement('button');
  btn.id = 'taqeem-btn';
  btn.innerHTML = '🧈 زبدة التقييمات';
  btn.className = 'taqeem-btn';

  // Add hover effect
  btn.onmouseover = () => btn.style.transform = 'scale(1.02)';
  btn.onmouseout = () => btn.style.transform = 'scale(1)';

  // Attach click event to the button
  btn.onclick = summarizeReviews;

  // Inject the button before the target element
  targetElement.parentNode.insertBefore(btn, targetElement);
}

/* =======================
  Extract Reviews 
======================= */
function extractReviews() {
  // Select all review cards on the page
  const reviewCards = document.querySelectorAll('[data-review-id]');
  let reviewsArray = [];

  // Loop through each review card and try to extract the main review text
  reviewCards.forEach(card => {
    let textElement = card.querySelector('.MyV69c') || card.querySelector('span[jsname="gY9ykb"]');

    if (textElement && textElement.innerText.trim().length > 20) {
      reviewsArray.push(textElement.innerText.trim());
      return;
    }
    //choose the longest reasonable text from spans
    const spans = Array.from(card.querySelectorAll('span'))
      .map(s => s.innerText.trim())
      .filter(t => t.length > 20 && !t.includes("نجمة") && !t.includes("قبل") && !t.includes("Google"));

      // If we found any reasonable spans, take the longest one as the review text
    if (spans.length) {
      spans.sort((a, b) => b.length - a.length);
      reviewsArray.push(spans[0]);
    }
  });

  return [...new Set(reviewsArray)];
}

/* =======================
    Send Reviews to Local Server
======================= */

async function sendToServer(reviewsText) {
  const response = await fetch("http://localhost:3000/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
       text:` أنت خبير تحليل مراجعات أماكن عامة (مطاعم، فنادق، مقاهي، محلات وغيرها).

حلل المراجعات التالية وأرجع النتيجة بصيغة JSON فقط بدون أي شرح إضافي وبدون أي نص خارج JSON.

الشكل المطلوب:

{
  "summary": "خلاصة عامة قصيرة جدا، تساعد فيها المستخدم على اتخاذ القرار ",
  "strengths": ["نقطة", "نقطة", "نقطة"],
  "weaknesses": ["نقطة", "نقطة"],
  "food": ["أفضل الاطباق الموصى بها إن وجدت، أو ملاحظة"] ,
  "pricing": "جملة قصيرة عن السعر والقيمة"
}

قواعد مهمة:
- اكتب باللهجة السعودية البيضاء البسيطة 
- إذا المكان ليس مطعمًا اجعل "food" مصفوفة فارغة [].
- لا تكتب أي مقدمة أو خاتمة.
- لا تستخدم Markdown.
- أرجع JSON صالح للقراءة البرمجية فقط.


المراجعات:
${reviewsText}`
      })
  });

  if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
  return await response.json();
}
/* =======================
    summarizeReviews Main Function
======================= */
async function summarizeReviews() {
  const btn = document.getElementById('taqeem-btn');
  if (!btn || btn.disabled) return; // prevent multiple clicks

  // Extract reviews from the page
  const reviewsArray = extractReviews();

  // If no reviews found, show an alert and exit
  if (reviewsArray.length === 0) {
    alert(".لم يتم العثور على تقييمات كافية، تأكد من فتح قسم المراجعات");
    return;
  }

  btn.disabled = true; //prevent multiple clicks
  btn.innerText = 'جاري التلخيص...';
  showModal(`
    <div class="taqeem-loading">
      <div class="taqeem-spinner"></div>
      <p class="taqeem-loading-text">جاري تحليل المراجعات...</p>
      <p>تم العثور على ${reviewsArray.length} تقييم</p>
    </div>
  `);

  try {
    const data = await sendToServer(reviewsArray.join("\n\n"));
    
    try {
      let rawText = data.summary.trim();

      console.log("Raw AI Response:", rawText); // Log the raw response for debugging
// Remove code block markers if present
    const cleanJson = rawText
        .replace(/^```json\s*/i, '') // removee starting
        .replace(/\s*```$/, ''); //remove ending

      parsed = JSON.parse(cleanJson);
    } catch (e) {
      console.error("خطأ في تحليل البيانات:", e);
      showModal("لم يتمكن الذكاء الاصطناعي من توليد ملخص صالح. حاول مرة أخرى.");
      return;
    }

    showFormattedSummary(parsed);
  } catch (e) {
    showModal(`حدث خطأ أثناء التلخيص:<br>${e.message}`);
  } finally {
    btn.disabled = false;
    btn.innerText = 'زبدة التقييمات 🧈';
  }
}

/* =======================
   Format and Show Summary
======================= */
function showFormattedSummary(result) {

  const html = `
    <div class="taqeem-summary">
      <h3>الخلاصة</h3>
      <p>${result.summary}</p>

      <h3>نقاط القوة</h3>
      <ol>
        ${result.strengths.map((s, i) => `<li>✔ ${s}</li>`).join("")}
      </ol>

      <h3>نقاط الضعف</h3>
      <ol>
        ${result.weaknesses.map((w, i) => `<li>⚠ ${w}</li>`).join("")}
      </ol>

      ${result.food.length ? `
        <h3>الطعام</h3>
        <ol>
          ${result.food.map((f, i) => `<li>- ${f}</li>`).join("")}
        </ol>
      ` : ""}

      <h3>السعر والقيمة</h3>
      <p>${result.pricing}</p>
    </div>
  `;

  showModal(html);
}


/* =======================
   Show Results in a Modal
======================= */
function showModal(text) {
  let modal = document.getElementById('taqeem-modal');

  // Create modal if it doesn't exist
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'taqeem-modal';
    document.body.appendChild(modal);
  }

  // Update modal content
  modal.innerHTML = `
    <div class="taqeem-modal-header">
      <b>زبدة التقييمات 🧈</b>
      <button onclick="document.getElementById('taqeem-modal').remove()">×</button>
    </div>
    <div class="taqeem-modal-body">${text}</div>
  `;

  // Scroll to top when new content is displayed
  modal.scrollTop = 0;
}

/* =======================
   Mutation Observer
   Automatically inject the button when page content changes
======================= */
const observer = new MutationObserver(() => {
  injectButton();
});


observer.observe(document.body, { childList: true, subtree: true });

// Try to inject the button immediately in case the page is already loaded
setInterval(injectButton, 1000);