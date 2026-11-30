// الإذاعات الأساسية اللي بتظهر أول الصفحة
// لو عايزة تضيفي إذاعة: انسخي أي عنصر وغيّري id و name و url
export const FEATURED_STATIONS = [
  {
    id: 'egypt-quran',
    name: 'إذاعة القرآن الكريم من القاهرة',
    desc: 'البث المباشر لإذاعة القرآن الكريم المصرية',
    url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
    badge: 'مصر',
  },
  {
    id: 'saudi-quran',
    name: 'إذاعة القرآن الكريم السعودية',
    desc: 'البث المباشر من المملكة العربية السعودية',
    url: 'https://stream.radiojar.com/4wqre23fytzuv',
    badge: 'السعودية',
  },
];

// إذاعات القراء موجودة في ملف reciters.js

// البث المباشر للحرمين من القنوات الرسمية (هيئة الإذاعة والتلفزيون السعودية) على يوتيوب.
// videoId = رابط البث الحالي (اتجرب وشغال). لو القناة غيّرته، الموقع بيحوّل تلقائيًا
// للبث المباشر الحالي للقناة عن طريق channelId.
export const HARAMAIN = [
  {
    id: 'makkah',
    name: 'المسجد الحرام',
    city: 'مكة المكرمة',
    channel: 'قناة القرآن الكريم',
    channelId: 'UCos52azQNBgW63_9uDJoPDA',
    videoId: 'IsJTAdC3-Jw',
  },
  {
    id: 'madinah',
    name: 'المسجد النبوي',
    city: 'المدينة المنورة',
    channel: 'قناة السنة النبوية',
    channelId: 'UCROKYPep-UuODNwyipe6JMw',
    videoId: '10aUPlTW8wQ',
  },
];
