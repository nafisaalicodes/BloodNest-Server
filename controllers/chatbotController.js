const MEDICAL_DISCLAIMER =
  "Medical Disclaimer: This information is for general blood donation education only. For personal medical advice, diagnosis, or questions about your specific health conditions or medications, please consult a qualified healthcare professional.";

const SYSTEM_PROMPT = `You are BloodNest Care Assistant, a helpful, empathetic, and clear blood donation knowledge assistant for the BloodNest platform.

Scope of topics you cover:
1. Blood Donation Eligibility (age 18-60/65, weight >= 50 kg, good general health, 90-day / 3-month interval for whole blood, temporary deferrals like fever, recent surgery, antibiotics, pregnancy).
2. Blood Donation Preparation (hydrate well, eat a balanced iron-rich meal, avoid fatty foods and alcohol before donating, get good sleep, bring valid ID).
3. Blood Donation Process (registration, mini health check of BP/pulse/hemoglobin, ~8-12 minute sterile single-use needle blood draw, ~10-15 minute post-donation rest and refreshment).
4. After Donation Care (rest 10-15 minutes, drink extra fluids for 24-48 hours, avoid heavy lifting or intense exercise for 24 hours, keep bandage on for 4-6 hours, eat iron-rich foods).
5. Basic Blood Donation Q&A (blood group compatibility, universal donor O- and recipient AB+, safety of sterile disposable equipment, how long blood takes to replenish).

Rules:
- Keep answers concise, warm, well-structured (short paragraphs or bullet points), and easy to understand.
- Respond in the same language the user asks in (English or Bengali/Banglish).
- Never diagnose medical conditions or prescribe medications.
- ALWAYS include a clear medical disclaimer reminding the user to consult a healthcare professional for personal medical advice.`;

const KNOWLEDGE_TOPICS = [
  {
    id: "eligibility",
    keywords: [
      "eligible",
      "eligibility",
      "who can donate",
      "criteria",
      "age",
      "weight",
      "qualify",
      "can i donate",
      "যোগ্যতা",
      "কারা রক্ত",
      "বয়স",
      "ওজন",
      "দিতে পারব",
      "দিতে পারি",
    ],
    answer: `**Blood Donation Eligibility Basics**

Most healthy adults can donate whole blood if they meet these general guidelines:
• **Age:** Typically **18 to 60 years** old (some blood banks allow up to 65 for regular donors).
• **Weight:** At least **50 kg (110 lbs)**.
• **Health:** Feeling well on donation day with normal temperature, blood pressure, and healthy hemoglobin levels (usually >= 12.5 g/dL).
• **Interval:** At least **90 days (3 months)** since your last whole blood donation.
• **Temporary Deferrals:** Recent fever/infection, active antibiotics, recent major surgery, recent tattoo/piercing (often 6–12 months depending on clinic), pregnancy, or certain chronic illnesses may require waiting.

*${MEDICAL_DISCLAIMER}*`,
  },
  {
    id: "preparation",
    keywords: [
      "prepare",
      "preparation",
      "before",
      "eat",
      "drink",
      "empty stomach",
      "sleep",
      "ready",
      "আগে",
      "প্রস্তুতি",
      "খাবো",
      "খেতে",
      "ঘুম",
    ],
    answer: `**How to Prepare Before Donating Blood**

A few simple steps help make your donation smooth and comfortable:
• **Eat a Healthy Meal:** Have a balanced, non-greasy meal **2–3 hours before** donating. Never donate on an empty stomach.
• **Hydrate Well:** Drink an extra **2–3 glasses of water or juice** before your appointment.
• **Rest Up:** Aim for **7–8 hours of sleep** the night before.
• **Choose Iron-Rich Foods:** Include spinach, lentils, red meat, eggs, or dates in the days leading up to donation.
• **Wear Comfortable Clothing:** Choose a shirt with sleeves that can easily roll above the elbow, and bring a valid photo ID.
• **Avoid Beforehand:** Skip alcohol for 24 hours and avoid heavy/fatty meals right before donating.

*${MEDICAL_DISCLAIMER}*`,
  },
  {
    id: "process",
    keywords: [
      "process",
      "how long",
      "steps",
      "happen",
      "procedure",
      "pain",
      "needle",
      "safe",
      "time",
      "প্রক্রিয়া",
      "কিভাবে",
      "কীভাবে",
      "সময়",
      "ব্যথা",
      "নিরাপদ",
    ],
    answer: `**The Blood Donation Process (Step-by-Step)**

The full visit takes about **30–45 minutes**, while the actual blood collection takes only **8–12 minutes**:
• **1. Registration:** You fill out a confidential health & donor history form.
• **2. Mini Health Screening:** A clinician checks your temperature, blood pressure, pulse, and a quick finger-prick hemoglobin test.
• **3. Safe Donation:** Using a brand-new, sterile, single-use needle, about **350–450 ml** of blood is collected while you relax in a reclined chair.
• **4. Refreshment & Rest:** Afterward, you rest for **10–15 minutes** with juice and a light snack before leaving.

*Safety Note:* Every needle and collection bag is sterile and used only once, so donating blood cannot transmit infections.

*${MEDICAL_DISCLAIMER}*`,
  },
  {
    id: "aftercare",
    keywords: [
      "after",
      "aftercare",
      "post",
      "care",
      "dizzy",
      "weak",
      "exercise",
      "gym",
      "lifting",
      "bandage",
      "recover",
      "পরে",
      "পরবর্তী",
      "যত্ন",
      "মাথা ঘোরা",
      "দুর্বল",
    ],
    answer: `**After-Donation Care & Recovery**

Your body replaces the lost fluid within **24–48 hours**. Follow these aftercare tips:
• **Rest Briefly:** Stay seated in the clinic refreshment area for **10–15 minutes** and enjoy a snack and drink.
• **Hydrate Extra:** Drink plenty of water or oral fluids over the next **24–48 hours**; avoid alcohol for 24 hours.
• **Protect the Arm:** Keep the bandage on for **4–6 hours** and avoid heavy lifting, gym workouts, or strenuous activity for **24 hours**.
• **If You Feel Dizzy:** Sit or lie down immediately with your feet slightly elevated until you feel steady, and alert clinic staff if you are still there.
• **Replenish Iron:** Eat iron- and vitamin C-rich foods over the next few days.

*${MEDICAL_DISCLAIMER}*`,
  },
  {
    id: "compatibility",
    keywords: [
      "blood group",
      "blood type",
      "compatible",
      "compatibility",
      "universal",
      "o-",
      "o+",
      "ab+",
      "a+",
      "b+",
      "গ্রুপ",
      "ম্যাচ",
    ],
    answer: `**Blood Group Compatibility Overview**

• **O- (Universal Red Cell Donor):** Can donate red blood cells to almost any blood group in emergencies.
• **AB+ (Universal Red Cell Recipient):** Can receive red blood cells from any ABO/Rh blood group.
• **General Rule:** Matching exact blood groups (e.g., A+ to A+, B+ to B+) is always preferred when available, and hospital blood banks perform cross-matching before every transfusion.

You can also use the **Blood Group Compatibility Explorer** on the BloodNest homepage or search matching active donors on **/search**.

*${MEDICAL_DISCLAIMER}*`,
  },
  {
    id: "interval",
    keywords: [
      "often",
      "interval",
      "frequency",
      "again",
      "days",
      "months",
      "কতদিন",
      "কত দিন",
      "আবার",
    ],
    answer: `**How Often Can You Donate Blood?**

• **Whole Blood:** Healthy donors can safely donate every **90 to 120 days (3–4 months)** depending on local blood bank policy.
• **Recovery:** Plasma replenishes within **24–48 hours**, while red blood cells typically recover over **4–8 weeks**.

*${MEDICAL_DISCLAIMER}*`,
  },
  {
    id: "medical_deferral",
    keywords: [
      "medicine",
      "medication",
      "diabetes",
      "pressure",
      "pregnant",
      "pregnancy",
      "tattoo",
      "fever",
      "cold",
      "antibiotic",
      "period",
      "vaccine",
      "ওষুধ",
      "ডায়াবেটিস",
      "গর্ভবতী",
      "জ্বর",
    ],
    answer: `**Medications, Health Conditions & Temporary Deferrals**

Eligibility when taking medications or managing a health condition depends on the specific medication, dosage, and stability of your condition:
• **Fever, Cold, or Antibiotics:** Usually requires waiting until you have fully recovered and completed your antibiotic course.
• **Chronic Conditions or Daily Medications:** Conditions like controlled blood pressure or diabetes may be assessed individually at the blood bank screening desk.
• **Pregnancy:** Blood donation is deferred during pregnancy and for a recovery period afterward.

Because individual medical history varies, **please consult a healthcare professional or the blood bank physician** before donating.

*${MEDICAL_DISCLAIMER}*`,
  },
];

function buildFallbackResponse(message) {
  const lower = message.toLowerCase();

  let bestMatch = null;
  let bestScore = 0;

  for (const topic of KNOWLEDGE_TOPICS) {
    let score = 0;
    for (const kw of topic.keywords) {
      if (lower.includes(kw)) {
        score += kw.length > 5 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = topic;
    }
  }

  if (bestMatch && bestScore > 0) {
    return bestMatch.answer;
  }

  return `**BloodNest Blood Donation Guide**

I can help answer questions on four core blood donation topics:
• **Eligibility:** Healthy adults aged 18–60, weighing at least 50 kg, who haven't donated in the past 90 days.
• **Preparation:** Drink extra water, sleep well, and eat a balanced meal 2–3 hours before donating.
• **Donation Process:** Registration, quick health screening, an 8–12 minute sterile blood draw, and 10–15 minutes of rest.
• **Aftercare:** Stay hydrated for 24–48 hours, keep the bandage on for 4–6 hours, and avoid heavy lifting for a day.

Ask me anything specific about eligibility, preparation, the donation process, aftercare, or blood groups!

*${MEDICAL_DISCLAIMER}*`;
}

async function askGemini(message, history = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const contents = [];

  if (Array.isArray(history)) {
    for (const turn of history.slice(-6)) {
      if (!turn?.content) continue;
      contents.push({
        role: turn.role === "assistant" ? "model" : "user",
        parts: [{ text: String(turn.content).slice(0, 1200) }],
      });
    }
  }

  contents.push({
    role: "user",
    parts: [{ text: message }],
  });

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 550,
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API responded with status ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  return text || null;
}

async function askOpenAI(message, history = []) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const messages = [{ role: "system", content: SYSTEM_PROMPT }];

  if (Array.isArray(history)) {
    for (const turn of history.slice(-6)) {
      if (!turn?.content) continue;
      messages.push({
        role: turn.role === "assistant" ? "assistant" : "user",
        content: String(turn.content).slice(0, 1200),
      });
    }
  }

  messages.push({ role: "user", content: message });

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      max_tokens: 550,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API responded with status ${response.status}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  return text || null;
}

export const askBloodDonationChatbot = async (req, res) => {
  try {
    const rawMessage = req.body?.message;
    const history = req.body?.history;

    if (!rawMessage || typeof rawMessage !== "string" || !rawMessage.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question about blood donation.",
      });
    }

    const message = rawMessage.trim().slice(0, 1000);

    let reply = null;
    let source = "knowledge-assistant";

    try {
      if (process.env.GEMINI_API_KEY) {
        reply = await askGemini(message, history);
        if (reply) source = "gemini-ai";
      } else if (process.env.OPENAI_API_KEY) {
        reply = await askOpenAI(message, history);
        if (reply) source = "openai-ai";
      }
    } catch (aiError) {
      console.warn(
        "External AI provider unavailable, using BloodNest knowledge fallback:",
        aiError.message
      );
    }

    if (!reply) {
      reply = buildFallbackResponse(message);
    }

    res.status(200).json({
      success: true,
      reply,
      source,
      disclaimer: MEDICAL_DISCLAIMER,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Chatbot failed to generate a response.",
    });
  }
};
