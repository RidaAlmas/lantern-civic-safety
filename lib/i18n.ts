// UI text in English, Telugu and Hindi. Telugu and Hindi were machine-written: have a native speaker review before presenting.
export type Lang = "en" | "te" | "hi";
export const LANGS: { id: Lang; label: string }[] = [{ id: "en", label: "English" }, { id: "te", label: "తెలుగు" }, { id: "hi", label: "हिन्दी" }];
const D: Record<string, [string, string, string]> = {
  tabMap: ["Map", "మ్యాప్", "नक्शा"], tabSafety: ["Safety", "భద్రత", "सुरक्षा"], tabReport: ["Report", "నివేదిక", "रिपोर्ट"], tabStepUp: ["Step up", "ముందుకు రండి", "आगे आएं"], tabWards: ["Wards", "వార్డులు", "वार्ड"],
  tagline: ["Safer streets are everyone’s job.", "సురక్షిత వీధులు అందరి బాధ్యత.", "सुरक्षित सड़कें सबकी ज़िम्मेदारी हैं।"],
  openDays: ["Open {d} days. {n} people confirmed this.", "{d} రోజులుగా తెరిచి ఉంది. {n} మంది దీన్ని ధృవీకరించారు.", "{d} दिनों से खुला है। {n} लोगों ने इसकी पुष्टि की।"],
  reopened: [" Reopened after residents said the fix failed.", " మరమ్మతు విఫలమైందని నివాసితులు చెప్పడంతో మళ్లీ తెరిచారు.", " निवासियों ने कहा कि मरम्मत नहीं हुई, इसलिए दोबारा खोला गया।"],
  claimed: ["The ward team says this is fixed. It closes after 3 residents confirm ({y} so far, {n} say no).", "వార్డ్ బృందం దీన్ని సరిచేశామని చెబుతోంది. 3 మంది నివాసితులు ధృవీకరిస్తే ఇది మూసివేయబడుతుంది (ఇప్పటివరకు {y}, కాదన్నవారు {n}).", "वार्ड टीम कहती है कि यह ठीक हो गया है। 3 निवासियों की पुष्टि के बाद यह बंद होगा (अब तक {y}, मना करने वाले {n})।"],
  thanksVote: ["Thanks, your answer is recorded.", "ధన్యవాదాలు, మీ సమాధానం నమోదైంది.", "धन्यवाद, आपका जवाब दर्ज हो गया।"],
  works: ["Yes, it works", "అవును, పనిచేస్తోంది", "हाँ, ठीक है"], broken: ["Still broken", "ఇంకా సరిచేయలేదు", "अभी भी खराब है"],
  seeToo: ["I see this too", "నేనూ దీన్ని చూశాను", "मैंने भी यह देखा"], reportBtn: ["Report a problem", "సమస్యను నివేదించండి", "समस्या की रिपोर्ट करें"], help112: ["Get help now (112)", "ఇప్పుడే సహాయం పొందండి (112)", "अभी मदद लें (112)"],
  gapLight: ["lighting problem", "వెలుతురు సమస్య", "रोशनी की समस्या"], gapSec: ["harassment or no security", "వేధింపులు లేదా భద్రత లేకపోవడం", "उत्पीड़न या सुरक्षा की कमी"], gapIso: ["isolated stretch", "నిర్జన ప్రాంతం", "सुनसान इलाका"],
  reported: ["Reported:", "నివేదించినది:", "रिपोर्ट किया गया:"],
  rTitle: ["What’s wrong here?", "ఇక్కడ ఏమి సమస్య?", "यहाँ क्या समस्या है?"], rSub: ["Write in Telugu, Hindi, English or a mix.", "తెలుగు, హిందీ, ఇంగ్లీష్ లేదా కలిపి రాయండి.", "तेलुगु, हिंदी, अंग्रेज़ी या मिलाकर लिखें।"],
  yourReport: ["Your report", "మీ నివేదిక", "आपकी रिपोर्ट"], ph: ["e.g. Is gali mein light nahi hai", "ఉదా. ఈ వీధిలో లైట్ లేదు", "जैसे: इस गली में लाइट नहीं है"],
  where: ["Where", "ఎక్కడ", "कहाँ"], reportAs: ["Report as", "ఇలా నివేదించండి", "इस रूप में रिपोर्ट करें"], anon: ["Anonymous", "అజ్ఞాతంగా", "गुमनाम"],
  named: ["With my name (never shown publicly)", "నా పేరుతో (బహిరంగంగా చూపబడదు)", "मेरे नाम के साथ (सार्वजनिक रूप से नहीं दिखेगा)"],
  send: ["Send report", "నివేదిక పంపండి", "रिपोर्ट भेजें"], sending: ["Sending…", "పంపుతోంది…", "भेजा जा रहा है…"],
  dup: ["Already reported nearby. Use “I see this too” on the map instead.", "ఇప్పటికే ఇక్కడ నివేదించారు. బదులుగా మ్యాప్‌లో “నేనూ దీన్ని చూశాను” నొక్కండి.", "यहाँ पहले से रिपोर्ट है। इसके बजाय नक्शे पर “मैंने भी यह देखा” दबाएं।"],
  thanks: ["Thank you. {s} Sent to the ward team.", "ధన్యవాదాలు. {s} వార్డ్ బృందానికి పంపబడింది.", "धन्यवाद। {s} वार्ड टीम को भेज दिया गया।"],
  notSafety: ["This doesn't look like a safety report. Describe lighting, harassment or an isolated street.", "ఇది భద్రతా నివేదికలా లేదు. వెలుతురు, వేధింపులు లేదా నిర్జన వీధి గురించి రాయండి.", "यह सुरक्षा रिपोर्ट जैसी नहीं लगती। रोशनी, उत्पीड़न या सुनसान सड़क के बारे में लिखें।"],
  sSub: ["Help when you want it. Harassment is never your fault.", "కావాలనుకున్నప్పుడు సహాయం. వేధింపులు ఎప్పుడూ మీ తప్పు కాదు.", "जब चाहें तब मदद। उत्पीड़न कभी आपकी गलती नहीं है।"],
  call112: ["Call 112 emergency", "అత్యవసర 112కు కాల్ చేయండి", "आपातकालीन 112 पर कॉल करें"], call181: ["Call 181 women’s helpline", "మహిళా హెల్ప్‌లైన్ 181కు కాల్ చేయండి", "महिला हेल्पलाइन 181 पर कॉल करें"],
  spaces: ["Safe spaces", "సురక్షిత స్థలాలు", "सुरक्षित स्थान"], spacesSub: ["Places to wait, charge your phone or ask for help.", "వేచి ఉండటానికి, ఫోన్ ఛార్జ్ చేసుకోవడానికి లేదా సహాయం అడగడానికి స్థలాలు.", "इंतज़ार करने, फ़ोन चार्ज करने या मदद मांगने की जगहें।"],
  verified: ["Verified by a visit.", "సందర్శనతో ధృవీకరించబడింది.", "दौरे से सत्यापित।"], listed: ["Community-listed, not yet verified.", "సముదాయం జాబితా చేసింది, ఇంకా ధృవీకరించలేదు.", "समुदाय द्वारा सूचीबद्ध, अभी सत्यापित नहीं।"],
  runShop: ["Run a shop or campus?", "దుకాణం లేదా క్యాంపస్ నడుపుతున్నారా?", "दुकान या कैंपस चलाते हैं?"],
  runSub: ["Volunteer as a safe space. We verify with a visit before showing you publicly.", "సురక్షిత స్థలంగా ముందుకు రండి. బహిరంగంగా చూపే ముందు సందర్శించి ధృవీకరిస్తాం.", "सुरक्षित स्थान के रूप में आगे आएं। सार्वजनिक करने से पहले हम दौरा कर सत्यापित करेंगे।"],
  name: ["Name", "పేరు", "नाम"], type: ["Type", "రకం", "प्रकार"], area: ["Area", "ప్రాంతం", "इलाका"], hours: ["Open hours", "తెరిచి ఉండే సమయం", "खुलने का समय"], hoursPh: ["e.g. Until 10 pm", "ఉదా. రాత్రి 10 వరకు", "जैसे: रात 10 बजे तक"],
  volunteer: ["Volunteer", "ముందుకు వస్తాను", "स्वयंसेवा करें"], volThanks: ["Thanks. We will verify with a visit before listing you.", "ధన్యవాదాలు. జాబితా చేసే ముందు సందర్శించి ధృవీకరిస్తాం.", "धन्यवाद। सूचीबद्ध करने से पहले हम दौरा कर सत्यापित करेंगे।"],
  suSub: ["Area trends from past reports. No one’s live location is shown.", "గత నివేదికల ఆధారంగా ప్రాంత ధోరణులు. ఎవరి ప్రత్యక్ష లొకేషన్ చూపబడదు.", "पिछली रिपोर्टों से इलाके के रुझान। किसी की लाइव लोकेशन नहीं दिखाई जाती।"],
  suH: ["If you see harassment", "వేధింపులు చూస్తే", "उत्पीड़न दिखे तो"],
  g1t: ["Check on her", "ఆమెను అడగండి", "उनसे पूछें"], g1: ["Talk to her, not the harasser: “Are you okay? Want me to stay with you?” Let her choose what happens next.", "ఆమెతో మాట్లాడండి, వేధించేవారితో కాదు: “మీరు బాగున్నారా? నేను మీతో ఉండనా?” తర్వాత ఏం చేయాలో ఆమెనే నిర్ణయించనివ్వండి.", "उनसे बात करें, उत्पीड़क से नहीं: “आप ठीक हैं? क्या मैं आपके साथ रुकूँ?” आगे क्या हो, यह उन्हें तय करने दें।"],
  g2t: ["If it feels unsafe, get help", "ప్రమాదంగా అనిపిస్తే సహాయం పొందండి", "असुरक्षित लगे तो मदद लें"], g2: ["Stay back and don’t confront the harasser. Get a shopkeeper or conductor, or call 112.", "దూరంగా ఉండండి, వేధించేవారిని ఎదుర్కోవద్దు. దుకాణదారు లేదా కండక్టర్‌ను పిలవండి లేదా 112కు కాల్ చేయండి.", "दूर रहें, उत्पीड़क का सामना न करें। दुकानदार या कंडक्टर को बुलाएं, या 112 पर कॉल करें।"],
  g3t: ["Check in", "తర్వాత అడగండి", "बाद में हाल पूछें"], g3: ["Afterwards, ask if she is okay and what she wants.", "ఆ తర్వాత ఆమె బాగుందా, ఆమెకు ఏం కావాలో అడగండి.", "बाद में पूछें कि वे ठीक हैं या नहीं और उन्हें क्या चाहिए।"],
  g4t: ["Mind your own presence", "మీ ఉనికిని గమనించండి", "अपनी मौजूदगी का ध्यान रखें"], g4: ["On a quiet street, keep your distance or cross over.", "నిర్జన వీధిలో దూరం పాటించండి లేదా అవతలి వైపుకు వెళ్లండి.", "सुनसान सड़क पर दूरी रखें या दूसरी ओर चले जाएं।"],
  wTitle: ["Ward accountability", "వార్డు జవాబుదారీతనం", "वार्ड जवाबदेही"], wSub: ["Sample data until real reports come in.", "నిజమైన నివేదికలు వచ్చే వరకు నమూనా డేటా.", "असली रिपोर्ट आने तक नमूना डेटा।"],
  unresolved: ["Unresolved", "పరిష్కారం కానివి", "अनसुलझे"], closedBy: ["Closed by residents", "నివాసితులు మూసినవి", "निवासियों द्वारा बंद"],
  wByOld: ["Wards by oldest open issue", "పాత సమస్య ప్రకారం వార్డులు", "सबसे पुरानी खुली समस्या के अनुसार वार्ड"],
  wardCol: ["Ward", "వార్డు", "वार्ड"], openCol: ["Open", "తెరిచినవి", "खुले"], oldestCol: ["Oldest", "పాతది", "सबसे पुराना"], daysU: ["{d} days", "{d} రోజులు", "{d} दिन"],
};
export function tr(lang: Lang, k: string, v: Record<string, string | number> = {}) {
  const i = lang === "te" ? 1 : lang === "hi" ? 2 : 0;
  return (D[k]?.[i] ?? D[k]?.[0] ?? k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? ""));
}
