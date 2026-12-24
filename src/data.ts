export type Vazhipadu={id:string; nameMl:string; nameEn:string; amount:number; programs:string[]; category: 'monthly' | 'ulsavam' | 'other'};
export const programs=[
 {id:'monthly',name:'Monthly Pooja',description:'A monthly devotional observance. Schedule and availability are administered by the temple.'},
 {id:'ulsavam',name:'Annual Ulsavam',description:'Thalappoli Mahotsavam — January 23–24, 2027 (Saturday–Sunday, 1202 Makaram 9–10). Festival offerings. Availability may change according to the official programme.'},
 {id:'mandalam',name:'Mandalam 41',description:'Mandalam observance offerings.'},
 {id:'kuligan',name:'Kuligan Pooja',description:'Programme details to be added by the temple.'},
 {id:'yazham',name:'Yazham Pooja',description:'Programme details to be added by the temple.'}
];
export const vazhipadus:Vazhipadu[]=[
  {id:'pushpanjali',nameMl:'പുഷ്പാഞ്ജലി',nameEn:'Pushpanjali',amount:10,programs:['monthly','kuligan','yazham'],category:'monthly'},
  {id:'raktha_pushpanjali',nameMl:'രക്ത പുഷ്പാഞ്ജലി',nameEn:'Raktha Pushpanjali',amount:15,programs:['monthly','kuligan'],category:'monthly'},
  {id:'ellu_vilakku',nameMl:'എള്ള് വിളക്ക്',nameEn:'Sesame Lamp',amount:10,programs:['monthly'],category:'monthly'},
  {id:'neyvilakku',nameMl:'നെയ് വിളക്ക്',nameEn:'Ghee Lamp',amount:20,programs:['monthly','mandalam','yazham'],category:'monthly'},
  {id:'vilakkumala',nameMl:'വിളക്കുമാല',nameEn:'Lamp Garland',amount:50,programs:['monthly','ulsavam'],category:'monthly'},
  {id:'karpoorazhi',nameMl:'കർപ്പൂരാഴി',nameEn:'Karpoorazhi',amount:5,programs:['monthly'],category:'monthly'},
  {id:'pattu_samarppikkal_brought',nameMl:'പട്ട് കൊണ്ട് വന്നു സമർപ്പിക്കൽ',nameEn:'Offering Silk (Brought)',amount:10,programs:['monthly'],category:'monthly'},
  {id:'pattu_samarppikkal_temple',nameMl:'പട്ട് എടുത്ത് സമർപ്പിക്കൽ',nameEn:'Offering Silk (From Temple)',amount:50,programs:['monthly'],category:'monthly'},
  {id:'kodi_charthal_brought',nameMl:'കോടി കൊണ്ട് വന്നു ചാർത്തൽ',nameEn:'Offering Cloth (Brought)',amount:10,programs:['monthly'],category:'monthly'},
  {id:'kodi_charthal_temple',nameMl:'കൊടി എടുത്ത് ചാർത്തൽ',nameEn:'Offering Cloth (From Temple)',amount:100,programs:['monthly'],category:'monthly'},
  {id:'vilakku_charthal_brought',nameMl:'വിളക്ക് കൊണ്ട് വന്നു ചാർത്തൽ',nameEn:'Offering Lamp (Brought)',amount:10,programs:['monthly'],category:'monthly'},
  {id:'vilakku_charthal_temple',nameMl:'വിളക്ക് എടുത്ത് ചാർത്തൽ',nameEn:'Offering Lamp (From Temple)',amount:100,programs:['monthly'],category:'monthly'},
  {id:'pattum_thaliyum_brought',nameMl:'പട്ടും താലിയും കൊണ്ട് വന്നു സമർപ്പിക്കൽ',nameEn:'Offering Silk & Thali (Brought)',amount:50,programs:['monthly'],category:'monthly'},
  {id:'pattum_thaliyum_temple',nameMl:'പട്ടും താലിയും എടുത്ത് സമർപ്പിക്കൽ',nameEn:'Offering Silk & Thali (From Temple)',amount:200,programs:['monthly'],category:'monthly'},
  {id:'granth_pooja',nameMl:'ഗ്രന്ഥ പൂജ',nameEn:'Granth Pooja',amount:10,programs:['monthly'],category:'monthly'},
  {id:'vahana_pooja',nameMl:'വാഹന പൂജ',nameEn:'Vehicle Pooja',amount:25,programs:['monthly'],category:'monthly'},
  {id:'sadhanangal_poojikkal',nameMl:'സാധനങ്ങൾ പൂജിക്കൽ',nameEn:'Blessing Articles',amount:10,programs:['monthly'],category:'monthly'},
  {id:'deeparadhana',nameMl:'ദീപാരാധന',nameEn:'Deeparadhana',amount:100,programs:['monthly'],category:'monthly'},
  {id:'chuttu_vilakku_own_oil',nameMl:'ചുറ്റു വിളക്ക് (എണ്ണ കൊണ്ടു വന്നാൽ)',nameEn:'Chuttu Vilakku (With own oil)',amount:50,programs:['monthly'],category:'monthly'},
  {id:'bhagavathi',nameMl:'ഭഗവതി പൂജ',nameEn:'Bhagavathi Pooja',amount:100,programs:['monthly','ulsavam'],category:'monthly'},
  {id:'guru_pooja',nameMl:'ഗുരു പൂജ',nameEn:'Guru Pooja',amount:100,programs:['monthly'],category:'monthly'},
  {id:'suprabhatha_pooja',nameMl:'സുപ്രഭാത പൂജ',nameEn:'Suprabhatha Pooja',amount:100,programs:['monthly'],category:'monthly'},
  {id:'maasapooja_single',nameMl:'മാസപൂജ (ഒന്നിച്ച് ഒരാളുടെ പേരിൽ)',nameEn:'Monthly Pooja (Single Person)',amount:2000,programs:['monthly'],category:'monthly'},
  {id:'aval_nivedyam',nameMl:'അവിൽ നിവേദ്യം',nameEn:'Aval Nivedyam',amount:15,programs:['monthly'],category:'monthly'},
  {id:'malar_nivedyam',nameMl:'മലർ നിവേദ്യം',nameEn:'Malar Nivedyam',amount:10,programs:['monthly'],category:'monthly'},
  {id:'trimadhuram',nameMl:'ത്രിമധുരം',nameEn:'Trimadhuram',amount:25,programs:['monthly'],category:'monthly'},
  {id:'panchamrutham',nameMl:'പഞ്ചാമൃത നിവേദ്യം',nameEn:'Panchamrutham Nivedyam',amount:40,programs:['monthly'],category:'monthly'},
  {id:'explicit_kadina_payasam',nameMl:'കഠിന പായസം',nameEn:'Kadina Payasam',amount:100,programs:['monthly'],category:'monthly'},
  {id:'ezhuthiniruthal_monthly',nameMl:'എഴുത്തിനിരുത്തൽ',nameEn:'Ezhuthiniruthal',amount:100,programs:['monthly'],category:'monthly'},
  
  // Ulsavam offerings
  {id:'thanneeramruthu',nameMl:'തണ്ണീരാമൃത് നിവേദ്യം (അപ്പം നാഴി അരി)',nameEn:'Thanneeramruthu Nivedyam',amount:250,programs:['ulsavam'],category:'ulsavam'},
  {id:'guruthi',nameMl:'ഗുരുതി (മണ്ഡലം 41 ന്)',nameEn:'Guruthi (Mandalam 41)',amount:500,programs:['mandalam','ulsavam'],category:'ulsavam'},
  {id:'ulsavaguruthi',nameMl:'ഉത്സവ ഗുരുതി',nameEn:'Ulsava Guruthi',amount:1000,programs:['ulsavam'],category:'ulsavam'},
  {id:'fee',nameMl:'ഉത്സവ ഫീസ് ഭഗവതി സേവം',nameEn:'Ulsava Fee Bhagavathi Sevam',amount:100,programs:['ulsavam'],category:'ulsavam'},
  {id:'annadhanam',nameMl:'അന്നദാനം',nameEn:'Annadhanam',amount:0,programs:['ulsavam'],category:'ulsavam'},
  
  // Other offerings
  {id:'choroonu',nameMl:'ചോറൂണ്',nameEn:'Choroonu Ceremony',amount:250,programs:['monthly'],category:'other'},
  {id:'ezhuthiniruthal',nameMl:'എഴുത്തിനിരുത്തൽ',nameEn:'Ezhuthiniruthal',amount:100,programs:['monthly'],category:'other'}
];
export const money=(value:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);

export const aboutParagraphsEn = [
  "The Nerayathiri Sree Bhagavathy Temple is a place where the goddess has been worshipped as a pedestal for centuries, as Sri Kurumba, Kalladi Kottamma, Sri Bhadrakali, as a protector and protector of the helpless, with the full manifestation of the primal power.",
  "This is the place where the ancestors Kunjunniri Muthappan and his brother Raman Muthappan, who performed penance on one leg for fourteen years in the Kalladikodu hills, manifested the Goddess and enshrined and worshipped her in the family to protect their country and clan, reside in all their glory.",
  "The Guru Muthappans were great magicians who were renowned for their skill in martial arts and the art of flying like a falcon and creating awe in the air. They were brave warriors who received silk and bracelets from the king in recognition of their services in the battlefields, and who were masters of the extremely subtle Kallatikodan system of magical techniques.",
  "The family guru, along with Pazhanimala Subrahmanya Swamy, always stands guard to protect the children, along with the other four great family gurus.",
  "When you cry out with a heavy heart, “Mother Goddess... Grandfather...”, the divine spirits, the commanders of the divine army, remain present.",
  "Even if the testimonies of the early experiences are told, they remain in the minds of the devotees as endless stories. They have remained unfading for ages.",
  "The Aishwarya Varadayini, who embraces and protects those who seek refuge as a good mother, Sri Bhagavathi will reign in the future."
];

export const aboutParagraphsMl = [
  "ശ്രീ കുരുംബയായും, കല്ലടിക്കോട്ടമ്മയായും, ശ്രീ ഭദ്രകാളിയായും അശരണര്ക്ക് അത്താണിയായും ആപല്ബാന്ധവയായും ആദിപരാശക്തി പൂര്ണ്ണ ഭാവത്തോടെ നൂറ്റാണ്ടുകളായി പീഠസ്ഥാനീയയായി വാണരുളുന്നിടമാണ് നെരത്തിരി ശ്രീ ഭഗവതി ക്ഷേത്രം.",
  "കല്ലടിക്കോട് മലവാരത്തില് പതിനാല് വര്ഷം ഒറ്റക്കാലില് തപസ് ചെയ്തു ദേവിയെ പ്രത്യക്ഷപ്പെടുത്തി തന്റെ നാടിനേയും കുലത്തിനേയും കാത്തു രക്ഷിക്കാന് ദേവിയെ കുലത്തില് പ്രതിഷ്ഠിച്ചാരാധിച്ച ആദിമുത്തപ്പന്മാരായ കുഞ്ഞുണ്ണീരി മുത്തപ്പന്, സഹോദരന്രാമന്മുത്തപ്പന് എന്നിവര് സര്വ്വ പ്രതാപത്തോടെ കുടികൊള്ളുന്നിടമാണിത്.",
  "ആയോധന കലകളില് ഉഗ്രപ്രതാപികളും, പരുന്തിനെ പോലെ പറന്നു അങ്കത്തട്ടില് വിസ്മയം തീര്ക്കുന്ന പരുന്തിലാക്കം വിദ്യയില് കേളി കേട്ട മഹാ മാന്ത്രികരുമായിരുന്നു ഗുരു മുത്തപ്പന്മാര്. യുദ്ധരംഗങ്ങളിലെ സേവനങ്ങളെ മാനിച്ച് രാജാവില്നിന്നും പട്ടും വളയും ലഭിച്ച, മാന്ത്രികതാന്ത്രിക വിദ്യകളില് അതിസൂക്ഷ്മമായ കല്ലടിക്കോടന് സമ്പ്രദായത്തില് പാണ്ഡിത്യം നേടിയ വീരയോദ്ധാക്കളായിരുന്നു ഇവര്...",
  "പഴനിമല സുബ്രഹ്മണ്യ സ്വാമി സമേതനായ കുലഗുരു, പൈതങ്ങളെ കാത്തു രക്ഷിക്കാന് എപ്പോഴും കാവലാളുകളായി മറ്റ് നാല് ശ്രേഷ്ഠ കുല ഗുരുക്കന്മാര്...",
  "അമ്മേ ദേവീ.. മുത്തപ്പാ.... എന്നു നെഞ്ചുരുകി വിളിച്ചാല് ആ നിമിഷം സങ്കട നിവൃത്തി വരുത്താനിറങ്ങുന്ന ദേവീ ദേവ ചൈതന്യങ്ങള്.. ദേവ സേനാധിപന്മാര്..",
  "നേരനുഭവ സാക്ഷ്യങ്ങള് പറഞ്ഞാലും തീരാത്ത കഥകളായി ഭക്തമനസുകളില്. കാലങ്ങളായി മങ്ങലേല്ക്കാതെ നിലനില്ക്കുന്നു.",
  "അഭയം തേടിയെത്തുന്നവരെ നല്ലമ്മയായി ചേര്ത്തു പിടിച്ചു, കാത്തു സംരക്ഷിക്കുന്ന ഐശ്വര്യ വരദായിനി.... നെരത്തിരി വാഴും ശ്രീ ഭഗവതി.."
];
