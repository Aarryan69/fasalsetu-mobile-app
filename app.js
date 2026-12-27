/**
 * FasalSetu AI — Mobile Client Logic
 * Features:
 * - Self-contained In-Browser Edge ONNX MobileNetV3 (100% offline, zero fake fallback)
 * - Out-of-distribution / uniform-image guard + 85% confidence threshold
 * - Mandatory Food Safety Shield gating enforced through registration, queue & pooling
 * - Consistent TOM-104 (40 kg) matching pitch deck Slide 6 & web prototype
 * - Slide 9 aligned pooling economics (+₹200 modeled savings on 3-lot pooled scenario)
 * - Honest "Synthetic Scenario / Demo" impact dashboard computed dynamically
 * - English / Hindi Bilingual i18n
 */

const STORAGE_KEY = 'fasalsetu_mobile_batches_v2';

// Slide 9 unit economics constants (synthetic scenario baseline)
const SOLO_TRANSPORT_PER_LOT = 297.50; // Separate pickup cost per lot
const SHARED_TRUCK_FLAT_COST = 292.50; // Pooled trip flat cost (₹97.50/lot at 3 lots => ₹200 saved/lot)

// --- 1. I18N BILINGUAL TRANSLATIONS ---
let currentLang = 'en';
const translations = {
  en: {
    tagline: "Mandi Decision System · DTU",
    scannerTitle: "Produce Quality Scanner (Tomatoes)",
    cameraHint: "Ready to inspect crate",
    upload: "Upload",
    liveCam: "Live Cam",
    freshScore: "Freshness & Firmness",
    defectScore: "Visible Defects / Rot",
    farmerName: "Farmer Name / ID",
    lotWeight: "Lot Weight (kg)",
    harvestAge: "Harvest Age (Hours)",
    variety: "Variety",
    btnRegister: "Confirm & Queue Produce",
    btnDivert: "Divert Locked Lot to Bio-Recovery",
    urgencyTitle: "Perishability Priority Queue",
    urgencySub: "Batches dynamically sorted by spoilage rate and safety lockout status.",
    chipAll: "All",
    chipP0: "⚡ P0 Urgent (<12h)",
    chipP1: "🟡 P1 Monitor",
    chipP2: "🟢 P2 Stable",
    poolingTitle: "Smart Aggregation & Pooling",
    poolingSub: "Bundle eligible food-grade lots into one shared pickup to reduce transport cost. Locked/subgrade lots are excluded.",
    truckDest: "Destination: Azadpur Mandi / Puree Plant",
    pooledFarmers: "Lots Pooled",
    sharedSavings: "Transport Saved",
    co2: "CO2 Avoided",
    selectLots: "Select Eligible Lots for Shared Dispatch:",
    dispatchBtn: "Confirm Shared Dispatch",
    auditTitle: "SEVA FIRST Modeled Impact (Demo)",
    auditSub: "Synthetic scenario outputs — illustrative demo computed from queued lots, not measured field income or results.",
    totalRecovered: "Food-Eligible Queued",
    netAdded: "Modeled Pooling Savings",
    biogasUnits: "Bio-Recovery Diverted",
    foodSafetyStat: "Safety Lockouts",
    auditFooter: "Note: Field validation with mandi operators is planned in Phase 4 (Days 56–75). Baseline reference from pitch deck Slide 9: separate pickup ₹82.50 net vs coordinated ₹282.50 net (+₹200 modeled improvement on 3-lot pooled demo).",
    tabScan: "AI Scan",
    tabUrgency: "Urgency",
    tabPooling: "Pooling",
    tabImpact: "Impact"
  },
  hi: {
    tagline: "मंडी निर्णय प्रणाली · डीटीयू",
    scannerTitle: "टमाटर गुणवत्ता स्कैनर (एआई)",
    cameraHint: "क्रेट निरीक्षण के लिए तैयार",
    upload: "अपलोड",
    liveCam: "कैमरा",
    freshScore: "ताजगी व दृढ़ता",
    defectScore: "सतह के दोष / सड़न",
    farmerName: "किसान का नाम / आईडी",
    lotWeight: "लॉट का वजन (किग्रा)",
    harvestAge: "तुड़ाई के बाद समय (घंटे)",
    variety: "किस्म",
    btnRegister: "सत्यापित करें और कतार में जोड़ें",
    btnDivert: "लॉक लॉट को बायो-रिकवरी में भेजें",
    urgencyTitle: "खराबी की गंभीरता प्राथमिकता कतार",
    urgencySub: "खराब होने की गति और सुरक्षा शील्ड लॉकआउट के आधार पर प्राथमिकता।",
    chipAll: "सभी",
    chipP0: "⚡ P0 तत्काल (<12 घंटे)",
    chipP1: "🟡 P1 निगरानी",
    chipP2: "🟢 P2 स्थिर",
    poolingTitle: "स्मार्ट लॉट एकत्रीकरण (पूलिंग)",
    poolingSub: "केवल सुरक्षित खाद्य-योग्य लॉट साझा वाहन में जोड़ें। लॉक/सब-ग्रेड लॉट खाद्य ट्रक से बाहर रखे जाते हैं।",
    truckDest: "गंतव्य: आज़ादपुर मंडी / प्यूरी प्रसंस्करण",
    pooledFarmers: "शामिल लॉट",
    sharedSavings: "परिवहन बचत",
    co2: "कम हुआ कार्बन",
    selectLots: "साझा परिवहन हेतु योग्य लॉट चुनें:",
    dispatchBtn: "साझा वाहन रवाना करें",
    auditTitle: "सेवा फर्स्ट मॉडल प्रभाव (डेमो)",
    auditSub: "कृत्रिम परिदृश्य आउटपुट — यह कतारबद्ध लॉट से गणना किया गया डेमो है, वास्तविक मापी गई आय या परिणाम नहीं।",
    totalRecovered: "खाद्य-योग्य कतार",
    netAdded: "मॉडल पूलिंग बचत",
    biogasUnits: "बायो-रिकवरी डायवर्जन",
    foodSafetyStat: "सुरक्षा लॉकआउट",
    auditFooter: "नोट: मंडी ऑपरेटरों के साथ वास्तविक क्षेत्र परीक्षण चरण 4 (दिन 56–75) में योजनाबद्ध है। स्लाइड 9 संदर्भ: अलग पिकअप ₹82.50 बनाम समन्वित ₹282.50 (+₹200 मॉडल सुधार, 3-लॉट डेमो)।",
    tabScan: "स्कैन",
    tabUrgency: "प्राथमिकता",
    tabPooling: "पूलिंग",
    tabImpact: "प्रभाव"
  }
};

function toggleLanguage() {
  currentLang = currentLang === 'en' ? 'hi' : 'en';
  document.getElementById('lang-toggle-btn').innerText = currentLang === 'en' ? 'हिंदी' : 'English';
  applyLanguage();
  updateRegisterButton();
  renderPooling();
  renderImpact();
}

function applyLanguage() {
  const t = translations[currentLang];
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.innerText = val; };
  set('lbl-tagline', t.tagline);
  set('lbl-scanner-title', t.scannerTitle);
  set('lbl-camera-hint', t.cameraHint);
  set('lbl-upload', t.upload);
  set('lbl-live-cam', t.liveCam);
  set('lbl-fresh-score', t.freshScore);
  set('lbl-defect-score', t.defectScore);
  set('lbl-farmer-name', t.farmerName);
  set('lbl-lot-weight', t.lotWeight);
  set('lbl-harvest-age', t.harvestAge);
  set('lbl-variety', t.variety);

  set('lbl-urgency-title', t.urgencyTitle);
  set('lbl-urgency-sub', t.urgencySub);
  set('chip-all', t.chipAll);
  set('chip-p0', t.chipP0);
  set('chip-p1', t.chipP1);
  set('chip-p2', t.chipP2);

  set('lbl-pooling-title', t.poolingTitle);
  set('lbl-pooling-sub', t.poolingSub);
  set('lbl-truck-dest', t.truckDest);
  set('lbl-pooled-farmers', t.pooledFarmers);
  set('lbl-shared-savings', t.sharedSavings);
  set('lbl-co2', t.co2);
  set('lbl-select-lots', t.selectLots);
  set('lbl-dispatch-btn', t.dispatchBtn);

  set('lbl-audit-title', t.auditTitle);
  set('lbl-audit-sub', t.auditSub);
  set('lbl-total-recovered', t.totalRecovered);
  set('lbl-net-added', t.netAdded);
  set('lbl-biogas-units', t.biogasUnits);
  set('lbl-food-safety-stat', t.foodSafetyStat);
  set('lbl-audit-footer', t.auditFooter);

  set('tab-scan', t.tabScan);
  set('tab-urgency', t.tabUrgency);
  set('tab-pooling', t.tabPooling);
  set('tab-impact', t.tabImpact);
}

// --- 2. AUDIO & VOICE SYNTHESIS ---
function playTone(freq, type = 'sine', duration = 0.15) {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function speakText(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.0;
    utter.lang = currentLang === 'hi' ? 'hi-IN' : 'en-US';
    window.speechSynthesis.speak(utter);
  }
}

// --- 3. TAB NAVIGATION ---
function switchScreen(screenId, tabElem) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');

  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  if (tabElem) tabElem.classList.add('active');

  // Keep desktop presenter step buttons in sync
  document.querySelectorAll('.pp-step').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-screen') === screenId);
  });

  // Scroll phone screen body back to top on tab switch
  const scrollBody = document.getElementById('phone-scroll-body');
  if (scrollBody) scrollBody.scrollTop = 0;

  if (screenId === 'screen-pooling') renderPooling();
  if (screenId === 'screen-impact') renderImpact();
  playTone(480, 'sine', 0.05);
}

// Desktop presenter controls
function presenterGo(screenId, tabIndex) {
  const tabs = document.querySelectorAll('.nav-tab');
  switchScreen(screenId, tabs[tabIndex] || null);
}

function togglePhoneFrame() {
  const active = document.body.classList.toggle('has-phone-frame');
  const lbl = document.getElementById('frame-toggle-label');
  const btn = document.getElementById('frame-toggle-btn');
  if (lbl) lbl.innerText = active ? 'Full Width' : 'Phone Frame';
  if (btn) btn.classList.toggle('floating-always', !active);
}

function resetDemoState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  activeBatches = DEFAULT_BATCHES.map(b => ({ ...b }));
  pooledBatchIds = new Set(['TOM-104', 'TOM-107', 'TOM-112']);
  lastScanResult = null;
  const preview = document.getElementById('captured-image-preview');
  const placeholder = document.getElementById('camera-placeholder');
  const verdictCard = document.getElementById('verdict-card');
  if (preview) { preview.src = ''; preview.style.display = 'none'; }
  if (placeholder) placeholder.style.display = 'block';
  if (verdictCard) { verdictCard.style.display = 'none'; verdictCard.classList.remove('lockout'); }
  const errBox = document.getElementById('mobile-reg-error');
  if (errBox) errBox.style.display = 'none';
  updateRegisterButton();
  renderQueue('all');
  renderPooling();
  renderImpact();
  presenterGo('screen-scan', 0);
}

function updatePhoneClock() {
  const el = document.getElementById('phone-clock');
  if (!el) return;
  const now = new Date();
  el.innerText = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

// --- 4. DATA STATE: BATCHES & POOLING ---
// TOM-104 is 40 kg — consistent with pitch deck Slide 6 and web prototype!
const DEFAULT_BATCHES = [
  { id: 'TOM-104', farmer: 'Surinder Pal',   weight: 40,  grade: 'Grade B (Processing)', classId: 1, foodEligible: true, pLevel: 'p0', remainingSec: 4200,  destination: 'Azadpur Puree Plant' },
  { id: 'TOM-107', farmer: 'Meera Devi',     weight: 90,  grade: 'Grade A (Retail)',     classId: 0, foodEligible: true, pLevel: 'p1', remainingSec: 24800, destination: 'Delhi Fresh Mandi' },
  { id: 'TOM-112', farmer: 'Harish Chandra', weight: 110, grade: 'Grade B (Processing)', classId: 1, foodEligible: true, pLevel: 'p0', remainingSec: 7800,  destination: 'Azadpur Puree Plant' },
  { id: 'TOM-115', farmer: 'Vikram Singh',   weight: 80,  grade: 'Grade A (Retail)',     classId: 0, foodEligible: true, pLevel: 'p2', remainingSec: 51200, destination: 'Okhla Market' }
];

let activeBatches = DEFAULT_BATCHES.map(b => ({ ...b }));
let pooledBatchIds = new Set(['TOM-104', 'TOM-107', 'TOM-112']); // Default 3-lot pooled demo (matches Slide 9!)
let lastScanResult = null;

// --- 5. CAMERA & IMAGE CAPTURE ---
let currentStream = null;
let lastCapturedDataUrl = null;

async function startLiveCamera() {
  const video = document.getElementById('camera-video');
  const preview = document.getElementById('captured-image-preview');
  const placeholder = document.getElementById('camera-placeholder');

  try {
    currentStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } }
    });
    video.srcObject = currentStream;
    video.style.display = 'block';
    preview.style.display = 'none';
    placeholder.style.display = 'none';
    playTone(600, 'sine', 0.1);
  } catch (err) {
    alert("Camera access denied or unavailable. Please use the Upload button.");
  }
}

function triggerCapture() {
  const video = document.getElementById('camera-video');
  const preview = document.getElementById('captured-image-preview');
  const placeholder = document.getElementById('camera-placeholder');

  if (currentStream && video.srcObject) {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    lastCapturedDataUrl = canvas.toDataURL('image/jpeg', 0.85);

    currentStream.getTracks().forEach(t => t.stop());
    video.style.display = 'none';
    preview.src = lastCapturedDataUrl;
    preview.style.display = 'block';
    placeholder.style.display = 'none';

    playTone(800, 'triangle', 0.15);
    analyzeProduceImage(lastCapturedDataUrl);
  } else {
    document.getElementById('camera-file-input').click();
  }
}

function handleImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    lastCapturedDataUrl = evt.target.result;
    const video = document.getElementById('camera-video');
    const preview = document.getElementById('captured-image-preview');
    const placeholder = document.getElementById('camera-placeholder');

    if (currentStream) {
      currentStream.getTracks().forEach(t => t.stop());
    }
    video.style.display = 'none';
    preview.src = lastCapturedDataUrl;
    preview.style.display = 'block';
    placeholder.style.display = 'none';

    playTone(550, 'sine', 0.1);
    analyzeProduceImage(lastCapturedDataUrl);
  };
  reader.readAsDataURL(file);
}

// --- 5B. CLIENT-SIDE ONNX EDGE INFERENCE ENGINE (SELF-CONTAINED, 100% OFFLINE) ---
let onnxSession = null;
let onnxLoadError = null;

function setModelStatus(state, text) {
  const pill = document.getElementById('model-status-pill');
  if (!pill) return;
  pill.className = 'model-status-pill ' + (state || '');
  pill.innerText = text;
}

const onnxInitPromise = (async function initClientOnnx() {
  if (typeof ort === 'undefined') {
    onnxLoadError = 'ONNX Runtime unavailable';
    setModelStatus('error', 'AI Unavailable');
    return null;
  }
  try {
    setModelStatus('', 'Loading AI…');
    ort.env.wasm.wasmPaths = './';
    ort.env.wasm.numThreads = 1;
    onnxSession = await ort.InferenceSession.create('./models/fasalsetu_mobilenet_v3.onnx', {
      executionProviders: ['wasm']
    });
    console.log('[ONNX Edge] Self-contained MobileNetV3 loaded! Zero network required.');
    setModelStatus('ready', 'Edge AI Ready');
    const statusDot = document.getElementById('net-status');
    if (statusDot) statusDot.style.background = '#34d399';
    return onnxSession;
  } catch (e) {
    onnxLoadError = e.message || String(e);
    console.error('[ONNX Edge] Failed to load ONNX model:', e);
    setModelStatus('error', 'AI Load Failed');
    return null;
  }
})();

async function runOnnxInference(dataUrl) {
  await onnxInitPromise;
  if (!onnxSession) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = async () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 224;
        canvas.height = 224;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 224, 224);
        const imgData = ctx.getImageData(0, 0, 224, 224).data;

        // Basic image sanity check: reject flat/solid non-produce images (e.g., plain blue/green square)
        let lumSum = 0;
        let lumSqSum = 0;
        const n = 224 * 224;
        for (let i = 0; i < n; i++) {
          const lum = 0.299 * imgData[i * 4] + 0.587 * imgData[i * 4 + 1] + 0.114 * imgData[i * 4 + 2];
          lumSum += lum;
          lumSqSum += lum * lum;
        }
        const lumMean = lumSum / n;
        const lumStd = Math.sqrt(Math.max(0, (lumSqSum / n) - lumMean * lumMean));
        if (lumStd < 8.0) {
          resolve({
            grade: 'Manual Review Required',
            class_id: -1,
            confidence: 0,
            freshness_score: 0,
            defect_score: 0,
            safety_shield_lockout: true,
            model_error: false,
            non_produce: true,
            reason: `Uniform/blank image detected (texture std=${lumStd.toFixed(1)}). Cannot verify produce — Safety Shield lockout triggered.`
          });
          return;
        }

        // ImageNet normalization (CHW tensor)
        const mean = [0.485, 0.456, 0.406];
        const std = [0.229, 0.224, 0.225];
        const floatData = new Float32Array(3 * n);

        for (let i = 0; i < n; i++) {
          const r = imgData[i * 4] / 255.0;
          const g = imgData[i * 4 + 1] / 255.0;
          const b = imgData[i * 4 + 2] / 255.0;

          floatData[i] = (r - mean[0]) / std[0];
          floatData[n + i] = (g - mean[1]) / std[1];
          floatData[2 * n + i] = (b - mean[2]) / std[2];
        }

        const tensor = new ort.Tensor('float32', floatData, [1, 3, 224, 224]);
        const results = await onnxSession.run({ input_image: tensor });
        const outputKey = Object.keys(results)[0];
        const logits = Array.from(results[outputKey].data);

        // Numerically stable softmax
        const maxLogit = Math.max(...logits);
        const exps = logits.map(v => Math.exp(v - maxLogit));
        const sumExp = exps.reduce((a, b) => a + b, 0);
        const probs = exps.map(e => e / sumExp);

        let maxIdx = 0;
        let maxProb = probs[0];
        for (let i = 1; i < probs.length; i++) {
          if (probs[i] > maxProb) {
            maxProb = probs[i];
            maxIdx = i;
          }
        }

        const confPct = Math.round(maxProb * 1000) / 10;
        const classNames = ['Grade A (Fresh Retail)', 'Grade B (Processing)', 'Subgrade (Damaged)'];
        const lockout = maxIdx === 2 || confPct < 85.0;

        let reason = 'Approved for retail food supply pending operator confirmation.';
        if (maxIdx === 2) {
          reason = 'Severe defect/rot detected by ONNX model. Locked out of food supply — divert to bio-recovery.';
        } else if (confPct < 85.0) {
          reason = `Confidence below 85% threshold (${confPct.toFixed(1)}%). Caution lockout triggered — manual inspection required.`;
        } else if (maxIdx === 1) {
          reason = 'Processing-grade blemishes/ripeness detected. Eligible for puree/processing.';
        }

        const freshScore = maxIdx === 0 ? Math.min(98, Math.round(confPct * 0.96))
          : (maxIdx === 1 ? Math.round(62 + maxProb * 12) : Math.max(8, Math.round(35 - maxProb * 25)));
        const defectScore = 100 - freshScore;

        resolve({
          grade: classNames[maxIdx],
          class_id: maxIdx,
          confidence: confPct,
          freshness_score: freshScore,
          defect_score: defectScore,
          safety_shield_lockout: lockout,
          model_error: false,
          reason
        });
      } catch (err) {
        console.error('[ONNX Edge] Inference error:', err);
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

// --- 6. AI PRODUCE ANALYSIS & FOOD SAFETY SHIELD (NO FAKE FALLBACK!) ---
async function analyzeProduceImage(dataUrl) {
  const verdictCard = document.getElementById('verdict-card');
  const verdictBadge = document.getElementById('verdict-badge');
  const verdictConf = document.getElementById('verdict-conf');
  const safetyShieldBox = document.getElementById('safety-shield-box');
  const reasonEl = document.getElementById('verdict-reason');

  lastScanResult = null;
  updateRegisterButton();

  verdictCard.style.display = 'block';
  verdictCard.classList.remove('lockout');
  safetyShieldBox.style.display = 'none';
  verdictBadge.className = 'verdict-badge';
  verdictBadge.innerText = 'Analyzing...';
  verdictConf.innerText = 'Edge AI...';
  if (reasonEl) reasonEl.innerText = '';

  // 1. Real self-contained client-side ONNX model
  const onnxResult = await runOnnxInference(dataUrl);
  if (onnxResult) {
    lastScanResult = onnxResult;
    displayVerdict(onnxResult);
    return;
  }

  // 2. Try backend inference API if hosted with server.py
  try {
    const res = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_data: dataUrl })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.success) {
        lastScanResult = data;
        displayVerdict(data);
        return;
      }
    }
  } catch (e) {
    console.warn('[API] Backend /api/classify unreachable.');
  }

  // 3. Honest failure state — NEVER fabricate random grades or confidences!
  const unavailableResult = {
    grade: 'Manual Review Required',
    class_id: -1,
    confidence: 0,
    freshness_score: 0,
    defect_score: 0,
    safety_shield_lockout: true,
    model_error: true,
    reason: 'AI model failed to load and backend API is unavailable. No automated grade generated — manual inspection & safety lockout enforced.'
  };
  lastScanResult = unavailableResult;
  displayVerdict(unavailableResult);
}

function updateRegisterButton() {
  const btn = document.getElementById('btn-register-batch');
  const lbl = document.getElementById('lbl-btn-register');
  const icon = document.getElementById('icon-btn-register');
  const t = translations[currentLang];
  if (!btn || !lbl) return;

  const isLocked = lastScanResult && (lastScanResult.safety_shield_lockout || lastScanResult.class_id === 2);
  btn.classList.toggle('locked', Boolean(isLocked));
  lbl.innerText = isLocked ? t.btnDivert : t.btnRegister;
  if (icon) icon.innerText = isLocked ? '🛡️' : '⚡';
}

function displayVerdict(res) {
  const verdictCard = document.getElementById('verdict-card');
  const verdictBadge = document.getElementById('verdict-badge');
  const verdictConf = document.getElementById('verdict-conf');
  const safetyShieldBox = document.getElementById('safety-shield-box');
  const safetyShieldText = document.getElementById('safety-shield-text');
  const barFresh = document.getElementById('bar-fresh');
  const barDefect = document.getElementById('bar-defect');
  const valFresh = document.getElementById('val-fresh-score');
  const valDefect = document.getElementById('val-defect-score');
  const reasonEl = document.getElementById('verdict-reason');

  const isNoModelOrUniform = res.model_error || res.non_produce || res.class_id === -1;
  verdictConf.innerText = isNoModelOrUniform ? 'Locked' : `${res.confidence.toFixed(1)}% Conf.`;
  verdictConf.className = 'confidence-rate' + (res.safety_shield_lockout ? ' low' : '');

  barFresh.style.width = `${res.freshness_score}%`;
  barDefect.style.width = `${res.defect_score}%`;
  valFresh.innerText = isNoModelOrUniform ? '—' : `${res.freshness_score}%`;
  valDefect.innerText = isNoModelOrUniform ? '—' : `${res.defect_score}%`;
  if (reasonEl) reasonEl.innerText = res.reason || '';

  if (isNoModelOrUniform) {
    verdictCard.classList.add('lockout');
    verdictBadge.className = 'verdict-badge badge-manual';
    verdictBadge.innerText = currentLang === 'hi' ? 'मैन्युअल जांच आवश्यक' : 'Manual Review Required';
    safetyShieldBox.style.display = 'flex';
    safetyShieldText.innerText = currentLang === 'hi'
      ? 'सुरक्षा शील्ड सक्रिय: स्वचालित ग्रेडिंग नहीं हुई। खाद्य चैनल से लॉक!'
      : 'SAFETY SHIELD LOCKOUT: Cannot verify produce — blocked from food channels until reviewed.';
    playTone(220, 'sawtooth', 0.35);
  } else if (res.safety_shield_lockout || res.class_id === 2 || res.grade.includes('Subgrade')) {
    verdictCard.classList.add('lockout');
    verdictBadge.className = 'verdict-badge badge-subgrade';
    if (res.class_id === 2) {
      verdictBadge.innerText = currentLang === 'hi' ? 'सब-ग्रेड (क्षतिग्रस्त)' : 'Subgrade (Damaged)';
      safetyShieldText.innerText = currentLang === 'hi'
        ? 'सुरक्षा शील्ड सक्रिय: खाद्य आपूर्ति से लॉक! बायोगैस/कम्पोस्ट हेतु डायवर्ट।'
        : 'SAFETY SHIELD LOCKOUT: Excluded from food supply! Diverted to bio-recovery.';
    } else {
      verdictBadge.innerText = currentLang === 'hi' ? 'कम विश्वसनीयता (<85%)' : `Low Confidence (${res.grade})`;
      safetyShieldText.innerText = currentLang === 'hi'
        ? `सुरक्षा शील्ड सक्रिय: विश्वसनीयता ${res.confidence.toFixed(1)}% (<85%)। खाद्य आपूर्ति से लॉक!`
        : `SAFETY SHIELD LOCKOUT: Confidence ${res.confidence.toFixed(1)}% is below 85% threshold. Blocked from food supply!`;
    }
    safetyShieldBox.style.display = 'flex';
    playTone(220, 'sawtooth', 0.4);
    speakText(currentLang === 'hi'
      ? 'सावधान! खाद्य सुरक्षा शील्ड सक्रिय। जैविक अपशिष्ट डायवर्जन।'
      : 'Warning: Food safety shield triggered. Produce locked out from food supply.');
  } else if (res.class_id === 1 || res.grade.includes('Grade B')) {
    verdictBadge.className = 'verdict-badge badge-grade-b';
    verdictBadge.innerText = currentLang === 'hi' ? 'ग्रेड बी (प्रसंस्करण)' : 'Grade B (Processing)';
    playTone(660, 'sine', 0.15);
    speakText(currentLang === 'hi'
      ? 'ग्रेड बी स्वीकृत: तत्काल प्यूरी प्रसंस्करण।'
      : 'Grade B verified: Immediate puree processing recommended.');
  } else {
    verdictBadge.className = 'verdict-badge badge-grade-a';
    verdictBadge.innerText = currentLang === 'hi' ? 'ग्रेड ए (ताजा मंडी)' : 'Grade A (Fresh Retail)';
    playTone(880, 'sine', 0.2);
    speakText(currentLang === 'hi'
      ? 'ग्रेड ए स्वीकृत: ताजा खुदरा मंडी प्रीमियम।'
      : 'Grade A verified: Fresh retail quality.');
  }

  updateRegisterButton();
}

// --- 7. BATCH REGISTRATION (HONORS SCAN RESULT & HARD SAFETY LOCKOUT) ---
function saveBatchesToLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activeBatches));
  } catch (e) {}
}

function loadBatchesFromLocal() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        activeBatches = parsed;
        pooledBatchIds = new Set(activeBatches.filter(b => b.foodEligible !== false).map(b => b.id));
      }
    }
  } catch (e) {}
}

function showMobileError(msg) {
  const box = document.getElementById('mobile-reg-error');
  if (box) {
    box.innerText = '⚠️ ' + msg;
    box.style.display = 'block';
  } else {
    alert(msg);
  }
}

function registerCurrentBatch() {
  const errBox = document.getElementById('mobile-reg-error');
  if (errBox) errBox.style.display = 'none';

  const farmer = (document.getElementById('input-farmer').value || '').trim() || 'Farmer Lot';
  const weightRaw = (document.getElementById('input-weight').value || '').trim();
  const ageRaw = (document.getElementById('input-age').value || '').trim();

  const weight = Number(weightRaw);
  const age = Number(ageRaw);
  if (weightRaw === '' || isNaN(weight) || weight <= 0) {
    return showMobileError(currentLang === 'hi'
      ? 'कृपया 0 से अधिक वैध वजन (किग्रा) दर्ज करें।'
      : 'Please enter a valid positive lot weight (kg).');
  }
  if (ageRaw === '' || isNaN(age) || age < 0) {
    return showMobileError(currentLang === 'hi'
      ? 'कृपया वैध तुड़ाई आयु (0 या अधिक घंटे) दर्ज करें।'
      : 'Please enter a valid harvest age (0 or more hours).');
  }

  // NEVER silently assign Grade A/B from harvest age alone without a scan!
  if (!lastScanResult) {
    return showMobileError(currentLang === 'hi'
      ? 'बैच दर्ज करने से पहले कृपया फोटो अपलोड करें या स्कैन करें।'
      : 'Please scan or upload a produce photo before registering this batch.');
  }

  const id = `TOM-${Math.floor(200 + Math.random() * 799)}`;
  const isLockedOut = Boolean(lastScanResult.safety_shield_lockout || lastScanResult.class_id === 2 || lastScanResult.class_id === -1);

  let grade;
  let destination;
  let foodEligible;
  let pLevel;
  let remainingSec;

  if (isLockedOut) {
    // HARD SAFETY LOCKOUT: Cannot be queued as Grade A/B or routed to food supply!
    foodEligible = false;
    grade = lastScanResult.class_id === 2
      ? 'Subgrade (Locked — Bio-Recovery)'
      : 'Safety Lockout (Review Required)';
    destination = 'Bio-Recovery / Composting (Blocked from Food)';
    pLevel = 'p0';
    remainingSec = 3600;
  } else if (lastScanResult.class_id === 1) {
    // Grade B (Processing) — harvest age ONLY affects urgency tier, NEVER upgrades quality!
    foodEligible = true;
    grade = 'Grade B (Processing)';
    destination = 'Azadpur Puree Plant';
    pLevel = age >= 24 ? 'p0' : 'p1';
    remainingSec = age >= 24 ? 7200 : 21600;
  } else {
    // Grade A (Fresh Retail) — harvest age ONLY affects urgency tier!
    foodEligible = true;
    grade = 'Grade A (Fresh Retail)';
    destination = 'Delhi Fresh Mandi';
    if (age > 36) {
      pLevel = 'p0';
      remainingSec = 7200;
    } else if (age > 12) {
      pLevel = 'p1';
      remainingSec = 28800;
    } else {
      pLevel = 'p2';
      remainingSec = 57600;
    }
  }

  activeBatches.unshift({
    id,
    farmer,
    weight,
    grade,
    classId: lastScanResult.class_id,
    foodEligible,
    pLevel,
    remainingSec,
    destination
  });

  // Only food-eligible lots may join the food-channel pooling truck!
  if (foodEligible) {
    pooledBatchIds.add(id);
  } else {
    pooledBatchIds.delete(id);
  }

  saveBatchesToLocal();
  renderQueue('all');
  renderPooling();
  renderImpact();
  playTone(isLockedOut ? 260 : 950, isLockedOut ? 'sawtooth' : 'triangle', 0.22);

  if (isLockedOut) {
    alert(currentLang === 'hi'
      ? `🛡️ सुरक्षा लॉकआउट: बैच ${id} खाद्य आपूर्ति और पूलिंग ट्रक से बाहर रखा गया है और बायो-रिकवरी हेतु भेजा गया है।`
      : `🛡️ Safety Lockout enforced: Batch ${id} is BLOCKED from food supply & pooling, and diverted to Bio-Recovery.`);
  } else {
    alert(currentLang === 'hi'
      ? `बैच ${id} (${grade}) प्राथमिकता कतार में दर्ज!`
      : `Batch ${id} (${grade}) queued successfully!`);
  }
  switchScreen('screen-urgency', document.querySelectorAll('.nav-tab')[1]);
}

// --- 8. QUEUE RENDERING & COUNTDOWN TICKER ---
function renderQueue(filter = 'all') {
  const container = document.getElementById('queue-list-container');
  if (!container) return;
  container.innerHTML = '';

  const filtered = activeBatches.filter(b => filter === 'all' || b.pLevel === filter);
  const chipAll = document.getElementById('chip-all');
  if (chipAll) chipAll.innerText = `${translations[currentLang].chipAll} (${activeBatches.length})`;

  filtered.forEach(b => {
    const isLocked = b.foodEligible === false;
    const card = document.createElement('div');
    const levelClass = isLocked ? 'locked-lot' : (b.pLevel === 'p0' ? 'p0-urgent' : (b.pLevel === 'p1' ? 'p1-monitor' : 'p2-stable'));
    card.className = `queue-card ${levelClass}`;

    const hours = Math.floor(b.remainingSec / 3600);
    const mins = Math.floor((b.remainingSec % 3600) / 60);
    const secs = b.remainingSec % 60;
    const timeStr = `${hours}h ${mins}m ${secs}s`;

    card.innerHTML = `
      <div class="q-left">
        <h4>${isLocked ? '🛡️ ' : ''}${b.id} · ${b.farmer}</h4>
        <p>${b.grade} · ${b.destination}</p>
      </div>
      <div class="q-right">
        <div class="q-timer ${b.pLevel === 'p0' || isLocked ? '' : 'amber'}">${isLocked ? 'LOCKED' : timeStr}</div>
        <div class="q-weight">${b.weight} kg</div>
      </div>
    `;
    container.appendChild(card);
  });
}

function filterQueue(f, btn) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderQueue(f);
}

// Live timer decrement loop
setInterval(() => {
  activeBatches.forEach(b => {
    if (b.remainingSec > 0 && b.foodEligible !== false) b.remainingSec -= 1;
  });
  const activeChip = document.querySelector('.filter-chip.active');
  const filter = activeChip ? activeChip.id.replace('chip-', '') : 'all';
  renderQueue(filter);
}, 1000);

// --- 9. SMART POOLING CALCULATOR (ALIGNED WITH SLIDE 9) ---
function computePoolEconomics(lotCount) {
  if (lotCount < 2) {
    return { soloTotal: lotCount * SOLO_TRANSPORT_PER_LOT, sharedTotal: lotCount * SOLO_TRANSPORT_PER_LOT, totalSavings: 0, savingsPerLot: 0 };
  }
  const soloTotal = lotCount * SOLO_TRANSPORT_PER_LOT;
  const sharedTotal = SHARED_TRUCK_FLAT_COST;
  const totalSavings = Math.max(0, soloTotal - sharedTotal);
  const savingsPerLot = totalSavings / lotCount;
  return { soloTotal, sharedTotal, totalSavings, savingsPerLot };
}

function renderPooling() {
  const listContainer = document.getElementById('pooling-selection-list');
  if (!listContainer) return;
  listContainer.innerHTML = '';

  let totalWeight = 0;
  let lotCount = 0;

  activeBatches.forEach(b => {
    const isLocked = b.foodEligible === false;
    if (isLocked) pooledBatchIds.delete(b.id);
    const isSelected = !isLocked && pooledBatchIds.has(b.id);
    if (isSelected) {
      totalWeight += b.weight;
      lotCount += 1;
    }

    const item = document.createElement('div');
    item.className = isLocked ? 'pool-item-locked' : '';
    item.style = `
      background: rgba(0,0,0,0.3);
      border: 1px solid ${isLocked ? 'rgba(239,68,68,0.45)' : (isSelected ? 'var(--primary)' : 'var(--border-glass)')};
      border-radius: var(--radius-sm);
      padding: 10px 12px;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: ${isLocked ? 'not-allowed' : 'pointer'};
    `;
    if (!isLocked) item.onclick = () => togglePoolLot(b.id);

    item.innerHTML = `
      <div>
        <div style="font-size: 13px; font-weight: 700;">${isLocked ? '🚫' : (isSelected ? '✅' : '⬜')} ${b.id} (${b.farmer})</div>
        <div style="font-size: 10px; color: var(--text-muted);">${b.weight} kg · ${isLocked ? 'Blocked from food truck (Bio-Recovery)' : b.destination}</div>
      </div>
      <div style="font-size: 11px; font-weight: 700; color: ${isLocked ? '#fca5a5' : (isSelected ? 'var(--primary)' : 'var(--text-sub)')}">
        ${isLocked ? 'LOCKED' : (isSelected ? 'Pooled' : 'Standalone')}
      </div>
    `;
    listContainer.appendChild(item);
  });

  const truckCap = 500;
  const pct = Math.min(100, Math.round((totalWeight / truckCap) * 100));
  document.getElementById('truck-fill-bar').style.width = `${pct}%`;
  document.getElementById('truck-fill-bar').innerText = `${pct}% Full`;
  document.getElementById('truck-payload-text').innerText = `${totalWeight} / ${truckCap} kg`;

  const econ = computePoolEconomics(lotCount);
  document.getElementById('pool-farmers-count').innerText = lotCount;
  document.getElementById('pool-est-savings').innerText = `₹${Math.round(econ.totalSavings)}`;
  document.getElementById('pool-co2-saved').innerText = `${Math.round(Math.max(0, lotCount - 1) * 6.2)} kg`;

  const bonusHead = document.getElementById('lbl-bonus-head');
  const bonusSub = document.getElementById('lbl-bonus-sub');
  if (bonusHead && bonusSub) {
    if (lotCount < 2) {
      bonusHead.innerText = currentLang === 'hi'
        ? 'बचत हेतु कम से कम 2 योग्य लॉट चुनें'
        : 'Select ≥2 eligible lots to pool';
      bonusSub.innerText = currentLang === 'hi'
        ? 'अकेले पिकअप पर कोई पूलिंग बचत नहीं'
        : 'Single pickup has no pooling savings vs solo trip';
    } else {
      const perLot = econ.savingsPerLot.toFixed(econ.savingsPerLot % 1 === 0 ? 0 : 2);
      bonusHead.innerText = currentLang === 'hi'
        ? `+₹${perLot} मॉडल बचत / लॉट`
        : `+₹${perLot} Modeled Savings / Lot`;
      bonusSub.innerText = currentLang === 'hi'
        ? `कृत्रिम ${lotCount}-लॉट परिदृश्य बनाम अलग पिकअप (स्लाइड 9)`
        : `Synthetic ${lotCount}-lot scenario vs separate pickups (Slide 9)`;
    }
  }
}

function togglePoolLot(id) {
  const b = activeBatches.find(x => x.id === id);
  if (!b || b.foodEligible === false) return; // Hard safety lockout guard
  if (pooledBatchIds.has(id)) {
    pooledBatchIds.delete(id);
  } else {
    pooledBatchIds.add(id);
  }
  playTone(520, 'sine', 0.05);
  renderPooling();
}

function dispatchPooledTrip() {
  const eligibleSelected = Array.from(pooledBatchIds).filter(id => {
    const b = activeBatches.find(x => x.id === id);
    return b && b.foodEligible !== false;
  });
  if (eligibleSelected.length === 0) {
    alert(currentLang === 'hi'
      ? 'कृपया साझा वाहन हेतु कम से कम एक योग्य लॉट चुनें।'
      : 'Please select at least one food-eligible lot to dispatch.');
    return;
  }
  const econ = computePoolEconomics(eligibleSelected.length);
  const savingsText = `₹${Math.round(econ.totalSavings)}`;
  playTone(850, 'triangle', 0.25);
  alert(currentLang === 'hi'
    ? `साझा वाहन डेमो: ${eligibleSelected.length} योग्य लॉट लोड। मॉडल परिवहन बचत: ${savingsText}। (कृत्रिम परिदृश्य)`
    : `Pooled dispatch demo: ${eligibleSelected.length} eligible lot(s) bundled. Modeled transport savings: ${savingsText} (synthetic scenario).`);
}

// --- 10. IMPACT DASHBOARD (DYNAMIC, HONEST SYNTHETIC DEMO — NEVER "MEASURED") ---
function renderImpact() {
  const foodEligible = activeBatches.filter(b => b.foodEligible !== false);
  const lockedLots = activeBatches.filter(b => b.foodEligible === false);

  const foodKg = foodEligible.reduce((s, b) => s + Number(b.weight), 0);
  const bioKg = lockedLots.reduce((s, b) => s + Number(b.weight), 0);
  const pooledCount = Array.from(pooledBatchIds).filter(id => {
    const b = activeBatches.find(x => x.id === id);
    return b && b.foodEligible !== false;
  }).length;
  const econ = computePoolEconomics(pooledCount);

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.innerText = val; };
  set('impact-food-kg', `${foodKg} kg`);
  set('impact-food-sub', `${foodEligible.length} eligible lot(s) · demo`);
  set('impact-savings', `₹${Math.round(econ.totalSavings)}`);
  set('impact-savings-sub', pooledCount >= 2 ? `₹${Math.round(econ.savingsPerLot)}/lot · ${pooledCount} pooled` : 'Select ≥2 lots in Pooling');
  set('impact-bio-kg', `${bioKg} kg`);
  set('impact-bio-sub', 'Diverted from food supply');
  set('impact-lockouts', `${lockedLots.length}`);
  set('impact-lockouts-sub', lockedLots.length > 0 ? 'Blocked from food trucks' : 'None active in queue');
}

// --- 11. INITIALIZATION & PWA SERVICE WORKER ---
window.addEventListener('DOMContentLoaded', () => {
  loadBatchesFromLocal();
  applyLanguage();
  renderQueue('all');
  renderPooling();
  renderImpact();
  updateRegisterButton();
  updatePhoneClock();
  setInterval(updatePhoneClock, 15000);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
      .then(() => console.log('[SW] Service Worker Registered (v4)'))
      .catch(err => console.log('[SW] Failed to register', err));
  }
});
