const API_BASE_URL = "http://127.0.0.1:8000";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const VALID_ROUTES = new Set(["home", "checklist", "verify", "prep"]);

const UI_COPY = {
  sinhala: {
    brandSub: "ශ්‍රී ලංකා රාජ්‍ය සේවා පූර්ව පරීක්ෂකය",
    navHome: "මුල් පිටුව",
    navChecklist: "ලේඛන පිරික්සුම",
    navVerify: "ආකෘති පරීක්ෂාව",
    navPrep: "කවුන්ටර සූදානම",
    privacyPill: "ස්ථිර ගබඩා කිරීමක් නැත",
    heroTitle: "පෝලිමේ රැඳී සිටීමට පෙර, ඔබේ රාජ්‍ය ලේඛන නිවැරදිව සූදානම් කරගන්න.",
    heroLead:
      "SewaSahaya AI මගින් සිංහල, දෙමළ හෝ Singlish භාෂාවෙන් සේවා පිරික්සුම් ලැයිස්තු බලා, AI මගින් ආකෘති පත්‍ර පූර්ව පරීක්ෂා කර, ග්‍රාම නිලධාරී හෝ ප්‍රාදේශීය ලේකම් කාර්යාලයට යාමට පෙර සූදානම් විය හැක.",
    heroCta: "ලේඛන පිරික්සුමෙන් ආරම්භ කරන්න →",
    heroSecondaryCta: "AI ආකෘති පරීක්ෂාවට යන්න",
    featuresHeading: "මෙවලම් වෙත පිවිසෙන්න",
    card1Badge: "පිටුව 1",
    feat1Title: "බුද්ධිමත් ලේඛන පිරික්සුම",
    feat1Desc:
      "සිංහල, දෙමළ හෝ Singlish වලින් අවශ්‍ය සේවාව සොයා, ලේඛන ලැයිස්තුව හා උපදෙස් අසන්න.",
    card1Cta: "ලේඛන පිරික්සුම විවෘත කරන්න →",
    card2Badge: "පිටුව 2",
    feat2Title: "AI ආකෘති හා ලේඛන පරීක්ෂාව",
    feat2Desc:
      "අඩු අත්සන්, හිස් කොටු හෝ අපැහැදිලි ඡායාරූප හඳුනා ගැනීමට මතකයේ පමණක් තාවකාලිකව පරීක්ෂා කරන්න.",
    card2Cta: "ආකෘති පරීක්ෂාව විවෘත කරන්න →",
    card3Badge: "පිටුව 3",
    feat3Title: "කවුන්ටර සූදානම හා ගමන් සැලසුම",
    feat3Desc:
      "කවුන්ටර සූදානම් ලැයිස්තුව පිටපත්/මුද්‍රණය කර, සාමාන්‍ය වේලාවන් හා ගාස්තු සටහන් බලන්න.",
    card3Cta: "ගමන් සැලසුම විවෘත කරන්න →",
    howHeading: "අරමුණ සහ ක්‍රියාකාරීත්වය",
    purposeText:
      "අත්සනක් මග හැරීම, සහතික නොකළ පිටපත් හෝ ආකෘති පත්‍රවල භාෂා ගැටලු නිසා බොහෝ පුරවැසියන්ට රාජ්‍ය කාර්යාලවලදී කාලය නාස්ති වේ. SewaSahaya AI ඔබට යාමට පෙර නිවැරදිව සූදානම් වීමට උපකාරී වේ.",
    how1Title: "සේවාව සොයා ගන්න",
    how1Desc: "Singlish, සිංහල හෝ දෙමළෙන් ඔබේ අවශ්‍යතාවය ලියා හෝ කතා කර ලැයිස්තුව ලබා ගන්න.",
    how2Title: "තාවකාලික AI පරීක්ෂාව",
    how2Desc: "Gemini AI ඔබේ ඡායාරූපය මතකයේ පමණක් පරීක්ෂා කර අඩුපාඩු පෙන්වයි (කිසිදා සුරැකෙන්නේ නැත).",
    how3Title: "සූදානම්ව කවුන්ටරයට යන්න",
    how3Desc: "සාමාන්‍ය වේලාවන් හා ගාස්තු බලා, සාරාංශය පිටපත් හෝ මුද්‍රණය කර රැගෙන යන්න.",
    step1Badge: "පිටුව 1",
    sec1Title: "බුද්ධිමත් ලේඛන පිරික්සුම සහ සේවා සෙවුම",
    allCategories: "සියලුම සේවා",
    searchLabel: "ඔබට අවශ්‍ය දේ ලියන්න හෝ කතා කරන්න (සිංහල / දෙමළ / Singlish)",
    searchPlaceholder: "උදා: aluth nic ganna, උප්පැන්න පිටපත, ග්‍රාම නිලධාරී...",
    findBtn: "සොයන්න",
    speakBtn: "කතා කරන්න",
    listeningBtn: "සවන් දෙමින්...",
    clarifyTitle: "යෝජිත රාජ්‍ය සේවාව",
    clarifySelect: "සේවාව තෝරන්න",
    clarifyDismiss: "ඉවත් කරන්න",
    serviceLabel: "රාජ්‍ය සේවාව තෝරන්න",
    officeLabel: "අදාළ කාර්යාලය:",
    checklistHeading: "අවශ්‍ය ලේඛන පිරික්සුම් ලැයිස්තුව",
    stepsHeading: "පියවරෙන් පියවර උපදෙස්",
    nextNoteLabel: "සූදානම් වීමේ උපදෙස:",
    requiredTag: "අත්‍යවශ්‍යයි",
    optionalTag: "විකල්ප",
    backHome: "← මුල් පිටුව",
    nextVerify: "ඊළඟට: ආකෘතිය පරීක්ෂා කරන්න →",
    step2Badge: "පිටුව 2",
    sec2Title: "AI ආකෘති හා ලේඛන පරීක්ෂාව",
    selectedServiceLabel: "තෝරාගත් සේවාව:",
    changeService: "සේවාව වෙනස් කරන්න",
    noServicePicked: "තවමත් සේවාවක් තෝරා නැත",
    privacyNote:
      "තාවකාලික සැකසුම: ඔබ උඩුගත කරන ඡායාරූප පූර්ව පරීක්ෂාව සඳහා මතකයේ පමණක් සකසනු ලබන අතර කිසි විටෙකත් ස්ථිරව සුරැකෙන්නේ නැත. අවසාන අනුමැතිය රාජ්‍ය නිලධාරියා සතු වේ.",
    dropTitle: "ඡායාරූපය මෙහි ඇද දමන්න, නැතහොත් තේරීමට / කැමරාවට ක්ලික් කරන්න",
    dropSubtitle: "JPG, PNG, හෝ WEBP • උපරිම ප්‍රමාණය 5 MB",
    removePhoto: "ඡායාරූපය ඉවත් කරන්න",
    verifyBtn: "ආකෘතිය පරීක්ෂා කරන්න",
    verifyBtnBusy: "පරීක්ෂා කරමින්...",
    loadingTitle: "ඔබේ ලේඛනය විශ්ලේෂණය කරමින් පවතී...",
    loadingSubtitle:
      "පැහැදිලි බව, පුරවන ලද කොටු, අත්සන් සහ සේවා අවශ්‍යතා මතකයේ පරීක්ෂා කෙරේ.",
    verifyErrorTitle: "පූර්ව පරීක්ෂාව සම්පූර්ණ කළ නොහැකි විය",
    resultsHeading: "AI පරීක්ෂණ ප්‍රතිඵල",
    resultPlaceholder:
      "AI පරීක්ෂණ ප්‍රතිඵල බැලීමට ඉහතින් ඡායාරූපයක් උඩුගත කර පරීක්ෂා කරන්න.",
    listenGuidanceBtn: "උපදෙස් අසන්න",
    listenResultBtn: "ප්‍රතිඵල අසන්න",
    stopBtn: "නවත්වන්න",
    cardVerified: "තහවුරු වූ කරුණු",
    cardIssues: "අඩුපාඩු හෝ නිවැරදි කළ යුතු දේ",
    cardDocs: "රැගෙන යා යුතු අමතර ලේඛන",
    cardNext: "ඊළඟ පියවර සාරාංශය",
    emptyVerified: "පැහැදිලිව තහවුරු වූ කරුණු හඳුනා නොගැනුණි.",
    emptyIssues: "පෙනෙන ප්‍රධාන අඩුපාඩු හමු නොවීය.",
    emptyDocs: "අමතර ලේඛන අවශ්‍යතා සටහන් වී නොමැත.",
    statuses: {
      ready: "ඉදිරිපත් කිරීමට සූදානම්",
      needs_attention: "අවධානය යොමු කළ යුතුයි",
      unreadable: "ඡායාරූපය පැහැදිලි නැත",
    },
    backChecklist: "← ලේඛන පිරික්සුම",
    nextPrep: "ඊළඟට: කවුන්ටර හා ගමන් සූදානම →",
    step3Badge: "පිටුව 3",
    sec3Title: "කවුන්ටර සූදානම සහ ගමන් සැලසුම",
    goVerifyLink: "ආකෘති පරීක්ෂාව",
    readinessHeading: "නිලධාරී / කවුන්ටර සූදානම් සාරාංශය",
    readinessModeService: "සේවා පූර්ව සූදානම් ලැයිස්තුව",
    readinessVerifiedHeading: "තහවුරු වූ හා සූදානම් කරුණු",
    readinessFixHeading: "කවුන්ටරයට පෙර සකස් කළ යුතු හෝ රැගෙන යා යුතු දේ",
    readinessChecklistHeading: "පිටපත් / මුද්‍රණ ලේඛන ලැයිස්තුව",
    copySummary: "සාරාංශය පිටපත් කරන්න",
    copiedBtn: "පිටපත් විය!",
    copiedFeedback: "කවුන්ටර සූදානම් සාරාංශය Clipboard වෙත පිටපත් කරන ලදී.",
    copyFailed: "පිටපත් කිරීමට නොහැකි විය. කරුණාකර මුද්‍රණය භාවිතා කරන්න.",
    printChecklist: "ලැයිස්තුව මුද්‍රණය කරන්න",
    preCheckPendingNote:
      "AI ඡායාරූප පූර්ව පරීක්ෂාව තවමත් සිදු කර නොමැත — පහත ලේඛන ලැයිස්තුව අනුව සූදානම් වන්න.",
    readinessFooterDefault:
      "මෙය සූදානම් වීමේ මගපෙන්වීමක් පමණි. නිල වේලාවන්, ගාස්තු සහ අවසන් අනුමැතිය අදාළ රාජ්‍ය නිලධාරියාගෙන් තහවුරු කර ගන්න.",
    visitPrepHeading: "කාර්යාල ගමන් සැලසුම",
    visitPrepBadge: "සාමාන්‍ය මගපෙන්වීම",
    prepHoursLabel: "සාමාන්‍ය සේවා වේලාවන්",
    prepFeesLabel: "ගාස්තු සහ ගෙවීම් සටහන",
    prepExpectLabel: "කවුන්ටරයේදී බලාපොරොත්තු විය යුතු දේ",
    backVerify: "← ආකෘති පරීක්ෂාව වෙත",
    homeBtn: "මුල් පිටුව",
    footerDisclaimer:
      "SewaSahaya AI යනු පූර්ව සූදානම් සහායකයෙකු පමණි — අවසාන අනුමැතිය අදාළ ශ්‍රී ලංකා රාජ්‍ය නිලධාරියා සතු වේ. උඩුගත කරන ඡායාරූප මතකයේ පමණක් තාවකාලිකව සැකසෙන අතර ස්ථිරව සුරැකෙන්නේ නැත.",
    voiceUnsupportedTts: "මෙම බ්‍රව්සරය කටහඬ කියවීම සඳහා සහාය නොදක්වයි.",
    voiceMissingPack:
      "ඔබගේ උපාංගයේ සිංහල කටහඬ පැකේජයක් (Sinhala TTS) ස්ථාපනය කර නොමැති නිසා හඬ කියවීම ලබා ගත නොහැක.",
    voiceSearchUnsupported:
      "මෙම බ්‍රව්සරයේ හඬ සෙවීම සහාය නොදක්වයි. කරුණාකර ඉහත කොටුවේ ටයිප් කරන්න.",
    offlineError:
      "පසුබිම් සේවාදායකය (http://127.0.0.1:8000) සමඟ සම්බන්ධ විය නොහැක. FastAPI ක්‍රියාත්මක දැයි පරීක්ෂා කරන්න.",
    invalidTypeError:
      "වලංගු නොවන ගොනු වර්ගයකි. කරුණාකර JPG, PNG, හෝ WEBP ඡායාරූපයක් තෝරන්න.",
    invalidSizeError:
      "ඡායාරූපය 5 MB සීමාව ඉක්මවයි. කරුණාකර කුඩා ප්‍රමාණයේ ඡායාරූපයක් තෝරන්න.",
  },
  tamil: {
    brandSub: "இலங்கை அரச சேவை முன்னோட்ட சரிபார்ப்பு",
    navHome: "முகப்பு",
    navChecklist: "சரிபார்ப்புப் பட்டியல்",
    navVerify: "படிவச் சரிபார்ப்பு",
    navPrep: "கவுண்டர் தயாரிப்பு",
    privacyPill: "நிரந்தர சேமிப்பு இல்லை",
    heroTitle: "வரிசையில் நிற்கும் முன் உங்கள் அரச ஆவணங்களைச் சரியாகத் தயார் செய்யுங்கள்.",
    heroLead:
      "சிங்களம், தமிழ் அல்லது Singlish மொழியில் சேவைத் தேவைகளைப் பாருங்கள், AI மூலம் படிவங்களை முன்னோட்ட சரிபார்ப்பு செய்யுங்கள், மற்றும் கவுண்டர் சுருக்கத்தை அச்சிடுங்கள்.",
    heroCta: "சரிபார்ப்புப் பட்டியலில் தொடங்கு →",
    heroSecondaryCta: "AI படிவச் சரிபார்ப்பிற்குச் செல்",
    featuresHeading: "கருவிகளைத் திறக்கவும்",
    card1Badge: "பக்கம் 1",
    feat1Title: "ஸ்மார்ட் சரிபார்ப்புப் பட்டியல்",
    feat1Desc:
      "தமிழ், சிங்களம் அல்லது Singlish-இல் சேவையைத் தேடி தேவையான ஆவணங்கள் மற்றும் வழிமுறைகளைக் கேளுங்கள்.",
    card1Cta: "சரிபார்ப்புப் பட்டியலைத் திற →",
    card2Badge: "பக்கம் 2",
    feat2Title: "AI படிவம் & ஆவணச் சரிபார்ப்பு",
    feat2Desc:
      "விடுபட்ட கையொப்பங்கள், காலியான பகுதிகள் அல்லது தெளிவற்ற புகைப்படங்களை நினைவகத்தில் தற்காலிகமாகச் சரிபார்க்கவும்.",
    card2Cta: "படிவச் சரிபார்ப்பைத் திற →",
    card3Badge: "பக்கம் 3",
    feat3Title: "கவுண்டர் தயார்நிலை & வருகை வழிகாட்டி",
    feat3Desc:
      "நகலெடுக்க/அச்சிடக்கூடிய பட்டியலுடன் நேரங்கள், கட்டணங்கள் மற்றும் கவுண்டர் குறிப்புகளைப் பெறுங்கள்.",
    card3Cta: "வருகை வழிகாட்டியைத் திற →",
    howHeading: "நோக்கம் மற்றும் செயல்படும் விதம்",
    purposeText:
      "விடுபட்ட கையொப்பம், சான்றளிக்கப்படாத நகல்கள் அல்லது படிவ மொழி குழப்பத்தால் பல குடிமக்கள் அலுவலகங்களில் நேரத்தை இழக்கிறார்கள். SewaSahaya AI செல்லும் முன் சரியான தயாரிப்பிற்கு உதவுகிறது.",
    how1Title: "சேவையைக் கண்டறியவும்",
    how1Desc: "Singlish, தமிழ் அல்லது சிங்களத்தில் தேடி தேவையான ஆவணப் பட்டியலையும் குரல் வழிகாட்டலையும் பெறுங்கள்.",
    how2Title: "தற்காலிக AI சரிபார்ப்பு",
    how2Desc: "Gemini AI உங்கள் புகைப்படத்தை நினைவகத்தில் மட்டுமே ஆய்வு செய்கிறது — எப்போதும் சேமிக்கப்படாது.",
    how3Title: "தயாராகக் கவுண்டருக்குச் செல்லுங்கள்",
    how3Desc: "நேரங்கள் மற்றும் கட்டணக் குறிப்புகளைப் பார்த்து, கவுண்டர் சுருக்கத்தை நகலெடுத்து அல்லது அச்சிடுங்கள்.",
    step1Badge: "பக்கம் 1",
    sec1Title: "ஸ்மார்ட் சரிபார்ப்புப் பட்டியல் & சேவைத் தேடல்",
    allCategories: "அனைத்து சேவைகளும்",
    searchLabel: "உங்களுக்குத் தேவையான சேவையை எழுதுங்கள் அல்லது பேசுங்கள்",
    searchPlaceholder: "உ-ம்: aluth nic, பிறப்புச் சான்றிதழ், கிராம அலுவலர்...",
    findBtn: "கண்டறி",
    speakBtn: "பேசவும்",
    listeningBtn: "கேட்கிறது...",
    clarifyTitle: "பரிந்துரைக்கப்பட்ட சேவை",
    clarifySelect: "சேவையைத் தேர்ந்தெடு",
    clarifyDismiss: "மூடு",
    serviceLabel: "அரச சேவையைத் தேர்ந்தெடுக்கவும்",
    officeLabel: "தொடர்புடைய அலுவலகம்:",
    checklistHeading: "தேவையான ஆவணங்கள் பட்டியல்",
    stepsHeading: "படிப்படியான வழிகாட்டி",
    nextNoteLabel: "தயாரிப்பு குறிப்பு:",
    requiredTag: "கட்டாயம்",
    optionalTag: "விருப்பம்",
    backHome: "← முகப்பு",
    nextVerify: "அடுத்து: படிவத்தைச் சரிபார்க்கவும் →",
    step2Badge: "பக்கம் 2",
    sec2Title: "AI படிவம் & ஆவணச் சரிபார்ப்பு",
    selectedServiceLabel: "தேர்ந்தெடுத்த சேவை:",
    changeService: "சேவையை மாற்று",
    noServicePicked: "சேவை இன்னும் தேர்ந்தெடுக்கப்படவில்லை",
    privacyNote:
      "தற்காலிக செயலாக்கம்: உங்கள் புகைப்படம் நினைவகத்தில் மட்டுமே சரிபார்க்கப்படும்; ஒருபோதும் நிரந்தரமாகச் சேமிக்கப்படாது. இறுதி அனுமதி அரச அதிகாரிக்கே உரியது.",
    dropTitle: "புகைப்படத்தை இங்கே இழுத்து விடவும் அல்லது தேர்வு செய்ய கிளிக் செய்யவும்",
    dropSubtitle: "JPG, PNG, அல்லது WEBP • அதிகபட்சம் 5 MB",
    removePhoto: "புகைப்படத்தை நீக்கு",
    verifyBtn: "படிவத்தைச் சரிபார்",
    verifyBtnBusy: "சரிபார்க்கப்படுகிறது...",
    loadingTitle: "உங்கள் ஆவணம் ஆய்வு செய்யப்படுகிறது...",
    loadingSubtitle:
      "தெளிவு, நிரப்பப்பட்ட விவரங்கள், கையொப்பங்கள் மற்றும் சேவைத் தேவைகள் நினைவகத்தில் சரிபார்க்கப்படுகின்றன.",
    verifyErrorTitle: "முன்னோட்ட சரிபார்ப்பை முடிக்க முடியவில்லை",
    resultsHeading: "AI சரிபார்ப்பு முடிவுகள்",
    resultPlaceholder:
      "AI சரிபார்ப்பு முடிவுகளைக் காண மேலே புகைப்படத்தைப் பதிவேற்றிச் சரிபார்க்கவும்.",
    listenGuidanceBtn: "வழிகாட்டலைக் கேளுங்கள்",
    listenResultBtn: "முடிவைக் கேளுங்கள்",
    stopBtn: "நிறுத்து",
    cardVerified: "சரிபார்க்கப்பட்ட விவரங்கள்",
    cardIssues: "குறைபாடுகள் அல்லது திருத்த வேண்டியவை",
    cardDocs: "கொண்டு வர வேண்டிய துணை ஆவணங்கள்",
    cardNext: "அடுத்த படிகள் சுருக்கம்",
    emptyVerified: "தெளிவாக உறுதிப்படுத்தப்பட்ட விவரங்கள் எதுவும் கண்டறியப்படவில்லை.",
    emptyIssues: "முக்கிய குறைபாடுகள் எதுவும் கண்டறியப்படவில்லை.",
    emptyDocs: "கூடுதல் ஆவணக் குறிப்புகள் எதுவும் இல்லை.",
    statuses: {
      ready: "சமர்ப்பிக்கத் தயார்",
      needs_attention: "கவனம் தேவை",
      unreadable: "புகைப்படம் தெளிவாக இல்லை",
    },
    backChecklist: "← சரிபார்ப்புப் பட்டியல்",
    nextPrep: "அடுத்து: கவுண்டர் & வருகை தயாரிப்பு →",
    step3Badge: "பக்கம் 3",
    sec3Title: "கவுண்டர் தயார்நிலை & வருகை தயாரிப்பு",
    goVerifyLink: "படிவச் சரிபார்ப்பு",
    readinessHeading: "கவுண்டர் தயார்நிலைச் சுருக்கம்",
    readinessModeService: "சேவை தயாரிப்பு முறை",
    readinessVerifiedHeading: "உறுதிப்படுத்தப்பட்ட & தயாரானவை",
    readinessFixHeading: "கவுண்டருக்கு முன் சரிசெய்ய / கொண்டு வர வேண்டியவை",
    readinessChecklistHeading: "நகலெடுக்க / அச்சிடக்கூடிய பட்டியல்",
    copySummary: "சுருக்கத்தை நகலெடு",
    copiedBtn: "நகலெடுக்கப்பட்டது!",
    copiedFeedback: "கவுண்டர் தயார்நிலைச் சுருக்கம் கிளிப்போர்டுக்கு நகலெடுக்கப்பட்டது.",
    copyFailed: "நகலெடுக்க முடியவில்லை. தயவுசெய்து Print Checklist பயன்படுத்தவும்.",
    printChecklist: "பட்டியலை அச்சிடு",
    preCheckPendingNote:
      "AI புகைப்பட சரிபார்ப்பு இன்னும் செய்யப்படவில்லை — கீழே உள்ள பட்டியலின் படி தயாராகுங்கள்.",
    readinessFooterDefault:
      "இது தயாரிப்பு வழிகாட்டல் மட்டுமே. உத்தியோகபூர்வ நேரங்கள், கட்டணங்கள் மற்றும் இறுதி அனுமதியை தொடர்புடைய அரச அதிகாரியிடம் உறுதிப்படுத்தவும்.",
    visitPrepHeading: "வருகை தயாரிப்பு வழிகாட்டி",
    visitPrepBadge: "பொது வழிகாட்டல்",
    prepHoursLabel: "வழக்கமான சேவை நேரங்கள்",
    prepFeesLabel: "கட்டணம் மற்றும் செலுத்தும் குறிப்பு",
    prepExpectLabel: "கவுண்டரில் எதிர்பார்க்க வேண்டியவை",
    backVerify: "← படிவச் சரிபார்ப்பிற்குத் திரும்பு",
    homeBtn: "முகப்பு",
    footerDisclaimer:
      "SewaSahaya AI ஒரு தயாரிப்பு உதவியாளர் மட்டுமே — இறுதி அனுமதி அரச அதிகாரிக்கே உரியது. பதிவேற்றப்படும் புகைப்படங்கள் நினைவகத்தில் தற்காலிகமாக மட்டுமே செயலாக்கப்படும்.",
    voiceUnsupportedTts: "இந்த உலாவி குரல் வாசிப்பை ஆதரிக்கவில்லை.",
    voiceMissingPack:
      "உங்கள் சாதனத்தில் தமிழ் குரல் தொகுப்பு (Tamil TTS) நிறுவப்படாததால் குரல் வாசிப்பை இயக்க முடியவில்லை.",
    voiceSearchUnsupported:
      "இந்த உலாவியில் குரல் தேடல் ஆதரிக்கப்படவில்லை. மேலே உள்ள பெட்டியில் தட்டச்சு செய்யவும்.",
    offlineError:
      "பின்தள சேவையகத்துடன் (http://127.0.0.1:8000) இணைக்க முடியவில்லை. FastAPI இயங்குகிறதா எனச் சரிபார்க்கவும்.",
    invalidTypeError:
      "ஆதரிக்கப்படாத கோப்பு வகை. JPG, PNG, அல்லது WEBP புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.",
    invalidSizeError:
      "புகைப்படம் 5 MB அளவை விட அதிகமாக உள்ளது. சிறிய புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.",
  },
  singlish: {
    brandSub: "Sri Lanka Civic Pre-Check",
    navHome: "Home",
    navChecklist: "Smart Checklist",
    navVerify: "Form Check",
    navPrep: "Visit & Counter Prep",
    privacyPill: "No Permanent Storage",
    heroTitle: "Prepare your government documents right, before you wait in line.",
    heroLead:
      "SewaSahaya AI helps Sri Lankan citizens check service checklists in Sinhala, Tamil, or Singlish, pre-verify form photos with AI, and prepare a counter-ready summary before visiting an office.",
    heroCta: "Start with Smart Checklist →",
    heroSecondaryCta: "Jump to AI Form Check",
    featuresHeading: "Explore Tools",
    card1Badge: "Page 1",
    feat1Title: "Smart Checklist & Service Finder",
    feat1Desc:
      "Search in English, Sinhala, Tamil, or Singlish, clarify what service you need, and listen to required documents & steps.",
    card1Cta: "Open Smart Checklist →",
    card2Badge: "Page 2",
    feat2Title: "AI Form & Document Verification",
    feat2Desc:
      "Upload a photo of your form or document to catch missing signatures, fields, or unclear text privately in memory.",
    card2Cta: "Open Form Check →",
    card3Badge: "Page 3",
    feat3Title: "Counter Readiness & Visit Prep",
    feat3Desc:
      "Copy or print your counter readiness checklist alongside indicative visiting hours, fee notes, and counter tips.",
    card3Cta: "Open Visit & Counter Prep →",
    howHeading: "Purpose & How SewaSahaya AI Works",
    purposeText:
      "Many citizens lose an entire morning at government offices due to one missing signature, an uncertified copy, or confusion over Sinhala/Tamil form fields. SewaSahaya AI gives a calm, multilingual pre-check before you travel.",
    how1Title: "Find Your Service",
    how1Desc:
      "Pick a service or type in everyday Singlish/Tamil/Sinhala to get the exact document checklist and voice read-aloud.",
    how2Title: "Transient AI Pre-Check",
    how2Desc:
      "Gemini AI inspects your form photo strictly in memory—never saved to disk or a database—and highlights anything missing.",
    how3Title: "Visit Counter Prepared",
    how3Desc:
      "Review indicative hours and fee notes, then copy or print your Counter Readiness Summary to carry with your originals.",
    step1Badge: "Page 1",
    sec1Title: "Smart Checklist & Service Finder",
    allCategories: "All Services",
    searchLabel: "Describe what you need (English, Sinhala, Tamil, or Singlish)",
    searchPlaceholder: "e.g. aluth nic ganna, birth certificate copy, grama niladhari...",
    findBtn: "Find",
    speakBtn: "Speak",
    listeningBtn: "Listening...",
    clarifyTitle: "Suggested Service",
    clarifySelect: "Select Service",
    clarifyDismiss: "Dismiss",
    serviceLabel: "Choose Government Service",
    officeLabel: "Relevant Office:",
    checklistHeading: "Required Documents Checklist",
    stepsHeading: "Step-by-Step Guide",
    nextNoteLabel: "Preparation Tip:",
    requiredTag: "Required",
    optionalTag: "Optional",
    backHome: "← Home",
    nextVerify: "Next: Verify Your Form →",
    step2Badge: "Page 2",
    sec2Title: "AI Form & Document Verification",
    selectedServiceLabel: "Selected Service:",
    changeService: "Change Service",
    noServicePicked: "No service selected yet",
    privacyNote:
      "Transient Processing: Your photo is checked in memory only and is never saved permanently to disk or a database. SewaSahaya AI gives preparation guidance only — final approval rests with the government officer.",
    dropTitle: "Drag & drop a photo here, or click to choose / take a photo",
    dropSubtitle: "JPG, PNG, or WEBP • Max 5 MB",
    removePhoto: "Remove photo",
    verifyBtn: "Verify Form",
    verifyBtnBusy: "Verifying with Gemini AI...",
    loadingTitle: "Analyzing your document...",
    loadingSubtitle:
      "Checking clarity, filled fields, signatures, and service requirements in memory.",
    verifyErrorTitle: "Pre-check could not be completed",
    resultsHeading: "AI Verification Findings",
    resultPlaceholder:
      "Upload a photo above and click Verify Form to view AI verification findings here.",
    listenGuidanceBtn: "Listen to Guidance",
    listenResultBtn: "Listen to Result",
    stopBtn: "Stop Audio",
    cardVerified: "Verified Items",
    cardIssues: "Missing or Incorrect Items",
    cardDocs: "Required Supporting Documents",
    cardNext: "Next Steps Summary",
    emptyVerified: "No clearly verified fields detected in this image.",
    emptyIssues: "No obvious missing fields or issues spotted.",
    emptyDocs: "No extra supporting document reminders returned.",
    statuses: {
      ready: "Ready to Submit",
      needs_attention: "Needs Attention",
      unreadable: "Unreadable Image",
    },
    backChecklist: "← Smart Checklist",
    nextPrep: "Next: Counter Readiness & Visit Prep →",
    step3Badge: "Page 3",
    sec3Title: "Counter Readiness & Visit Prep",
    goVerifyLink: "Form Check",
    readinessHeading: "Counter Readiness Summary",
    readinessModeService: "Service Prep Mode",
    readinessVerifiedHeading: "Verified & Ready",
    readinessFixHeading: "Must Fix or Bring Before Counter",
    readinessChecklistHeading: "Copyable / Printable Checklist",
    copySummary: "Copy Summary",
    copiedBtn: "Copied!",
    copiedFeedback: "Counter Readiness Summary copied to your clipboard.",
    copyFailed: "Could not copy automatically. Please use Print Checklist instead.",
    printChecklist: "Print Checklist",
    preCheckPendingNote:
      "Photo pre-check not run yet — review this service checklist and Visit Prep Planner before visiting.",
    readinessFooterDefault:
      "Preparation guidance only. Official hours, fees, and final officer requirements should always be confirmed with the relevant government office.",
    visitPrepHeading: "Visit Prep Planner",
    visitPrepBadge: "Indicative Guide",
    prepHoursLabel: "Typical Visiting Hours",
    prepFeesLabel: "Fees & Payment Note",
    prepExpectLabel: "What to Expect at the Counter",
    backVerify: "← Back to Form Check",
    homeBtn: "Home",
    footerDisclaimer:
      "SewaSahaya AI is an unofficial preparation assistant only — final approval rests with the relevant Sri Lankan government officer. Uploaded photos are processed transiently in memory and never permanently stored.",
    voiceUnsupportedTts: "Your browser does not support voice read-aloud (Speech Synthesis).",
    voiceMissingPack:
      "No compatible voice pack was found on this browser/device. Try Edge or Chrome with system voice packs installed.",
    voiceSearchUnsupported:
      "Voice search is not supported in this browser. Please type in the search box instead.",
    offlineError:
      "Could not reach the backend at http://127.0.0.1:8000. Start the FastAPI server and click Retry Connection.",
    invalidTypeError:
      "Unsupported file type. Please choose a JPG, PNG, or WEBP image.",
    invalidSizeError:
      "Image exceeds the 5 MB limit. Please upload a smaller photo.",
  },
};

const SERVICE_KEYWORDS = {
  "nic-application": [
    "nic",
    "id",
    "identity",
    "national",
    "handunumpat",
    "hadunumpat",
    "jathika",
    "aluth",
    "renew",
    "nathi",
    "drp",
    "හැඳුනුම්පත",
    "ජාතික",
    "அடையாள",
  ],
  "birth-certificate-copy": [
    "birth",
    "certificate",
    "uppenna",
    "uppanna",
    "b63",
    "registrar",
    "pirappu",
    "උප්පැන්න",
    "பிறப்பு",
  ],
  "gn-residence-certificate": [
    "grama",
    "niladhari",
    "gn",
    "residence",
    "character",
    "padinchi",
    "charitha",
    "gam",
    "ග්‍රාම",
    "පදිංචි",
    "கிராம",
    "வதிவிட",
  ],
};

const state = {
  currentRoute: "home",
  services: [],
  filteredServices: [],
  selectedCategory: "all",
  selectedLanguage: "singlish",
  selectedServiceId: "",
  suggestedServiceId: "",
  clarificationMessage: "",
  clarifyEndpointAvailable: true,
  selectedFile: null,
  previewObjectUrl: null,
  lastVerificationResult: null,
  currentReadinessPlainText: "",
  copyFeedbackTimer: null,
  activeSpeechTarget: null, // "service" | "result" | null
  recognition: null,
  isListening: false,
};

// DOM References
const pageSections = document.querySelectorAll(".app-page");
const navLinks = document.querySelectorAll(".main-nav .nav-link");
const langButtons = document.querySelectorAll(".lang-btn");
const apiStatusEl = document.getElementById("api-status");

const categoryPillsEl = document.getElementById("category-pills");
const serviceSearchInput = document.getElementById("service-search");
const clarifyBtn = document.getElementById("clarify-btn");
const voiceSearchBtn = document.getElementById("voice-search-btn");
const voiceSearchLabel = document.getElementById("voice-search-label");
const voiceSearchStatus = document.getElementById("voice-search-status");

const clarifyBanner = document.getElementById("clarify-banner");
const clarifyTitle = document.getElementById("clarify-title");
const clarifyMessage = document.getElementById("clarify-message");
const clarifySelectBtn = document.getElementById("clarify-select-btn");
const clarifyDismissBtn = document.getElementById("clarify-dismiss-btn");

const serviceSelect = document.getElementById("service-select");
const servicesErrorBox = document.getElementById("services-error-box");
const servicesErrorText = document.getElementById("services-error-text");
const retryServicesBtn = document.getElementById("retry-services-btn");

const serviceDetailsEl = document.getElementById("service-details");
const serviceCategoryEl = document.getElementById("service-category");
const serviceTitleDisplayEl = document.getElementById("service-title-display");
const serviceSummaryEl = document.getElementById("service-summary");
const serviceOfficeEl = document.getElementById("service-office-text");
const checklistEl = document.getElementById("checklist-items");
const serviceStepsEl = document.getElementById("service-steps");
const serviceNextStepsEl = document.getElementById("service-next-steps");

const listenServiceBtn = document.getElementById("listen-service-btn");
const serviceVoiceNotice = document.getElementById("service-voice-notice");

const verifyServiceNameEl = document.getElementById("verify-service-name");
const prepServiceNameEl = document.getElementById("prep-service-name");

const verifyForm = document.getElementById("verify-form");
const dropZone = document.getElementById("drop-zone");
const documentInput = document.getElementById("document-input");
const fileErrorEl = document.getElementById("file-error");
const imagePreviewWrap = document.getElementById("image-preview-wrap");
const imagePreview = document.getElementById("image-preview");
const fileMetaEl = document.getElementById("file-meta");
const clearFileBtn = document.getElementById("clear-file-btn");
const verifyBtn = document.getElementById("verify-btn");
const verifyBtnText = document.getElementById("verify-btn-text");

const loadingPanel = document.getElementById("loading-panel");
const verifyErrorBox = document.getElementById("verify-error-box");
const verifyErrorText = document.getElementById("verify-error-text");

const resultPlaceholder = document.getElementById("result-placeholder");
const resultContainer = document.getElementById("result-container");
const listenResultBtn = document.getElementById("listen-result-btn");
const resultVoiceNotice = document.getElementById("result-voice-notice");
const statusBanner = document.getElementById("status-banner");
const resultStatusBadge = document.getElementById("result-status-badge");
const resultConfidenceNote = document.getElementById("result-confidence-note");
const verifiedItemsList = document.getElementById("verified-items-list");
const issuesItemsList = document.getElementById("issues-items-list");
const supportingDocsList = document.getElementById("supporting-docs-list");
const nextStepsSummaryText = document.getElementById("next-steps-summary-text");
const resultDisclaimerText = document.getElementById("result-disclaimer-text");

const readinessSection = document.getElementById("readiness-section");
const readinessModePill = document.getElementById("readiness-mode-pill");
const readinessSubtitle = document.getElementById("readiness-subtitle");
const copySummaryBtn = document.getElementById("copy-summary-btn");
const copySummaryLabel = document.getElementById("copy-summary-label");
const printChecklistBtn = document.getElementById("print-checklist-btn");
const printChecklistLabel = document.getElementById("print-checklist-label");
const copyFeedbackEl = document.getElementById("copy-feedback");
const readinessVerifiedList = document.getElementById("readiness-verified-list");
const readinessFixList = document.getElementById("readiness-fix-list");
const readinessChecklistList = document.getElementById("readiness-checklist-list");
const readinessFooterNote = document.getElementById("readiness-footer-note");

const visitPrepCard = document.getElementById("visit-prep-card");
const visitPrepHoursEl = document.getElementById("visit-prep-hours");
const visitPrepFeesEl = document.getElementById("visit-prep-fees");
const visitPrepExpectList = document.getElementById("visit-prep-expect-list");
const visitPrepDisclaimerEl = document.getElementById("visit-prep-disclaimer");
const prepOfflineNote = document.getElementById("prep-offline-note");

function getCopy() {
  return UI_COPY[state.selectedLanguage] || UI_COPY.singlish;
}

function getLocalizedText(textMap, lang = state.selectedLanguage) {
  if (!textMap || typeof textMap !== "object") return "";
  return textMap[lang] || textMap.singlish || Object.values(textMap)[0] || "";
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

/* ---------------- Hash Router ---------------- */

function parseRouteFromHash() {
  const raw = (window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
  return VALID_ROUTES.has(raw) ? raw : "home";
}

function renderActiveRoute(route, shouldScroll = false) {
  const activeRoute = VALID_ROUTES.has(route) ? route : "home";
  state.currentRoute = activeRoute;

  stopSpeech();

  pageSections.forEach((section) => {
    const isMatch = section.dataset.page === activeRoute;
    section.hidden = !isMatch;
  });

  navLinks.forEach((link) => {
    const isMatch = link.dataset.route === activeRoute;
    link.classList.toggle("active", isMatch);
    if (isMatch) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (shouldScroll) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

/* ---------------- Localization ---------------- */

function applyLocalizedStaticUI() {
  const copy = getCopy();
  document.documentElement.lang =
    state.selectedLanguage === "sinhala"
      ? "si"
      : state.selectedLanguage === "tamil"
        ? "ta"
        : "en";

  setText("ui-brand-sub", copy.brandSub);
  setText("nav-home", copy.navHome);
  setText("nav-checklist", copy.navChecklist);
  setText("nav-verify", copy.navVerify);
  setText("nav-prep", copy.navPrep);
  setText("foot-home", copy.navHome);
  setText("foot-checklist", copy.navChecklist);
  setText("foot-verify", copy.navVerify);
  setText("foot-prep", copy.navPrep);

  setText("ui-privacy-pill", copy.privacyPill);
  setText("ui-hero-title", copy.heroTitle);
  setText("ui-hero-lead", copy.heroLead);
  setText("ui-hero-cta", copy.heroCta);
  setText("ui-hero-secondary-cta", copy.heroSecondaryCta);

  setText("ui-features-heading", copy.featuresHeading);
  setText("ui-card1-badge", copy.card1Badge);
  setText("ui-feat1-title", copy.feat1Title);
  setText("ui-feat1-desc", copy.feat1Desc);
  setText("ui-card1-cta", copy.card1Cta);

  setText("ui-card2-badge", copy.card2Badge);
  setText("ui-feat2-title", copy.feat2Title);
  setText("ui-feat2-desc", copy.feat2Desc);
  setText("ui-card2-cta", copy.card2Cta);

  setText("ui-card3-badge", copy.card3Badge);
  setText("ui-feat3-title", copy.feat3Title);
  setText("ui-feat3-desc", copy.feat3Desc);
  setText("ui-card3-cta", copy.card3Cta);

  setText("ui-how-heading", copy.howHeading);
  setText("ui-purpose-text", copy.purposeText);
  setText("ui-how1-title", copy.how1Title);
  setText("ui-how1-desc", copy.how1Desc);
  setText("ui-how2-title", copy.how2Title);
  setText("ui-how2-desc", copy.how2Desc);
  setText("ui-how3-title", copy.how3Title);
  setText("ui-how3-desc", copy.how3Desc);

  setText("ui-step1-badge", copy.step1Badge);
  setText("ui-sec1-title", copy.sec1Title);
  setText("ui-search-label", copy.searchLabel);
  serviceSearchInput.placeholder = copy.searchPlaceholder;
  setText("ui-find-btn", copy.findBtn);
  voiceSearchLabel.textContent = state.isListening ? copy.listeningBtn : copy.speakBtn;
  clarifyTitle.textContent = copy.clarifyTitle;
  clarifySelectBtn.textContent = copy.clarifySelect;
  clarifyDismissBtn.textContent = copy.clarifyDismiss;
  setText("ui-service-label", copy.serviceLabel);
  setText("ui-office-label", copy.officeLabel);
  setText("ui-checklist-heading", copy.checklistHeading);
  setText("ui-steps-heading", copy.stepsHeading);
  setText("ui-next-note-label", copy.nextNoteLabel);
  setText("ui-back-home-1", copy.backHome);
  setText("ui-next-verify", copy.nextVerify);

  setText("ui-step2-badge", copy.step2Badge);
  setText("ui-sec2-title", copy.sec2Title);
  setText("ui-selected-service-label", copy.selectedServiceLabel);
  setText("ui-change-service-1", copy.changeService);
  setText("ui-privacy-note", copy.privacyNote);
  setText("ui-drop-title", copy.dropTitle);
  setText("ui-drop-subtitle", copy.dropSubtitle);
  clearFileBtn.textContent = copy.removePhoto;
  verifyBtnText.textContent = copy.verifyBtn;
  setText("ui-loading-title", copy.loadingTitle);
  setText("ui-loading-subtitle", copy.loadingSubtitle);
  setText("ui-verify-error-title", copy.verifyErrorTitle);
  setText("ui-results-heading", copy.resultsHeading);
  setText("result-placeholder", copy.resultPlaceholder);
  setText("ui-card-verified", copy.cardVerified);
  setText("ui-card-issues", copy.cardIssues);
  setText("ui-card-docs", copy.cardDocs);
  setText("ui-card-next", copy.cardNext);
  setText("ui-back-checklist", copy.backChecklist);
  setText("ui-next-prep", copy.nextPrep);

  setText("ui-step3-badge", copy.step3Badge);
  setText("ui-sec3-title", copy.sec3Title);
  setText("ui-prep-service-label", copy.selectedServiceLabel);
  setText("ui-change-service-2", copy.changeService);
  setText("ui-go-verify-2", copy.goVerifyLink);
  setText("ui-readiness-heading", copy.readinessHeading);
  setText("ui-readiness-verified-heading", copy.readinessVerifiedHeading);
  setText("ui-readiness-fix-heading", copy.readinessFixHeading);
  setText("ui-readiness-checklist-heading", copy.readinessChecklistHeading);
  copySummaryLabel.textContent = copy.copySummary;
  printChecklistLabel.textContent = copy.printChecklist;
  setText("ui-visit-prep-heading", copy.visitPrepHeading);
  setText("ui-visit-prep-badge", copy.visitPrepBadge);
  setText("ui-prep-hours-label", copy.prepHoursLabel);
  setText("ui-prep-fees-label", copy.prepFeesLabel);
  setText("ui-prep-expect-label", copy.prepExpectLabel);
  setText("ui-back-verify", copy.backVerify);
  setText("ui-back-home-3", copy.homeBtn);

  setText("ui-footer", copy.footerDisclaimer);

  renderCategoryPills();
  updateVoiceButtonUI();
  updateServiceContextPills();
}

/* ---------------- Backend Loading & Service Logic ---------------- */

async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    apiStatusEl.textContent = data.gemini_configured
      ? "Backend Online • Gemini Ready"
      : "Backend Online • Key Needed";
    apiStatusEl.className = "status-pill online";
  } catch {
    apiStatusEl.textContent = "Backend Offline";
    apiStatusEl.className = "status-pill offline";
  }
}

async function loadServices() {
  servicesErrorBox.hidden = true;
  serviceSelect.disabled = true;

  try {
    const response = await fetch(`${API_BASE_URL}/api/services`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    state.services = Array.isArray(data.services) ? data.services : [];

    if (state.services.length === 0) {
      throw new Error("No services returned from backend.");
    }

    state.filteredServices = [...state.services];
    if (!state.selectedServiceId) {
      state.selectedServiceId = state.services[0].id;
    }

    prepOfflineNote.hidden = true;
    renderCategoryPills();
    applyServiceFilters();
    serviceSelect.disabled = false;
    listenServiceBtn.disabled = false;
    updateVerifyButtonState();
  } catch (error) {
    state.services = [];
    state.filteredServices = [];
    serviceSelect.innerHTML = '<option value="">Backend unavailable</option>';
    serviceSelect.disabled = true;
    serviceDetailsEl.hidden = true;
    visitPrepCard.hidden = true;
    readinessSection.hidden = true;
    prepOfflineNote.hidden = false;
    listenServiceBtn.disabled = true;
    servicesErrorText.textContent = `${getCopy().offlineError} (${error.message})`;
    servicesErrorBox.hidden = false;
    updateServiceContextPills();
    updateVerifyButtonState();
  }
}

function updateServiceContextPills() {
  const copy = getCopy();
  const activeService = state.services.find((s) => s.id === state.selectedServiceId);
  const label = activeService ? getLocalizedText(activeService.title) : copy.noServicePicked;
  verifyServiceNameEl.textContent = label;
  prepServiceNameEl.textContent = label;
}

function renderCategoryPills() {
  const copy = getCopy();
  const categories = Array.from(
    new Set(state.services.map((s) => s.category).filter(Boolean))
  );

  categoryPillsEl.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = `cat-pill${state.selectedCategory === "all" ? " active" : ""}`;
  allBtn.dataset.category = "all";
  allBtn.textContent = copy.allCategories;
  categoryPillsEl.appendChild(allBtn);

  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-pill${state.selectedCategory === category ? " active" : ""}`;
    btn.dataset.category = category;
    btn.textContent = category;
    categoryPillsEl.appendChild(btn);
  });
}

function scoreServiceMatch(service, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 0;

  const haystack = [
    service.id,
    service.category,
    ...Object.values(service.title || {}),
    ...Object.values(service.summary || {}),
    ...(SERVICE_KEYWORDS[service.id] || []),
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  terms.forEach((term) => {
    if (haystack.includes(term)) score += 1;
  });
  return score;
}

function applyServiceFilters() {
  const query = serviceSearchInput.value.trim();

  state.filteredServices = state.services.filter((service) => {
    const matchesCategory =
      state.selectedCategory === "all" ||
      service.category === state.selectedCategory;
    if (!matchesCategory) return false;
    if (!query) return true;
    return scoreServiceMatch(service, query) > 0;
  });

  if (state.filteredServices.length > 0) {
    const stillVisible = state.filteredServices.some(
      (s) => s.id === state.selectedServiceId
    );
    if (!stillVisible) {
      state.selectedServiceId = state.filteredServices[0].id;
    }
  }

  renderServiceOptions();
  renderSelectedService();
  updateVerifyButtonState();
}

function showClarificationBanner(serviceId, messageText) {
  const service = state.services.find((s) => s.id === serviceId);
  if (!service) return;

  state.suggestedServiceId = serviceId;
  state.clarificationMessage = messageText || "";
  const serviceTitle = getLocalizedText(service.title);
  clarifyMessage.textContent =
    messageText || `"${serviceTitle}" (${service.category}) matches your request.`;
  clarifyBanner.hidden = false;
}

function hideClarificationBanner() {
  state.suggestedServiceId = "";
  state.clarificationMessage = "";
  clarifyBanner.hidden = true;
}

async function runIntentClarification() {
  const query = serviceSearchInput.value.trim();
  if (!query || state.services.length === 0) {
    hideClarificationBanner();
    return;
  }

  if (state.clarifyEndpointAvailable) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/clarify-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          language: state.selectedLanguage,
        }),
      });

      if (response.status === 404) {
        state.clarifyEndpointAvailable = false;
      } else if (response.ok) {
        const data = await response.json();
        const matchedId = data.suggested_service_id || data.service_id;
        if (matchedId) {
          showClarificationBanner(
            matchedId,
            data.clarification_message || data.message || data.reason
          );
          return;
        }
      }
    } catch {
      // Fallback cleanly to local matcher below.
    }
  }

  let bestService = null;
  let bestScore = 0;
  state.services.forEach((service) => {
    const score = scoreServiceMatch(service, query);
    if (score > bestScore) {
      bestScore = score;
      bestService = service;
    }
  });

  if (bestService && bestScore > 0) {
    showClarificationBanner(bestService.id, "");
  } else {
    hideClarificationBanner();
  }
}

function renderServiceOptions() {
  serviceSelect.innerHTML = "";

  if (state.filteredServices.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No matching services found";
    serviceSelect.appendChild(option);
    serviceSelect.disabled = true;
    return;
  }

  serviceSelect.disabled = state.services.length === 0;
  state.filteredServices.forEach((service) => {
    const option = document.createElement("option");
    option.value = service.id;
    option.textContent = getLocalizedText(service.title);
    if (service.id === state.selectedServiceId) {
      option.selected = true;
    }
    serviceSelect.appendChild(option);
  });
}

function renderSelectedService() {
  const copy = getCopy();
  const service =
    state.filteredServices.find((s) => s.id === state.selectedServiceId) ||
    state.services.find((s) => s.id === state.selectedServiceId);

  updateServiceContextPills();

  if (!service) {
    serviceDetailsEl.hidden = true;
    visitPrepCard.hidden = true;
    readinessSection.hidden = true;
    listenServiceBtn.disabled = true;
    return;
  }

  listenServiceBtn.disabled = false;
  serviceCategoryEl.textContent = service.category || "Government Service";
  serviceTitleDisplayEl.textContent = getLocalizedText(service.title);
  serviceSummaryEl.textContent = getLocalizedText(service.summary);
  serviceOfficeEl.textContent = getLocalizedText(service.office);
  serviceNextStepsEl.textContent = getLocalizedText(service.next_steps);

  checklistEl.innerHTML = "";
  (service.checklist || []).forEach((item) => {
    const li = document.createElement("li");

    const labelSpan = document.createElement("span");
    labelSpan.textContent = getLocalizedText(item.label);

    const tagSpan = document.createElement("span");
    tagSpan.className = item.required ? "tag tag-required" : "tag tag-optional";
    tagSpan.textContent = item.required ? copy.requiredTag : copy.optionalTag;

    li.appendChild(labelSpan);
    li.appendChild(tagSpan);
    checklistEl.appendChild(li);
  });

  serviceStepsEl.innerHTML = "";
  const localizedSteps =
    (service.steps &&
      (service.steps[state.selectedLanguage] || service.steps.singlish)) ||
    [];
  localizedSteps.forEach((stepText) => {
    const li = document.createElement("li");
    li.textContent = stepText;
    serviceStepsEl.appendChild(li);
  });

  renderVisitPrepPlanner(service);
  renderReadinessSection(service, state.lastVerificationResult);

  serviceDetailsEl.hidden = false;
}

function renderVisitPrepPlanner(service) {
  const prep = service.visit_prep;
  if (!prep || (!prep.typical_hours && !prep.fee_note)) {
    visitPrepCard.hidden = true;
    return;
  }

  visitPrepHoursEl.textContent = getLocalizedText(prep.typical_hours);
  visitPrepFeesEl.textContent = getLocalizedText(prep.fee_note);
  visitPrepDisclaimerEl.textContent = getLocalizedText(prep.disclaimer);

  visitPrepExpectList.innerHTML = "";
  const expectItems =
    (prep.what_to_expect &&
      (prep.what_to_expect[state.selectedLanguage] ||
        prep.what_to_expect.singlish)) ||
    [];
  expectItems.forEach((tip) => {
    const li = document.createElement("li");
    li.textContent = tip;
    visitPrepExpectList.appendChild(li);
  });

  visitPrepCard.hidden = false;
}

function buildServiceLevelSummaryText(service, checklistRows) {
  const copy = getCopy();
  const title = getLocalizedText(service.title);
  const office = getLocalizedText(service.office);
  const prep = service.visit_prep || {};
  const hours = getLocalizedText(prep.typical_hours);
  const fees = getLocalizedText(prep.fee_note);

  const lines = [
    `${copy.readinessHeading} — ${title}`,
    `${copy.selectedServiceLabel} ${title}`,
    `${copy.officeLabel} ${office}`,
    "",
    `${copy.readinessChecklistHeading}:`,
    ...checklistRows.map((row) => `  ${row}`),
  ];

  if (hours) lines.push("", `${copy.prepHoursLabel}: ${hours}`);
  if (fees) lines.push(`${copy.prepFeesLabel}: ${fees}`);
  lines.push("", copy.readinessFooterDefault);
  return lines.join("\n");
}

function renderPrintableChecklistRows(rows) {
  readinessChecklistList.innerHTML = "";
  rows.forEach((row) => {
    const li = document.createElement("li");
    const box = document.createElement("span");
    box.className = "print-box";
    box.setAttribute("aria-hidden", "true");
    box.textContent = "☐";

    const textSpan = document.createElement("span");
    textSpan.textContent = row.replace(/^\[ \]\s*/, "");

    li.appendChild(box);
    li.appendChild(textSpan);
    readinessChecklistList.appendChild(li);
  });
}

function renderReadinessSection(service, verificationData) {
  if (!service) {
    readinessSection.hidden = true;
    return;
  }

  const copy = getCopy();
  const serviceTitle = getLocalizedText(service.title);
  const officeName = getLocalizedText(service.office);
  const hasMatchingVerification =
    verificationData &&
    verificationData.service_id === service.id &&
    verificationData.counter_readiness_summary;

  if (hasMatchingVerification) {
    const summary = verificationData.counter_readiness_summary;
    const statusKey = ["ready", "needs_attention", "unreadable"].includes(
      verificationData.overall_status
    )
      ? verificationData.overall_status
      : "unreadable";

    readinessModePill.className = `readiness-mode-pill status-${statusKey}`;
    readinessModePill.textContent = summary.status_label || copy.statuses[statusKey];
    readinessSubtitle.textContent = `${serviceTitle} • ${officeName}`;

    renderResultList(
      readinessVerifiedList,
      summary.verified_and_ready,
      "✓",
      "icon-ok",
      copy.emptyVerified
    );
    renderResultList(
      readinessFixList,
      summary.must_fix_or_bring,
      "!",
      "icon-warn",
      copy.emptyIssues
    );
    renderPrintableChecklistRows(summary.printable_checklist || []);
    readinessFooterNote.textContent =
      verificationData.disclaimer || copy.readinessFooterDefault;
    state.currentReadinessPlainText = summary.plain_text || "";
  } else {
    const checklistRows = (service.checklist || []).map((item) => {
      const label = getLocalizedText(item.label);
      const tag = item.required ? copy.requiredTag : copy.optionalTag;
      return `[ ] ${label} (${tag})`;
    });

    readinessModePill.className = "readiness-mode-pill";
    readinessModePill.textContent = copy.readinessModeService;
    readinessSubtitle.textContent = `${serviceTitle} • ${officeName}`;

    renderResultList(
      readinessVerifiedList,
      [],
      "✓",
      "icon-ok",
      copy.preCheckPendingNote
    );
    renderResultList(
      readinessFixList,
      (service.checklist || [])
        .filter((item) => item.required)
        .map((item) => getLocalizedText(item.label)),
      "•",
      "icon-doc",
      copy.emptyDocs
    );
    renderPrintableChecklistRows(checklistRows);
    readinessFooterNote.textContent = copy.readinessFooterDefault;
    state.currentReadinessPlainText = buildServiceLevelSummaryText(
      service,
      checklistRows
    );
  }

  readinessSection.hidden = false;
}

/* ---------------- File Upload & Verification ---------------- */

function updateVerifyButtonState() {
  verifyBtn.disabled = !(
    state.selectedFile &&
    state.selectedServiceId &&
    state.services.length > 0
  );
}

function clearSelectedFile() {
  state.selectedFile = null;
  documentInput.value = "";
  if (state.previewObjectUrl) {
    URL.revokeObjectURL(state.previewObjectUrl);
    state.previewObjectUrl = null;
  }
  imagePreview.removeAttribute("src");
  imagePreviewWrap.hidden = true;
  fileErrorEl.hidden = true;
  fileMetaEl.textContent = "";
  updateVerifyButtonState();
}

function handleChosenFile(file) {
  fileErrorEl.hidden = true;
  const copy = getCopy();

  if (!file) {
    clearSelectedFile();
    return;
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    clearSelectedFile();
    fileErrorEl.textContent = copy.invalidTypeError;
    fileErrorEl.hidden = false;
    return;
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    clearSelectedFile();
    fileErrorEl.textContent = copy.invalidSizeError;
    fileErrorEl.hidden = false;
    return;
  }

  if (state.previewObjectUrl) {
    URL.revokeObjectURL(state.previewObjectUrl);
  }
  state.selectedFile = file;
  state.previewObjectUrl = URL.createObjectURL(file);
  imagePreview.src = state.previewObjectUrl;
  imagePreviewWrap.hidden = false;

  const sizeLabel =
    file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${(file.size / 1024).toFixed(1)} KB`;
  fileMetaEl.textContent = `${file.name} (${sizeLabel})`;
  updateVerifyButtonState();
}

function renderResultList(listEl, items, iconText, iconClass, emptyText) {
  listEl.innerHTML = "";

  if (!Array.isArray(items) || items.length === 0) {
    const li = document.createElement("li");
    li.className = "empty-list-note";
    li.textContent = emptyText;
    listEl.appendChild(li);
    return;
  }

  items.forEach((item) => {
    const li = document.createElement("li");
    const iconSpan = document.createElement("span");
    iconSpan.className = `item-icon ${iconClass}`;
    iconSpan.setAttribute("aria-hidden", "true");
    iconSpan.textContent = iconText;

    const textSpan = document.createElement("span");
    textSpan.textContent = item;

    li.appendChild(iconSpan);
    li.appendChild(textSpan);
    listEl.appendChild(li);
  });
}

function renderVerificationResult(data) {
  const copy = getCopy();
  state.lastVerificationResult = data;

  const statusKey = ["ready", "needs_attention", "unreadable"].includes(
    data.overall_status
  )
    ? data.overall_status
    : "unreadable";

  statusBanner.className = `status-banner status-${statusKey}`;
  resultStatusBadge.textContent = copy.statuses[statusKey];
  resultConfidenceNote.textContent = data.confidence_note || "";

  renderResultList(
    verifiedItemsList,
    data.verified_items,
    "✓",
    "icon-ok",
    copy.emptyVerified
  );
  renderResultList(
    issuesItemsList,
    data.missing_or_incorrect_items,
    "!",
    "icon-warn",
    copy.emptyIssues
  );
  renderResultList(
    supportingDocsList,
    data.missing_supporting_documents,
    "•",
    "icon-doc",
    copy.emptyDocs
  );

  nextStepsSummaryText.textContent = data.next_steps_summary || "";
  resultDisclaimerText.textContent = data.disclaimer || "";

  resultPlaceholder.hidden = true;
  verifyErrorBox.hidden = true;
  resultContainer.hidden = false;
  resultVoiceNotice.hidden = true;

  const activeService = state.services.find((s) => s.id === state.selectedServiceId);
  renderReadinessSection(activeService, data);
}

/* ---------------- Voice Guidance (Web Speech API) ---------------- */

function updateVoiceButtonUI() {
  const copy = getCopy();

  const serviceActive = state.activeSpeechTarget === "service";
  listenServiceBtn.classList.toggle("speaking", serviceActive);
  listenServiceBtn.setAttribute("aria-pressed", String(serviceActive));
  listenServiceBtn.querySelector(".btn-voice-label").textContent = serviceActive
    ? copy.stopBtn
    : copy.listenGuidanceBtn;

  const resultActive = state.activeSpeechTarget === "result";
  listenResultBtn.classList.toggle("speaking", resultActive);
  listenResultBtn.setAttribute("aria-pressed", String(resultActive));
  listenResultBtn.querySelector(".btn-voice-label").textContent = resultActive
    ? copy.stopBtn
    : copy.listenResultBtn;
}

function stopSpeech() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  state.activeSpeechTarget = null;
  updateVoiceButtonUI();
}

function pickVoiceForLanguage(lang) {
  if (!("speechSynthesis" in window)) return { voice: null, exactMatch: false };
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return { voice: null, exactMatch: false };

  const preferredPrefixes =
    lang === "sinhala"
      ? ["si-lk", "si"]
      : lang === "tamil"
        ? ["ta-lk", "ta-in", "ta"]
        : ["en-lk", "en-gb", "en-in", "en-us", "en"];

  for (const prefix of preferredPrefixes) {
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) return { voice: match, exactMatch: true };
  }

  return {
    voice: lang === "singlish" ? voices[0] : null,
    exactMatch: false,
  };
}

function speakText(text, target, noticeEl) {
  const copy = getCopy();
  noticeEl.hidden = true;

  if (state.activeSpeechTarget === target) {
    stopSpeech();
    return;
  }

  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    noticeEl.textContent = copy.voiceUnsupportedTts;
    noticeEl.hidden = false;
    return;
  }

  stopSpeech();

  const { voice, exactMatch } = pickVoiceForLanguage(state.selectedLanguage);
  if (
    (state.selectedLanguage === "sinhala" || state.selectedLanguage === "tamil") &&
    !exactMatch
  ) {
    noticeEl.textContent = copy.voiceMissingPack;
    noticeEl.hidden = false;
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang =
      state.selectedLanguage === "sinhala"
        ? "si-LK"
        : state.selectedLanguage === "tamil"
          ? "ta-LK"
          : "en-US";
  }
  utterance.rate = 0.96;

  utterance.onend = () => {
    state.activeSpeechTarget = null;
    updateVoiceButtonUI();
  };
  utterance.onerror = () => {
    state.activeSpeechTarget = null;
    updateVoiceButtonUI();
    noticeEl.textContent = copy.voiceMissingPack;
    noticeEl.hidden = false;
  };

  state.activeSpeechTarget = target;
  updateVoiceButtonUI();
  window.speechSynthesis.speak(utterance);
}

function buildServiceSpeechText() {
  const service =
    state.filteredServices.find((s) => s.id === state.selectedServiceId) ||
    state.services.find((s) => s.id === state.selectedServiceId);
  if (!service) return "";

  const title = getLocalizedText(service.title);
  const summary = getLocalizedText(service.summary);
  const office = getLocalizedText(service.office);
  const checklist = (service.checklist || [])
    .map((item) => getLocalizedText(item.label))
    .join(". ");
  const steps = (
    (service.steps &&
      (service.steps[state.selectedLanguage] || service.steps.singlish)) ||
    []
  ).join(". ");
  const tip = getLocalizedText(service.next_steps);

  return `${title}. ${summary}. ${office}. ${checklist}. ${steps}. ${tip}`;
}

function buildResultSpeechText() {
  const result = state.lastVerificationResult;
  if (!result) return "";
  const copy = getCopy();
  const statusLabel = copy.statuses[result.overall_status] || result.overall_status;
  const issues = (result.missing_or_incorrect_items || []).join(". ");
  const docs = (result.missing_supporting_documents || []).join(". ");

  return `${statusLabel}. ${result.confidence_note || ""}. ${issues}. ${docs}. ${result.next_steps_summary || ""}`;
}

function setupVoiceSearch() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    voiceSearchBtn.disabled = true;
    voiceSearchBtn.title = getCopy().voiceSearchUnsupported;
    return;
  }

  voiceSearchBtn.addEventListener("click", () => {
    const copy = getCopy();
    if (state.isListening && state.recognition) {
      state.recognition.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    state.recognition = recognition;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.lang =
      state.selectedLanguage === "sinhala"
        ? "si-LK"
        : state.selectedLanguage === "tamil"
          ? "ta-LK"
          : "en-LK";

    recognition.onstart = () => {
      state.isListening = true;
      voiceSearchBtn.classList.add("listening");
      voiceSearchBtn.setAttribute("aria-pressed", "true");
      voiceSearchLabel.textContent = copy.listeningBtn;
      voiceSearchStatus.textContent = "";
    };

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      serviceSearchInput.value = transcript;
      state.selectedCategory = "all";
      renderCategoryPills();
      applyServiceFilters();
      runIntentClarification();
      voiceSearchStatus.textContent = `Heard: "${transcript}"`;
    };

    recognition.onerror = (event) => {
      voiceSearchStatus.textContent =
        event.error === "not-allowed"
          ? "Microphone permission denied. Please type in the box above."
          : `Voice input unavailable (${event.error}). Please type instead.`;
    };

    recognition.onend = () => {
      state.isListening = false;
      voiceSearchBtn.classList.remove("listening");
      voiceSearchBtn.setAttribute("aria-pressed", "false");
      voiceSearchLabel.textContent = getCopy().speakBtn;
    };

    try {
      recognition.start();
    } catch {
      state.isListening = false;
      voiceSearchStatus.textContent = getCopy().voiceSearchUnsupported;
    }
  });
}

/* ---------------- Copy & Print ---------------- */

async function copyReadinessSummary() {
  const copy = getCopy();
  const text = state.currentReadinessPlainText;
  if (!text) return;

  let copied = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    document.body.removeChild(helper);
  }

  if (state.copyFeedbackTimer) {
    clearTimeout(state.copyFeedbackTimer);
  }

  if (copied) {
    copySummaryBtn.classList.add("copied");
    copySummaryLabel.textContent = copy.copiedBtn;
    copyFeedbackEl.textContent = copy.copiedFeedback;
    copyFeedbackEl.hidden = false;
    state.copyFeedbackTimer = setTimeout(() => {
      copySummaryBtn.classList.remove("copied");
      copySummaryLabel.textContent = getCopy().copySummary;
      copyFeedbackEl.hidden = true;
    }, 2600);
  } else {
    copyFeedbackEl.textContent = copy.copyFailed;
    copyFeedbackEl.hidden = false;
  }
}

/* ---------------- Event Listeners ---------------- */

window.addEventListener("hashchange", () => {
  if (window.location.hash === "#main-content") return;
  renderActiveRoute(parseRouteFromHash(), true);
});

langButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextLang = btn.dataset.lang;
    if (!nextLang || nextLang === state.selectedLanguage) return;

    stopSpeech();
    state.selectedLanguage = nextLang;

    langButtons.forEach((b) => {
      const active = b.dataset.lang === nextLang;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    serviceVoiceNotice.hidden = true;
    resultVoiceNotice.hidden = true;
    applyLocalizedStaticUI();
    renderServiceOptions();
    renderSelectedService();

    if (state.suggestedServiceId && !clarifyBanner.hidden) {
      showClarificationBanner(state.suggestedServiceId, "");
    }

    if (state.lastVerificationResult) {
      renderVerificationResult(state.lastVerificationResult);
    }
  });
});

categoryPillsEl.addEventListener("click", (event) => {
  const pill = event.target.closest(".cat-pill");
  if (!pill) return;

  state.selectedCategory = pill.dataset.category || "all";
  renderCategoryPills();
  applyServiceFilters();
});

serviceSearchInput.addEventListener("input", () => {
  applyServiceFilters();
  if (!serviceSearchInput.value.trim()) {
    hideClarificationBanner();
  }
});

serviceSearchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    applyServiceFilters();
    runIntentClarification();
  }
});

clarifyBtn.addEventListener("click", () => {
  applyServiceFilters();
  runIntentClarification();
});

clarifySelectBtn.addEventListener("click", () => {
  if (!state.suggestedServiceId) return;
  state.selectedCategory = "all";
  serviceSearchInput.value = "";
  state.selectedServiceId = state.suggestedServiceId;
  hideClarificationBanner();
  renderCategoryPills();
  applyServiceFilters();
});

clarifyDismissBtn.addEventListener("click", hideClarificationBanner);

serviceSelect.addEventListener("change", (event) => {
  stopSpeech();
  state.selectedServiceId = event.target.value;
  if (
    state.lastVerificationResult &&
    state.lastVerificationResult.service_id !== state.selectedServiceId
  ) {
    state.lastVerificationResult = null;
    resultContainer.hidden = true;
    resultPlaceholder.hidden = false;
    verifyErrorBox.hidden = true;
  }
  renderSelectedService();
  updateVerifyButtonState();
});

retryServicesBtn.addEventListener("click", () => {
  checkBackendHealth();
  loadServices();
});

// Drag & Drop + File Picker
dropZone.addEventListener("click", () => documentInput.click());
dropZone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    documentInput.click();
  }
});

dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropZone.classList.remove("dragover");
  const droppedFile = event.dataTransfer?.files?.[0];
  if (droppedFile) {
    handleChosenFile(droppedFile);
  }
});

documentInput.addEventListener("change", () => {
  handleChosenFile(documentInput.files?.[0] || null);
});

clearFileBtn.addEventListener("click", clearSelectedFile);

listenServiceBtn.addEventListener("click", () => {
  const text = buildServiceSpeechText();
  if (text) {
    speakText(text, "service", serviceVoiceNotice);
  }
});

listenResultBtn.addEventListener("click", () => {
  const text = buildResultSpeechText();
  if (text) {
    speakText(text, "result", resultVoiceNotice);
  }
});

copySummaryBtn.addEventListener("click", copyReadinessSummary);

printChecklistBtn.addEventListener("click", () => {
  stopSpeech();
  window.print();
});

verifyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.selectedFile || !state.selectedServiceId) return;

  stopSpeech();
  const copy = getCopy();

  verifyBtn.disabled = true;
  verifyBtnText.textContent = copy.verifyBtnBusy;
  loadingPanel.hidden = false;
  verifyErrorBox.hidden = true;
  resultContainer.hidden = true;
  resultPlaceholder.hidden = true;

  const formData = new FormData();
  formData.append("service_id", state.selectedServiceId);
  formData.append("language", state.selectedLanguage);
  formData.append("file", state.selectedFile);

  try {
    const response = await fetch(`${API_BASE_URL}/api/verify-form`, {
      method: "POST",
      body: formData,
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.detail || `Request failed (${response.status})`);
    }

    renderVerificationResult(payload);
  } catch (error) {
    verifyErrorText.textContent =
      error.message === "Failed to fetch"
        ? copy.offlineError
        : error.message || "Unexpected error during verification.";
    verifyErrorBox.hidden = false;
  } finally {
    loadingPanel.hidden = true;
    verifyBtnText.textContent = getCopy().verifyBtn;
    updateVerifyButtonState();
  }
});

window.addEventListener("beforeunload", () => {
  stopSpeech();
  if (state.previewObjectUrl) {
    URL.revokeObjectURL(state.previewObjectUrl);
  }
});

if ("speechSynthesis" in window && window.speechSynthesis.onvoiceschanged !== undefined) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

if (!window.location.hash) {
  history.replaceState(null, "", "#home");
}
applyLocalizedStaticUI();
renderActiveRoute(parseRouteFromHash(), false);
setupVoiceSearch();
checkBackendHealth();
loadServices();
