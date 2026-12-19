export const serviceCategories=['men','women','couples'] as const
export const servicesPerCategory=12
export const servicesTotal=servicesPerCategory*serviceCategories.length
export type ServiceCategory=typeof serviceCategories[number]
const pair=(en:string,hi:string)=>({en,hi})
export const consultationWhy=pair(
  'Explore Ayurvedic consultation options for men’s, women’s and couples’ health concerns. Choose English or Hindi and request an appointment online.',
  'पुरुषों, महिलाओं और दंपतियों की स्वास्थ्य संबंधी चिंताओं के लिए आयुर्वेदिक परामर्श के विकल्प जानें। अंग्रेज़ी या हिन्दी चुनें और ऑनलाइन अपॉइंटमेंट का अनुरोध करें।',
)
// Suggested consultation topics; editable by the clinic, without treatment or outcome claims.
export const suggestedServices=[
  {category:'women' as const,title:pair('Menstrual Health Concerns','मासिक धर्म से जुड़ी चिंताएँ'),short:pair('Consultation to discuss concerns about menstrual cycles and related well-being.','मासिक धर्म के चक्र और उससे जुड़ी सेहत की चिंताओं पर चर्चा के लिए परामर्श।'),detail:pair('','')},
  {category:'women' as const,title:pair('PCOS-Related Health Concerns','PCOS से जुड़ी स्वास्थ्य चिंताएँ'),short:pair('Consultation to discuss PCOS-related health concerns and questions about care.','PCOS से जुड़ी स्वास्थ्य चिंताओं और देखभाल संबंधी सवालों पर चर्चा के लिए परामर्श।'),detail:pair('','')},
  {category:'women' as const,title:pair('Menopause and Midlife Wellness','रजोनिवृत्ति और मध्य आयु में सेहत'),short:pair('Consultation to discuss menopause-related changes and well-being in midlife.','रजोनिवृत्ति से जुड़े बदलावों और मध्य आयु की सेहत पर चर्चा के लिए परामर्श।'),detail:pair('','')},
  {category:'women' as const,title:pair('Fertility and Reproductive Health Concerns','प्रजनन क्षमता और प्रजनन स्वास्थ्य से जुड़ी चिंताएँ'),short:pair('Consultation to discuss concerns and questions about fertility and reproductive health.','प्रजनन क्षमता और प्रजनन स्वास्थ्य से जुड़ी चिंताओं और सवालों पर चर्चा के लिए परामर्श।'),detail:pair('','')},
  {category:'couples' as const,title:pair('Preconception Health Consultation','गर्भधारण की योजना से पहले स्वास्थ्य परामर्श'),short:pair('Consultation for couples to discuss health questions while planning a pregnancy.','गर्भधारण की योजना बनाते समय स्वास्थ्य संबंधी सवालों पर चर्चा के लिए दंपतियों का परामर्श।'),detail:pair('','')},
  {category:'couples' as const,title:pair('Family Planning Consultation','परिवार नियोजन परामर्श'),short:pair('Consultation for couples to discuss family planning questions and care options.','परिवार नियोजन के सवालों और देखभाल के विकल्पों पर चर्चा के लिए दंपतियों का परामर्श।'),detail:pair('','')},
  {category:'couples' as const,title:pair('Fertility Concerns Consultation','प्रजनन क्षमता से जुड़ी चिंताओं पर परामर्श'),short:pair('Consultation for couples to discuss fertility concerns and questions together.','प्रजनन क्षमता से जुड़ी चिंताओं और सवालों पर साथ मिलकर चर्चा करने के लिए दंपतियों का परामर्श।'),detail:pair('','')},
  {category:'couples' as const,title:pair('Shared Reproductive Health Consultation','दंपतियों के प्रजनन स्वास्थ्य पर साझा परामर्श'),short:pair('Consultation for couples to discuss shared reproductive health questions and well-being.','प्रजनन स्वास्थ्य से जुड़े साझा सवालों और सेहत पर चर्चा के लिए दंपतियों का परामर्श।'),detail:pair('','')},
]
