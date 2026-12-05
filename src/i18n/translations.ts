import { LangCode } from '../types/app';

export const UI_TEXT: Record<
  LangCode,
  {
    brandShort: string;
    projectFullTitle: string;
    navDetect: string;
    navEncyclopedia: string;
    navTreatments: string;
    navDashboard: string;
    navResearch: string;
    navSignIn: string;
    navAccount: string;
    languageLabel: string;
    subnavPrevention: string;
    subnavAboutHelp: string;
    heroHeadline: string;
    heroSubcopy: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    safetyBanner: string;
    uploadTitle: string;
    uploadDropHint: string;
    uploadFormats: string;
    analyzeButton: string;
    severityButton: string;
    analyzingLabel: string;
    sampleSpecimensHeading: string;
    resultFruit: string;
    resultSubject: string;
    resultHealth: string;
    resultDisease: string;
    resultConfidence: string;
    resultSeverity: string;
    resultQuality: string;
    resultModel: string;
    heatmapTitle: string;
    heatmapOriginal: string;
    heatmapMap: string;
    heatmapOverlay: string;
    heatmapDisclaimer: string;
    severityDisclaimer: string;
    openFullDiseaseGuide: string;
    openTreatmentGuide: string;
    openPreventionGuide: string;
    kvkHelplineTitle: string;
    kvkHelplineDesc: string;
    medicineSafetyWarningTitle: string;
    medicineSafetyWarningBody: string;
    searchPlaceholder: string;
    symptomSearchPlaceholder: string;
    allFruits: string;
    allCategories: string;
    dashboardTitle: string;
    totalPredictions: string;
    healthyPredictions: string;
    diseasedPredictions: string;
    uncertainPredictions: string;
    signInPromptTitle: string;
    signInPromptDesc: string;
    signInWithGoogle: string;
    signOut: string;
    sections22: {
      introduction: string;
      mainCauses: string;
      symptoms: string;
      earlySymptoms: string;
      advancedSymptoms: string;
      spread: string;
      environment: string;
      weather: string;
      fruitDamage: string;
      qualityImpact: string;
      yieldImpact: string;
      prevention: string;
      cultural: string;
      biological: string;
      chemical: string;
      integrated: string;
      similarDiseases: string;
      severityGuidance: string;
      references: string;
    };
  }
> = {
  en: {
    brandShort: 'Fruit Disease AI',
    projectFullTitle: 'Fruit Disease Detection and Classification System',
    navDetect: 'Detect',
    navEncyclopedia: 'Encyclopedia',
    navTreatments: 'Treatments',
    navDashboard: 'Dashboard',
    navResearch: 'AI Research',
    navSignIn: 'Sign In',
    navAccount: 'Profile',
    languageLabel: 'Language',
    subnavPrevention: 'Prevention Guide',
    subnavAboutHelp: 'Help & About',
    heroHeadline: 'AI-Assisted Fruit & Leaf Disease Diagnosis for Indian Orchards',
    heroSubcopy:
      'Upload a fruit or leaf photograph to screen visible diseases, inspect explainable visual focus maps, estimate visible severity, and read verified ICAR & CIB&RC management guidance in English, Marathi, and Hindi.',
    heroPrimaryCta: 'Start Disease Detection',
    heroSecondaryCta: 'Browse Disease Encyclopedia',
    safetyBanner:
      'Agricultural Safety Notice: Visual AI screening supports initial scouting and never replaces laboratory diagnostics or a qualified Krishi Vigyan Kendra (KVK) plant pathologist. Always follow approved CIB&RC pesticide labels.',
    uploadTitle: 'Upload Fruit or Leaf Specimen',
    uploadDropHint: 'Select or drag a clear daylight photograph of a fruit or leaf',
    uploadFormats: 'Accepted formats: JPEG, PNG, WEBP up to 8 MB. Unrelated or heavily blurred images are automatically rejected.',
    analyzeButton: 'Analyze Specimen',
    severityButton: 'Run Severity Assessment',
    analyzingLabel: 'Analyzing specimen image...',
    sampleSpecimensHeading: 'Test with Verified Plant Pathology Reference Plates',
    resultFruit: 'Identified Fruit',
    resultSubject: 'Plant Part',
    resultHealth: 'Health Status',
    resultDisease: 'Classified Condition',
    resultConfidence: 'Visual Confidence',
    resultSeverity: 'Severity Category',
    resultQuality: 'Image Quality',
    resultModel: 'Inference Engine',
    heatmapTitle: 'Explainable Visual Focus Visualization',
    heatmapOriginal: 'Original',
    heatmapMap: 'Heatmap',
    heatmapOverlay: 'Overlay',
    heatmapDisclaimer:
      'Important: This attention heatmap illustrates which visual regions influenced the AI model output. It is a model-behavior explanation and NOT a laboratory-confirmed histological disease boundary. Dedicated Grad-CAM hooks for EfficientNetB0 and Attention Rollout for ViT are implemented in explainability/gradcam.py once local weights are trained.',
    severityDisclaimer:
      'Limitation of Image-Based Severity Estimation: Severity categories (Healthy, Mild, Moderate, Severe) are visual screening estimates based on a single 2D photograph and do not represent calibrated pixel-level leaf-area segmentation or whole-orchard incidence.',
    openFullDiseaseGuide: 'Open Complete 22-Point Disease Guide',
    openTreatmentGuide: 'View Verified Treatment & Medicine Guide',
    openPreventionGuide: 'Open Prevention Checklist',
    kvkHelplineTitle: 'Need Field Confirmation? Contact Your Local KVK',
    kvkHelplineDesc:
      'For laboratory confirmation (PCR, fungal culture, bacterial ooze test) or crop-specific spray prescriptions, call the Government of India Kisan Call Centre at 1800-180-1551 or visit your nearest Krishi Vigyan Kendra (KVK).',
    medicineSafetyWarningTitle: 'Mandatory Pesticide & Agricultural Safety Rules',
    medicineSafetyWarningBody:
      'Always read and follow the approved Indian CIB&RC product label before applying any fungicide or bactericide. Respect Pre-Harvest Intervals (PHI) and Re-Entry Intervals (REI). Never mix chemicals unless explicitly permitted by the product label. Consult an Agricultural Officer or KVK plant pathologist before spraying.',
    searchPlaceholder: 'Search by fruit, disease name, or scientific name...',
    symptomSearchPlaceholder: 'Filter by symptom (e.g., oily spot, powdery, wilt, yellow halo)...',
    allFruits: 'All 17 Fruits',
    allCategories: 'All Categories',
    dashboardTitle: 'Orchard Diagnostics Dashboard',
    totalPredictions: 'Total Predictions',
    healthyPredictions: 'Healthy Specimens',
    diseasedPredictions: 'Diseased Detections',
    uncertainPredictions: 'Uncertain / Rejected',
    signInPromptTitle: 'Sign in to save prediction history and orchard reports',
    signInPromptDesc:
      'Use your Google account to save diagnostic scans to PostgreSQL, track recurring orchard diseases on your dashboard, and sync your preferred language.',
    signInWithGoogle: 'Sign In with Google',
    signOut: 'Sign Out',
    sections22: {
      introduction: 'Disease Introduction',
      mainCauses: 'Main Causes',
      symptoms: 'Key Symptoms',
      earlySymptoms: 'Early Symptoms',
      advancedSymptoms: 'Advanced Symptoms',
      spread: 'How the Disease Spreads',
      environment: 'Environmental Conditions Favouring the Disease',
      weather: 'Suitable Weather Conditions',
      fruitDamage: 'Damage Caused to the Fruit',
      qualityImpact: 'Effect on Crop Quality',
      yieldImpact: 'Effect on Crop Yield',
      prevention: 'Prevention Methods',
      cultural: 'Cultural Management',
      biological: 'Biological Management',
      chemical: 'Chemical Management (Verified Official Reference Only)',
      integrated: 'Integrated Disease Management (IDM)',
      similarDiseases: 'Distinguishing Visually Similar Diseases & Lab Confirmation',
      severityGuidance: 'Severity Assessment Reference',
      references: 'Traceable Agricultural Reference Sources',
    },
  },
  mr: {
    brandShort: 'फळ रोग AI',
    projectFullTitle: 'फळ रोग ओळख आणि वर्गीकरण प्रणाली',
    navDetect: 'रोग तपासणी',
    navEncyclopedia: 'रोग ज्ञानकोश',
    navTreatments: 'उपचार व औषधे',
    navDashboard: 'डॅशबोर्ड',
    navResearch: 'AI संशोधन',
    navSignIn: 'लॉगिन',
    navAccount: 'प्रोफाइल',
    languageLabel: 'भाषा',
    subnavPrevention: 'प्रतिबंध मार्गदर्शक',
    subnavAboutHelp: 'शेतकरी मदत व प्रकल्प',
    heroHeadline: 'भारतीय फळबागांसाठी AI आधारित फळ व पान रोग निदान प्रणाली',
    heroSubcopy:
      'फळ किंवा पानाचा स्पष्ट फोटो अपलोड करून संभाव्य रोग ओळखा, व्हिज्युअल फोकस हीटमॅप पहा, तीव्रतेचा अंदाज घ्या आणि ICAR व CIB&RC प्रमाणित व्यवस्थापन मार्गदर्शन मराठी, हिंदी व इंग्रजीत वाचा.',
    heroPrimaryCta: 'रोग तपासणी सुरू करा',
    heroSecondaryCta: 'रोग ज्ञानकोश पहा',
    safetyBanner:
      'कृषी सुरक्षा सूचना: AI फोटो तपासणी ही प्राथमिक मदतीसाठी आहे; ती प्रयोगशाळा तपासणी किंवा कृषी विज्ञान केंद्रातील (KVK) तज्ज्ञांच्या सल्ल्याची जागा घेऊ शकत नाही. नेहमी प्रमाणित CIB&RC लेबलचे पालन करा.',
    uploadTitle: 'फळ किंवा पानाचा फोटो अपलोड करा',
    uploadDropHint: 'सूर्यप्रकाशात घेतलेला फळ किंवा पानाचा स्पष्ट फोटो निवडा',
    uploadFormats: 'स्वीकृत प्रकार: JPEG, PNG, WEBP (कमाल ८ MB). असंबद्ध किंवा अस्पष्ट फोटो आपोआप नाकारले जातात.',
    analyzeButton: 'फोटो तपासा',
    severityButton: 'तीव्रता मूल्यांकन करा',
    analyzingLabel: 'फोटोचे विश्लेषण सुरू आहे...',
    sampleSpecimensHeading: 'प्रमाणित रोग नमुन्यांवर चाचणी करा',
    resultFruit: 'ओळखलेले फळ',
    resultSubject: 'वनस्पती भाग',
    resultHealth: 'आरोग्य स्थिती',
    resultDisease: 'वर्गीकृत रोग',
    resultConfidence: 'विश्वासार्हता',
    resultSeverity: 'तीव्रता श्रेणी',
    resultQuality: 'फोटो गुणवत्ता',
    resultModel: 'विश्लेषण प्रणाली',
    heatmapTitle: 'स्पष्टीकरणात्मक हीटमॅप (Explainable Visual Focus)',
    heatmapOriginal: 'मूळ फोटो',
    heatmapMap: 'हीटमॅप',
    heatmapOverlay: 'ओव्हरले',
    heatmapDisclaimer:
      'महत्त्वाचे: हा हीटमॅप AI मॉडेलने फोटोतील कोणत्या भागावर लक्ष केंद्रित केले हे दाखवतो. ही प्रयोगशाळेने प्रमाणित केलेली रोग मर्यादा नाही.',
    severityDisclaimer:
      'मर्यादा: तीव्रता श्रेणी (निरोगी, सौम्य, मध्यम, तीव्र) ही एका फोटोवरील प्राथमिक दृश्य पाहणी आहे; संपूर्ण बागेच्या अचूक मोजणीसाठी प्रत्यक्ष पाहणी आवश्यक आहे.',
    openFullDiseaseGuide: 'संपूर्ण २२-मुद्द्यांची रोग माहिती पहा',
    openTreatmentGuide: 'प्रमाणित उपचार व औषध मार्गदर्शन पहा',
    openPreventionGuide: 'रोग प्रतिबंध मार्गदर्शक उघडा',
    kvkHelplineTitle: 'प्रत्यक्ष खात्रीसाठी स्थानिक KVK शी संपर्क साधा',
    kvkHelplineDesc:
      'प्रयोगशाळा तपासणी किंवा पिकासाठी अचूक फवारणी सल्ल्यासाठी किसान कॉल सेंटर १८००-१८०-१५५१ वर संपर्क साधा किंवा जवळच्या कृषी विज्ञान केंद्राला (KVK) भेट द्या.',
    medicineSafetyWarningTitle: 'अनिवार्य कीटकनाशक व कृषी सुरक्षा नियम',
    medicineSafetyWarningBody:
      'कोणतेही बुरशीनाशक किंवा जिवाणूनाशक वापरण्यापूर्वी भारतातील प्रमाणित CIB&RC उत्पाद लेबल काळजीपूर्वक वाचा. काढणीपूर्व कालावधी (PHI) पाळा. लेबल परवानगीशिवाय रसायने मिसळू नका. फवारणीपूर्वी कृषी अधिकारी किंवा KVK चा सल्ला घ्या.',
    searchPlaceholder: 'फळ, रोगाचे नाव किंवा शास्त्रीय नावाने शोधा...',
    symptomSearchPlaceholder: 'लक्षणांनुसार शोधा (उदा. तेलकट ठिपके, भुरी, मर, करपा)...',
    allFruits: 'सर्व १७ फळे',
    allCategories: 'सर्व प्रकार',
    dashboardTitle: 'वापरकर्ता निदान डॅशबोर्ड',
    totalPredictions: 'एकूण तपासण्या',
    healthyPredictions: 'निरोगी नमुने',
    diseasedPredictions: 'आढळलेले रोग',
    uncertainPredictions: 'अनिश्चित / नाकारलेले',
    signInPromptTitle: 'निदान इतिहास जतन करण्यासाठी लॉगिन करा',
    signInPromptDesc:
      'तुमच्या तपासण्या डेटाबेसमध्ये सुरक्षित जतन करण्यासाठी आणि बागेचा अहवाल पाहण्यासाठी Google खात्याने लॉगिन करा.',
    signInWithGoogle: 'Google द्वारे लॉगिन करा',
    signOut: 'लॉगआउट',
    sections22: {
      introduction: 'रोगाची ओळख',
      mainCauses: 'मुख्य कारणे',
      symptoms: 'मुख्य लक्षणे',
      earlySymptoms: 'सुरुवातीची लक्षणे',
      advancedSymptoms: 'प्रगत / गंभीर लक्षणे',
      spread: 'रोग कसा पसरतो',
      environment: 'रोगासाठी अनुकूल वातावरण',
      weather: 'अनुकूल हवामान स्थिती',
      fruitDamage: 'फळांना होणारे नुकसान',
      qualityImpact: 'पिकाच्या गुणवत्तेवरील परिणाम',
      yieldImpact: 'उत्पादनावरील परिणाम',
      prevention: 'प्रतिबंधात्मक उपाय',
      cultural: 'मशागत व लागवड व्यवस्थापन',
      biological: 'जैविक व्यवस्थापन',
      chemical: 'रासायनिक व्यवस्थापन (केवळ प्रमाणित अधिकृत संदर्भ)',
      integrated: 'एकात्मिक रोग व्यवस्थापन (IDM)',
      similarDiseases: 'समान दिसणारे रोग व प्रयोगशाळा खात्री',
      severityGuidance: 'तीव्रता मूल्यांकन संदर्भ',
      references: 'विश्वसनीय कृषी संदर्भ स्रोत',
    },
  },
  hi: {
    brandShort: 'फल रोग AI',
    projectFullTitle: 'फल रोग पहचान एवं वर्गीकरण प्रणाली',
    navDetect: 'रोग जांच',
    navEncyclopedia: 'रोग ज्ञानकोश',
    navTreatments: 'उपचार व दवा',
    navDashboard: 'डैशबोर्ड',
    navResearch: 'AI शोध',
    navSignIn: 'लॉगिन',
    navAccount: 'प्रोफाइल',
    languageLabel: 'भाषा',
    subnavPrevention: 'रोकथाम गाइड',
    subnavAboutHelp: 'किसान सहायता व परियोजना',
    heroHeadline: 'भारतीय फल बागों के लिए AI आधारित फल व पत्ती रोग निदान प्रणाली',
    heroSubcopy:
      'फल या पत्ती की स्पष्ट तस्वीर अपलोड करके संभावित रोग की पहचान करें, विज़ुअल फोकस हीटमैप देखें, तीव्रता का अनुमान लगाएं और ICAR एवं CIB&RC प्रमाणित प्रबंधन मार्गदर्शन पढ़ें।',
    heroPrimaryCta: 'रोग जांच शुरू करें',
    heroSecondaryCta: 'रोग ज्ञानकोश देखें',
    safetyBanner:
      'कृषि सुरक्षा सूचना: AI छवि जांच प्रारंभिक सहायता के लिए है; यह प्रयोगशाला जांच या कृषि विज्ञान केंद्र (KVK) के पादप रोग विशेषज्ञ की सलाह का विकल्प नहीं है। हमेशा स्वीकृत CIB&RC लेबल का पालन करें।',
    uploadTitle: 'फल या पत्ती की तस्वीर अपलोड करें',
    uploadDropHint: 'दिन के प्रकाश में ली गई फल या पत्ती की स्पष्ट तस्वीर चुनें',
    uploadFormats: 'स्वीकृत प्रारूप: JPEG, PNG, WEBP (अधिकतम 8 MB)। असंबद्ध या अत्यधिक धुंधली छवियां अस्वीकार कर दी जाती हैं।',
    analyzeButton: 'नमूने का विश्लेषण करें',
    severityButton: 'तीव्रता मूल्यांकन करें',
    analyzingLabel: 'छवि का विश्लेषण हो रहा है...',
    sampleSpecimensHeading: 'प्रमाणित पादप रोग नमूनों पर परीक्षण करें',
    resultFruit: 'पहचाना गया फल',
    resultSubject: 'पौधे का भाग',
    resultHealth: 'स्वास्थ्य स्थिति',
    resultDisease: 'वर्गीकृत रोग',
    resultConfidence: 'विश्वास स्कोर',
    resultSeverity: 'तीव्रता श्रेणी',
    resultQuality: 'छवि गुणवत्ता',
    resultModel: 'विश्लेषण मॉडल',
    heatmapTitle: 'व्याख्यात्मक विज़ुअल फोकस हीटमैप',
    heatmapOriginal: 'मूल छवि',
    heatmapMap: 'हीटमैप',
    heatmapOverlay: 'ओवरले',
    heatmapDisclaimer:
      'महत्वपूर्ण: यह हीटमैप दर्शाता है कि AI मॉडल ने छवि के किन भागों पर ध्यान केंद्रित किया। यह प्रयोगशाला द्वारा प्रमाणित रोग सीमा नहीं है।',
    severityDisclaimer:
      'सीमा: तीव्रता श्रेणी (स्वस्थ, हल्का, मध्यम, गंभीर) केवल एकल छवि पर आधारित प्रारंभिक अनुमान है; सटीक मूल्यांकन हेतु क्षेत्रीय निरीक्षण आवश्यक है।',
    openFullDiseaseGuide: 'संपूर्ण 22-बिंदु रोग विवरण देखें',
    openTreatmentGuide: 'सत्यापित उपचार व दवा गाइड देखें',
    openPreventionGuide: 'रोकथाम चेकलिस्ट खोलें',
    kvkHelplineTitle: 'क्षेत्रीय पुष्टि के लिए अपने स्थानीय KVK से संपर्क करें',
    kvkHelplineDesc:
      'प्रयोगशाला जांच या फसल-विशिष्ट छिड़काव सलाह के लिए भारत सरकार के किसान कॉल सेंटर 1800-180-1551 पर कॉल करें या नजदीकी कृषि विज्ञान केंद्र (KVK) जाएं।',
    medicineSafetyWarningTitle: 'अनिवार्य कीटनाशक एवं कृषि सुरक्षा नियम',
    medicineSafetyWarningBody:
      'किसी भी फफूंदनाशक या जीवाणुनाशक के उपयोग से पहले भारत के स्वीकृत CIB&RC उत्पाद लेबल को ध्यान से पढ़ें। कटाई-पूर्व प्रतीक्षा अवधि (PHI) का पालन करें। लेबल अनुमति के बिना रसायनों को न मिलाएं। छिड़काव से पहले कृषि अधिकारी या KVK विशेषज्ञ से सलाह लें।',
    searchPlaceholder: 'फल, रोग के नाम या वैज्ञानिक नाम से खोजें...',
    symptomSearchPlaceholder: 'लक्षण से खोजें (जैसे: तैलीय धब्बा, सफेद पाउडर, म्लानि)...',
    allFruits: 'सभी 17 फल',
    allCategories: 'सभी श्रेणियां',
    dashboardTitle: 'बाग निदान डैशबोर्ड',
    totalPredictions: 'कुल जांचें',
    healthyPredictions: 'स्वस्थ नमूने',
    diseasedPredictions: 'रोगग्रस्त पहचान',
    uncertainPredictions: 'अनिश्चित / अस्वीकृत',
    signInPromptTitle: 'जांच इतिहास सहेजने के लिए लॉगिन करें',
    signInPromptDesc:
      'अपने Google खाते से लॉगिन करके PostgreSQL में जांच रिपोर्ट सहेजें, डैशबोर्ड पर रोग प्रवृत्ति देखें और पसंदीदा भाषा सिंक करें।',
    signInWithGoogle: 'Google से लॉगिन करें',
    signOut: 'लॉगआउट',
    sections22: {
      introduction: 'रोग का परिचय',
      mainCauses: 'मुख्य कारण',
      symptoms: 'मुख्य लक्षण',
      earlySymptoms: 'प्रारंभिक लक्षण',
      advancedSymptoms: 'उन्नत / गंभीर लक्षण',
      spread: 'रोग कैसे फैलता है',
      environment: 'रोग के अनुकूल पर्यावरण',
      weather: 'उपयुक्त मौसम स्थितियां',
      fruitDamage: 'फल को होने वाला नुकसान',
      qualityImpact: 'फसल की गुणवत्ता पर प्रभाव',
      yieldImpact: 'उपज पर प्रभाव',
      prevention: 'रोकथाम के उपाय',
      cultural: 'कृषि एवं सांस्कृतिक प्रबंधन',
      biological: 'जैविक प्रबंधन',
      chemical: 'रासायनिक प्रबंधन (केवल सत्यापित आधिकारिक संदर्भ)',
      integrated: 'एकीकृत रोग प्रबंधन (IDM)',
      similarDiseases: 'समान दिखने वाले रोग एवं प्रयोगशाला पुष्टि',
      severityGuidance: 'तीव्रता मूल्यांकन संदर्भ',
      references: 'विश्वसनीय कृषि संदर्भ स्रोत',
    },
  },
};

export function pickLocalized(
  lang: LangCode,
  en: string,
  mr: string,
  hi: string
): string {
  if (lang === 'mr' && mr) return mr;
  if (lang === 'hi' && hi) return hi;
  return en;
}
