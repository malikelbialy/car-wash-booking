// Everything the shop owner changes lives here. Prices are examples in SAR.
const SHOP = {
  name: 'اسم مغسلتك',
  whatsapp: '966569300497',
  opens: 8, closes: 24, slotHours: 2, leadHours: 2 // Riyadh time
};
const photo = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;

const CARS = [
  { id: 'small', name: 'صغيرة', eg: 'يارس، أكسنت', factor: 0, path: 'M6 40c2-8 6-9 16-10l12-12c3-3 7-4 12-4h20c6 0 10 2 14 6l9 10c10 1 15 4 16 10v6H6z' },
  { id: 'sedan', name: 'سيدان', eg: 'كامري، سوناتا', factor: 1, path: 'M2 40c1-7 5-9 18-11l15-10c4-3 8-4 14-4h20c7 0 12 2 17 6l11 8c14 1 20 4 21 11v6H2z' },
  { id: 'suv', name: 'جيب', eg: 'لاندكروزر، تاهو', factor: 2, path: 'M4 42V31c0-3 2-5 6-6l14-2 9-13c2-3 5-4 9-4h48c5 0 8 2 10 6l5 11 9 3c3 1 4 3 4 6v10H4z' }
];

const SERVICES = [
  { id: 'out', name: 'غسيل خارجي بالبخار', mins: 45, price: [59, 69, 89], was: [79, 89, 109], img: '1608506375591-b90e1f955e4b',
    inc: ['الهيكل والزجاج', 'الجنوط والكفرات', 'تنشيف بالمايكروفايبر'] },
  { id: 'in', name: 'تنظيف داخلي', mins: 90, price: [119, 139, 169], was: [149, 169, 199], img: '1608259243654-70c070e0f6ed',
    inc: ['المقاعد والأرضيات', 'السقف وفتحات المكيف', 'الطبلون والأبواب'] },
  { id: 'polish', name: 'تلميع خارجي', mins: 180, price: [249, 299, 379], was: [299, 349, 449], img: '1704796141009-5ed5cc8ca5f3',
    inc: ['غسيل خارجي قبل التلميع', 'إزالة الخدوش السطحية', 'طبقة واكس'] },
  { id: 'full', name: 'خارجي وداخلي', mins: 120, price: [159, 189, 229], was: [198, 228, 278], img: '1611239179213-d972da54091a',
    inc: ['كل اللي في الغسيل الخارجي', 'كل اللي في التنظيف الداخلي'] }
];

const EXTRAS = [
  { id: 'engine', name: 'تنظيف المكينة', price: 49 },
  { id: 'smell', name: 'إزالة الروائح', price: 39 },
  { id: 'wheels', name: 'تلميع الكفرات', price: 25 }
];
