export interface FruitSeed {
  slug: string;
  fruitName: string;
  fruitNameMr: string;
  fruitNameHi: string;
  scientificName: string;
  description: string;
  descriptionMr: string;
  descriptionHi: string;
  imageUrl: string;
  modelSupportStatus: 'live_screening_supported' | 'catalogue_extensible';
}

export const SPECIMEN_IMAGES = {
  heroOrchard: '/src/assets/images/hero_orchard_diagnostics_1796449322338.jpg',
  appleScab: '/src/assets/images/apple_scab_specimen_1796449322258.jpg',
  mangoAnthracnose: '/src/assets/images/mango_anthracnose_specimen_1796449322411.jpg',
  grapeMildew: '/src/assets/images/grape_mildew_specimen_1796449323485.jpg',
  citrusCanker: '/src/assets/images/citrus_canker_specimen_1796449325157.jpg',
  pomegranateBlight: '/src/assets/images/pomegranate_blight_specimen_1796449327343.jpg',
} as const;

export const FRUITS_CATALOG: FruitSeed[] = [
  {
    slug: 'apple',
    fruitName: 'Apple',
    fruitNameMr: 'सफरचंद',
    fruitNameHi: 'सेब',
    scientificName: 'Malus domestica',
    description:
      'Temperate orchard fruit widely cultivated in Himachal Pradesh, Jammu & Kashmir, and Uttarakhand; susceptible to scab, black rot, rust, and powdery mildew.',
    descriptionMr:
      'हिमाचल प्रदेश, जम्मू-काश्मीर आणि उत्तराखंडमध्ये मोठ्या प्रमाणावर घेतले जाणारे थंड हवामानातील फळपीक; स्कॅब, काळी कुज, तांबेरा आणि भुरी रोगांना संवेदनशील.',
    descriptionHi:
      'हिमाचल प्रदेश, जम्मू-कश्मीर और उत्तराखंड में उगाई जाने वाली प्रमुख समशीतोष्ण फल फसल; स्कैब, ब्लैक रॉट, रस्ट और चूर्णिल आसिता के प्रति संवेदनशील।',
    imageUrl: SPECIMEN_IMAGES.appleScab,
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'mango',
    fruitName: 'Mango',
    fruitNameMr: 'आंबा',
    fruitNameHi: 'आम',
    scientificName: 'Mangifera indica',
    description:
      'Major tropical fruit of India including Alphonso, Kesar, and Dasheri; commonly affected by anthracnose, powdery mildew, bacterial black spot, malformation, and stem-end rot.',
    descriptionMr:
      'भारतातील प्रमुख उष्णकटिबंधीय फळपीक (हापूस, केशर, दशहरी); करपा, भुरी, जिवाणूजन्य काळे ठिपके, मोहोराचा गुच्छ रोग आणि देठ कुज या रोगांमुळे नुकसान होते.',
    descriptionHi:
      'भारत का प्रमुख उष्णकटिबंधीय फल (अल्फांसो, केसर, दशहरी); एन्थ्रेक्नोज, चूर्णिल आसिता, जीवाणु काला धब्बा, गुच्छा रोग और स्टेम-एंड रॉट से प्रभावित होता है।',
    imageUrl: SPECIMEN_IMAGES.mangoAnthracnose,
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'banana',
    fruitName: 'Banana',
    fruitNameMr: 'केळी',
    fruitNameHi: 'केला',
    scientificName: 'Musa acuminata',
    description:
      'High-value perennial tropical fruit grown extensively in Maharashtra, Tamil Nadu, and Gujarat; vulnerable to Fusarium wilt (Panama), Sigatoka leaf spots, and anthracnose.',
    descriptionMr:
      'महाराष्ट्र, तामिळनाडू आणि गुजरातमध्ये मोठ्या प्रमाणावर घेतले जाणारे फळपीक; पनामा मर, सिगाटोका पानावरील ठिपके आणि करपा रोगांचा प्रादुर्भाव दिसून येतो.',
    descriptionHi:
      'महाराष्ट्र, तमिलनाडु और गुजरात में प्रमुखता से उगाई जाने वाली फल फसल; पनामा म्लानि, सिगाटोका पत्ती धब्बा और एन्थ्रेक्नोज के प्रति संवेदनशील।',
    imageUrl: '',
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'orange',
    fruitName: 'Orange',
    fruitNameMr: 'संत्रा',
    fruitNameHi: 'संतरा',
    scientificName: 'Citrus reticulata / Citrus sinensis',
    description:
      'Commercial mandarin and sweet orange orchards across Vidarbha and Central India; affected by citrus canker, citrus greening (HLB), citrus scab, and melanose.',
    descriptionMr:
      'विदर्भ आणि मध्य भारतात प्रसिद्ध असलेले संत्रा फळपीक; खैऱ्या (कँकर), सिट्रस ग्रीनिंग (HLB), स्कॅब आणि मेलॅनोज या रोगांमुळे उत्पादनावर परिणाम होतो.',
    descriptionHi:
      'विदर्भ और मध्य भारत में प्रमुख सिट्रस फसल; सिट्रस कैंकर, सिट्रस ग्रीनिंग (HLB), स्कैब और मेलानोज रोगों से प्रभावित होती है।',
    imageUrl: SPECIMEN_IMAGES.citrusCanker,
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'lemon',
    fruitName: 'Lemon',
    fruitNameMr: 'लिंबू',
    fruitNameHi: 'नींबू',
    scientificName: 'Citrus limon / Citrus aurantifolia',
    description:
      'Acid lime and lemon orchards widely grown across Maharashtra, Andhra Pradesh, and Gujarat; highly prone to bacterial citrus canker and anthracnose.',
    descriptionMr:
      'महाराष्ट्र, आंध्र प्रदेश आणि गुजरातमध्ये घेतले जाणारे कागदी लिंबू पीक; जिवाणूजन्य खैऱ्या (कँकर) आणि करपा रोगांना विशेष संवेदनशील.',
    descriptionHi:
      'महाराष्ट्र, आंध्र प्रदेश और गुजरात में उगाई जाने वाली नींबू फसल; जीवाणु कैंकर और एन्थ्रेक्नोज रोगों के प्रति अत्यधिक संवेदनशील।',
    imageUrl: SPECIMEN_IMAGES.citrusCanker,
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'grapes',
    fruitName: 'Grapes',
    fruitNameMr: 'द्राक्षे',
    fruitNameHi: 'अंगूर',
    scientificName: 'Vitis vinifera',
    description:
      'Export-oriented vineyards centered in Nashik, Sangli, and Solapur; requires strict weather-based vigilance against downy mildew, powdery mildew, anthracnose, and black rot.',
    descriptionMr:
      'नाशिक, सांगली आणि सोलापूर भागातील प्रमुख निर्यातक्षम पीक; केवडा (डाऊनी मिल्ड्यू), भुरी, करपा आणि काळी कुज या रोगांपासून संरक्षणाची गरज असते.',
    descriptionHi:
      'नाशिक, सांगली और सोलापुर क्षेत्रों की प्रमुख बागवानी फसल; मृदुरोमिल आसिता, चूर्णिल आसिता, एन्थ्रेक्नोज और ब्लैक रॉट के प्रति संवेदनशील।',
    imageUrl: SPECIMEN_IMAGES.grapeMildew,
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'guava',
    fruitName: 'Guava',
    fruitNameMr: 'पेरू',
    fruitNameHi: 'अमरूद',
    scientificName: 'Psidium guajava',
    description:
      'Hardy orchard fruit grown across India; major yield losses stem from guava wilt, anthracnose fruit rot, and algal leaf spot.',
    descriptionMr:
      'भारतभर घेतले जाणारे पौष्टिक फळपीक; पेरूतील मर रोग, करपा फळकुज आणि शेवाळजन्य ठिपके यामुळे मोठे नुकसान होते.',
    descriptionHi:
      'पूरे भारत में उगाई जाने वाली फल फसल; अमरूद का उकठा (विल्ट), एन्थ्रेक्नोज फल सड़न और शैवाल पत्ती धब्बा प्रमुख रोग हैं।',
    imageUrl: '',
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'pomegranate',
    fruitName: 'Pomegranate',
    fruitNameMr: 'डाळिंब',
    fruitNameHi: 'अनार',
    scientificName: 'Punica granatum',
    description:
      'Key semi-arid commercial crop of Maharashtra and Karnataka; severely threatened by bacterial blight (Telya), anthracnose, and Cercospora/Alternaria spots.',
    descriptionMr:
      'महाराष्ट्र व कर्नाटकातील प्रमुख नगदी फळपीक; तेल्या (जिवाणूजन्य करपा), अँथ्रॅक्नोज आणि पानांवरील ठिपके या रोगांमुळे गंभीर नुकसान होते.',
    descriptionHi:
      'महाराष्ट्र और कर्नाटक की प्रमुख अर्ध-शुष्क नकदी फसल; जीवाणु झुलसा (तेल्या), एन्थ्रेक्नोज और फल धब्बा रोगों से गंभीर क्षति होती है।',
    imageUrl: SPECIMEN_IMAGES.pomegranateBlight,
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'papaya',
    fruitName: 'Papaya',
    fruitNameMr: 'पपई',
    fruitNameHi: 'पपीता',
    scientificName: 'Carica papaya',
    description:
      'Fast-maturing tropical fruit crop; frequently impacted by Papaya Ringspot Virus (PRSV), anthracnose, powdery mildew, and Phytophthora fruit rot.',
    descriptionMr:
      'कमी कालावधीत उत्पन्न देणारे उष्णकटिबंधीय पीक; पपई रिंगस्पॉट विषाणू (PRSV), करपा, भुरी आणि फायटोफ्थोरा फळकुज या रोगांचा धोका असतो.',
    descriptionHi:
      'कम समय में उपज देने वाली उष्णकटिबंधीय फसल; पपीता रिंगस्पॉट वायरस (PRSV), एन्थ्रेक्नोज, चूर्णिल आसिता और फाइटोफ्थोरा फल सड़न प्रमुख समस्याएं हैं।',
    imageUrl: '',
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'watermelon',
    fruitName: 'Watermelon',
    fruitNameMr: 'कलिंगड',
    fruitNameHi: 'तरबूज',
    scientificName: 'Citrullus lanatus',
    description:
      'Summer cucurbit fruit grown in riverbeds and irrigated plains; affected by anthracnose, Fusarium wilt, downy mildew, and powdery mildew.',
    descriptionMr:
      'उन्हाळी हंगामातील महत्त्वाचे वेलवर्गीय फळपीक; करपा, फ्युझॅरियम मर, केवडा आणि भुरी या रोगांमुळे वेली व फळांचे नुकसान होते.',
    descriptionHi:
      'गर्मी के मौसम की प्रमुख कद्दूवर्गीय फल फसल; एन्थ्रेक्नोज, फ्यूजेरियम म्लानि, मृदुरोमिल आसिता और चूर्णिल आसिता से प्रभावित होती है।',
    imageUrl: '',
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'strawberry',
    fruitName: 'Strawberry',
    fruitNameMr: 'स्ट्रॉबेरी',
    fruitNameHi: 'स्ट्रॉबेरी',
    scientificName: 'Fragaria x ananassa',
    description:
      'High-value cool-climate berry cultivated in Mahabaleshwar, Panchgani, and northern hills; prone to gray mold (Botrytis), leaf spot, powdery mildew, and anthracnose.',
    descriptionMr:
      'महाबळेश्वर, पाचगणी आणि थंड डोंगराळ भागात घेतले जाणारे पीक; ग्रे मोल्ड (बोट्रायटिस), पानांवरील ठिपके, भुरी आणि करपा रोगांना संवेदनशील.',
    descriptionHi:
      'महाबलेश्वर, पंचगनी और पहाड़ी क्षेत्रों की उच्च मूल्य वाली फसल; ग्रे मोल्ड (बोट्राइटिस), पत्ती धब्बा, चूर्णिल आसिता और एन्थ्रेक्नोज से प्रभावित होती है।',
    imageUrl: '',
    modelSupportStatus: 'live_screening_supported',
  },
  {
    slug: 'pineapple',
    fruitName: 'Pineapple',
    fruitNameMr: 'अननस',
    fruitNameHi: 'अनानास',
    scientificName: 'Ananas comosus',
    description:
      'Extensible tropical crop entry grown in Konkan, Kerala, and Northeast India; susceptible to Phytophthora heart rot and black rot.',
    descriptionMr:
      'कोकण, केरळ आणि ईशान्य भारतात घेतले जाणारे पीक; फायटोफ्थोरा गाभा कुज आणि काळी कुज या रोगांची नोंद ज्ञानकोशात उपलब्ध आहे.',
    descriptionHi:
      'कोंकण, केरल और पूर्वोत्तर भारत में उगाई जाने वाली विस्तार योग्य फसल; फाइटोफ्थोरा हार्ट रॉट और ब्लैक रॉट के प्रति संवेदनशील।',
    imageUrl: '',
    modelSupportStatus: 'catalogue_extensible',
  },
  {
    slug: 'coconut',
    fruitName: 'Coconut',
    fruitNameMr: 'नारळ',
    fruitNameHi: 'नारियल',
    scientificName: 'Cocos nucifera',
    description:
      'Extensible coastal plantation crop; catalogued for bud rot (Phytophthora palmivora) and leaf blight reference.',
    descriptionMr:
      'किनारपट्टीवरील प्रमुख बागायती पीक; शेंडा कुज (बड रॉट) आणि पानांवरील करपा संदर्भ माहितीसाठी समाविष्ट.',
    descriptionHi:
      'तटीय क्षेत्रों की प्रमुख बागवानी फसल; बड रॉट और पत्ती झुलसा रोग संदर्भ के लिए सूचीबद्ध।',
    imageUrl: '',
    modelSupportStatus: 'catalogue_extensible',
  },
  {
    slug: 'chikoo',
    fruitName: 'Chikoo (Sapota)',
    fruitNameMr: 'चिकू (सपोटा)',
    fruitNameHi: 'चीकू (सपोटा)',
    scientificName: 'Manilkara zapota',
    description:
      'Extensible tropical fruit grown in Dahanu, Gholvad, and Gujarat; catalogued for leaf spot (Phaeophleospora indica) and fruit rot management.',
    descriptionMr:
      'डहाणू, घोलवड आणि गुजरातमध्ये प्रसिद्ध फळपीक; पानांवरील ठिपके आणि फळकुज संदर्भ माहितीसाठी समाविष्ट.',
    descriptionHi:
      'डहाणू, घोलवड और गुजरात की प्रमुख फसल; पत्ती धब्बा और फल सड़न संदर्भ के लिए सूचीबद्ध।',
    imageUrl: '',
    modelSupportStatus: 'catalogue_extensible',
  },
  {
    slug: 'peach',
    fruitName: 'Peach',
    fruitNameMr: 'पीच (सतालू)',
    fruitNameHi: 'आड़ू',
    scientificName: 'Prunus persica',
    description:
      'Extensible temperate stone fruit; catalogued for peach leaf curl (Taphrina deformans) and brown rot.',
    descriptionMr:
      'थंड प्रदेशातील फळपीक; पानांचे वळणे (लीफ कर्ल) आणि तपकिरी कुज रोगांच्या संदर्भासाठी समाविष्ट.',
    descriptionHi:
      'समशीतोष्ण फल फसल; लीफ कर्ल और ब्राउन रॉट रोग संदर्भ के लिए शामिल।',
    imageUrl: '',
    modelSupportStatus: 'catalogue_extensible',
  },
  {
    slug: 'pear',
    fruitName: 'Pear',
    fruitNameMr: 'नाशपाती',
    fruitNameHi: 'नाशपाती',
    scientificName: 'Pyrus communis',
    description:
      'Extensible temperate orchard fruit; catalogued for pear scab and fire blight reference.',
    descriptionMr:
      'थंड हवामानातील नाशपाती फळपीक; स्कॅब आणि फायर ब्लाइट संदर्भ माहितीसाठी समाविष्ट.',
    descriptionHi:
      'समशीतोष्ण बागवानी फल; स्कैब और फायर ब्लाइट रोग संदर्भ के लिए सूचीबद्ध।',
    imageUrl: '',
    modelSupportStatus: 'catalogue_extensible',
  },
  {
    slug: 'tomato',
    fruitName: 'Tomato (Optional Crop)',
    fruitNameMr: 'टोमॅटो (अतिरिक्त पीक)',
    fruitNameHi: 'टमाटर (अतिरिक्त फसल)',
    scientificName: 'Solanum lycopersicum',
    description:
      'Optional additional horticultural crop category included for extensibility testing (Early Blight, Late Blight, Leaf Curl).',
    descriptionMr:
      'प्रणालीच्या विस्तारक्षमतेसाठी समाविष्ट अतिरिक्त भाजीपाला/फळ पीक वर्ग (लवकर करपा, उशिरा करपा).',
    descriptionHi:
      'प्रणाली की विस्तारशीलता हेतु शामिल वैकल्पिक अतिरिक्त फसल श्रेणी (अगेती झुलसा, पछेती झुलसा)।',
    imageUrl: '',
    modelSupportStatus: 'catalogue_extensible',
  },
];
