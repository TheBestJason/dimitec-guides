// The one menu that every page of our four sites carries, in 14 languages. dress.js puts it in;
// the home page of www.dimitec.ca calls bar() itself. Looks: site/nav.css, behaviour: site/menu.js.
'use strict';
const HOST = { www: 'https://www.dimitec.ca', prosight: 'https://prosight.dimitec.ca', whatababy: 'https://whatababy.dimitec.ca', guides: 'https://guides.dimitec.ca' };
const NAME = { prosight: 'ProSight', whatababy: 'WhataBaby' };
const FULL = ['en', 'zh', 'fa']; // languages the whole manuals are written in
// menu, products, manuals, camera guides, help, about | for Android, for Windows | three short lines |
// all brands, model lookup | FAQ, compare camera viewers, compare baby monitor apps, write to us | our story, press
const W = {
  en: ['Menu', 'Products', 'User manuals', 'Camera guides', 'Help', 'About us', 'ProSight for Android', 'ProSight for Windows', 'Watch your cameras on a phone or tablet', 'Record your cameras on your PC (beta)', 'Baby monitor with your own IP camera', 'All camera brands', 'Look up a model', 'FAQ', 'Compare camera viewers', 'Compare baby monitor apps', 'Write to us', 'Our story', 'Press'],
  de: ['Menü', 'Produkte', 'Handbücher', 'Kamera-Anleitungen', 'Hilfe', 'Über uns', 'ProSight für Android', 'ProSight für Windows', 'Kameras auf Handy oder Tablet ansehen', 'Kameras auf dem PC aufnehmen (Beta)', 'Babyphone mit der eigenen IP-Kamera', 'Alle Kameramarken', 'Modell suchen', 'FAQ', 'Kamera-Viewer vergleichen', 'Babyphone-Apps vergleichen', 'Schreiben Sie uns', 'Unsere Geschichte', 'Presse'],
  fr: ['Menu', 'Produits', 'Modes d’emploi', 'Guides caméras', 'Aide', 'À propos', 'ProSight pour Android', 'ProSight pour Windows', 'Voir vos caméras sur téléphone ou tablette', 'Enregistrer vos caméras sur PC (bêta)', 'Babyphone avec votre propre caméra IP', 'Toutes les marques', 'Rechercher un modèle', 'FAQ', 'Comparer les lecteurs de caméras', 'Comparer les applis babyphone', 'Nous écrire', 'Notre histoire', 'Presse'],
  es: ['Menú', 'Productos', 'Manuales', 'Guías de cámaras', 'Ayuda', 'Quiénes somos', 'ProSight para Android', 'ProSight para Windows', 'Vea sus cámaras en el móvil o la tableta', 'Grabe sus cámaras en el PC (beta)', 'Vigilabebés con su propia cámara IP', 'Todas las marcas', 'Buscar un modelo', 'Preguntas frecuentes', 'Comparar visores de cámaras', 'Comparar apps de vigilabebés', 'Escríbanos', 'Nuestra historia', 'Prensa'],
  it: ['Menu', 'Prodotti', 'Manuali', 'Guide telecamere', 'Aiuto', 'Chi siamo', 'ProSight per Android', 'ProSight per Windows', 'Le telecamere su telefono o tablet', 'Registra le telecamere sul PC (beta)', 'Baby monitor con la tua telecamera IP', 'Tutte le marche', 'Cerca un modello', 'FAQ', 'Confronta i visualizzatori', 'Confronta le app baby monitor', 'Scrivici', 'La nostra storia', 'Stampa'],
  nl: ['Menu', 'Producten', 'Handleidingen', 'Cameragidsen', 'Hulp', 'Over ons', 'ProSight voor Android', 'ProSight voor Windows', 'Je camera’s op telefoon of tablet', 'Neem je camera’s op met je pc (bèta)', 'Babyfoon met je eigen IP-camera', 'Alle merken', 'Model opzoeken', 'Veelgestelde vragen', 'Cameraviewers vergelijken', 'Babyfoon-apps vergelijken', 'Schrijf ons', 'Ons verhaal', 'Pers'],
  pl: ['Menu', 'Produkty', 'Instrukcje', 'Poradniki do kamer', 'Pomoc', 'O nas', 'ProSight na Androida', 'ProSight na Windows', 'Kamery na telefonie lub tablecie', 'Nagrywanie z kamer na komputerze (beta)', 'Niania elektroniczna z własną kamerą IP', 'Wszystkie marki', 'Wyszukaj model', 'FAQ', 'Porównaj aplikacje do kamer', 'Porównaj aplikacje niani', 'Napisz do nas', 'Nasza historia', 'Dla prasy'],
  tr: ['Menü', 'Ürünler', 'Kullanım kılavuzları', 'Kamera kılavuzları', 'Yardım', 'Hakkımızda', 'Android için ProSight', 'Windows için ProSight', 'Kameralarınızı telefon veya tablette izleyin', 'Kameralarınızı bilgisayara kaydedin (beta)', 'Kendi IP kameranızla bebek monitörü', 'Tüm markalar', 'Model ara', 'SSS', 'Kamera uygulamalarını karşılaştır', 'Bebek monitörlerini karşılaştır', 'Bize yazın', 'Hikâyemiz', 'Basın'],
  ja: ['メニュー', '製品', '取扱説明書', 'カメラ設定ガイド', 'ヘルプ', '会社情報', 'ProSight（Android版）', 'ProSight（Windows版）', 'スマホやタブレットでカメラを見る', 'カメラの映像をPCに録画（ベータ版）', '手持ちのIPカメラでベビーモニター', 'すべてのブランド', '型番検索', 'よくある質問', 'カメラビューアーの比較', 'ベビーモニターアプリの比較', 'お問い合わせ', '私たちの物語', 'プレス'],
  ko: ['메뉴', '제품', '사용 설명서', '카메라 가이드', '도움말', '회사 소개', 'ProSight Android용', 'ProSight Windows용', '휴대폰이나 태블릿으로 카메라 보기', 'PC에 카메라 영상 녹화(베타)', '내 IP 카메라로 쓰는 베이비 모니터', '모든 브랜드', '모델 검색', '자주 묻는 질문', '카메라 뷰어 비교', '베이비 모니터 앱 비교', '문의하기', '우리 이야기', '보도 자료'],
  id: ['Menu', 'Produk', 'Panduan pengguna', 'Panduan kamera', 'Bantuan', 'Tentang kami', 'ProSight untuk Android', 'ProSight untuk Windows', 'Lihat kamera di ponsel atau tablet', 'Rekam kamera di PC (beta)', 'Monitor bayi dengan kamera IP sendiri', 'Semua merek', 'Cari model', 'FAQ', 'Bandingkan aplikasi kamera', 'Bandingkan aplikasi monitor bayi', 'Hubungi kami', 'Cerita kami', 'Pers'],
  'pt-br': ['Menu', 'Produtos', 'Manuais', 'Guias de câmeras', 'Ajuda', 'Sobre nós', 'ProSight para Android', 'ProSight para Windows', 'Veja suas câmeras no celular ou tablet', 'Grave suas câmeras no PC (beta)', 'Babá eletrônica com sua própria câmera IP', 'Todas as marcas', 'Buscar um modelo', 'Perguntas frequentes', 'Comparar visualizadores de câmeras', 'Comparar apps de babá eletrônica', 'Fale conosco', 'Nossa história', 'Imprensa'],
  zh: ['菜单', '产品', '使用说明书', '摄像头指南', '帮助', '关于我们', 'ProSight 安卓版', 'ProSight Windows 版', '在手机或平板上看摄像头', '把摄像头录到电脑里（测试版）', '用自己的网络摄像头做宝宝监护器', '全部品牌', '型号查询', '常见问题', '摄像头查看应用对比', '宝宝监护应用对比', '联系我们', '我们的故事', '媒体'],
  fa: ['منو', 'محصولات', 'راهنمای کاربر', 'راهنمای دوربین‌ها', 'کمک', 'دربارهٔ ما', 'ProSight برای اندروید', 'ProSight برای ویندوز', 'دیدن دوربین‌ها روی گوشی یا تبلت', 'ضبط دوربین‌ها روی رایانه (آزمایشی)', 'مانیتور کودک با دوربین IP خودتان', 'همهٔ برندها', 'جست‌وجوی مدل', 'پرسش‌های متداول', 'مقایسهٔ نمایشگرهای دوربین', 'مقایسهٔ برنامه‌های مانیتور کودک', 'برای ما بنویسید', 'داستان ما', 'رسانه‌ها'],
};
for (const [l, w] of Object.entries(W)) if (w.length !== W.en.length || w.some(x => !x)) throw Error('nav.js: ' + l + ' is not complete');
const BRANDS = [['hikvision', 'Hikvision'], ['dahua', 'Dahua'], ['reolink', 'Reolink'], ['tp-link-tapo', 'TP-Link Tapo'], ['ezviz', 'EZVIZ'], ['amcrest', 'Amcrest']];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const HOUSE = '<svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true"><path d="M17 2l15 13v17H2V15z" fill="#f26a21"/><path d="M17 2l15 13v17H17z" fill="#d9571a"/><circle cx="17" cy="20" r="7.500" fill="#fffaf0"/><circle cx="17" cy="20" r="4" fill="#123d33"/></svg>';

const codeOf = tag => { const t = tag.toLowerCase(); return t === 'zh-hans' ? 'zh' : t; };
/** The bar. site: www, prosight, whatababy or guides; lang: our folder name; at: address on that site, "/de/faq/"; menu: the language menu. */
function bar(site, lang, at, menu, tag = 'div') {
  const w = W[lang], p = lang === 'en' ? '/' : `/${lang}/`, book = FULL.includes(lang) ? p : '/';
  const here = HOST[site] + at;
  const a = (s, path, text, note, english) => {
    const url = HOST[s] ? HOST[s] + path : path, self = HOST[s] ? s === site : false, cur = url === here;
    return `<li><a href="${self ? path : url}"${cur ? ' aria-current="page"' : ''}${english ? ' hreflang="en"' : ''}><b>${esc(text)}</b>${note ? `<span>${esc(note)}</span>` : english && lang !== 'en' ? '<span>English</span>' : ''}</a></li>`;
  };
  const onlyEn = !FULL.includes(lang);
  const groups = [
    [w[1], [a('prosight', p, w[6], w[8]), a('prosight', p + 'windows/', w[7], w[9]), a('whatababy', p, 'WhataBaby', w[10])]],
    [w[2], [a('prosight', book + 'manual/', w[6], '', onlyEn), a('prosight', p + 'windows/manual/', w[7]), a('whatababy', book + 'manual/', 'WhataBaby', '', onlyEn)]],
    [w[3], [a('guides', p, w[11]), ...BRANDS.map(([s, n]) => a('guides', p + s + '/', n)), a('', 'https://thebestjason.github.io/camera-lookup/', w[12], '', true)]],
    [w[4], [a('prosight', p + 'faq/', `ProSight: ${w[13]}`), a('whatababy', p + 'faq/', `WhataBaby: ${w[13]}`), a('prosight', p + 'alternatives/', w[14]), a('whatababy', p + 'alternatives/', w[15]), a('', 'mailto:support@dimitec.ca', w[16], 'support@dimitec.ca')]],
    [w[5], [a('www', p, 'Dimitec'), a('www', p + '#story', w[17]), a('www', '/press/', w[18], '', true)]],
  ];
  const on = /\/manual\//.test(at) ? 1 : /\/(faq|alternatives)\//.test(at) ? 3 : site === 'guides' ? 2 : site === 'www' ? (at.startsWith('/press') ? 4 : -1) : 0;
  const sub = site === 'www' ? '' : `<a class="sub" href="${p}">${site === 'guides' ? esc(w[3]) : `<img src="/img/icon.png" alt="" width="26" height="26">${NAME[site]}`}</a>`;
  return `<${tag} class="top"><div class="wrap bar${sub ? ' has-sub' : ''}">
<a class="brand" href="${HOST.www === HOST[site] ? p : HOST.www + p}">${HOUSE}<span>Dimitec</span></a>${sub}
<nav class="menu" id="menu" aria-label="${esc(w[0])}">
${groups.map(([t, l], i) => `<details class="group${i === on ? ' on' : ''}" name="menu"><summary>${esc(t)}</summary><ul${i === 2 ? ' class="cols"' : ''}>${l.join('')}</ul></details>`).join('\n')}
</nav>
${menu || ''}
<button class="burger" type="button" aria-expanded="false" aria-controls="menu">${esc(w[0])}</button><!--bar--></div></${tag}>`;
}
module.exports = { bar, codeOf, langs: Object.keys(W), W, HOUSE, BRANDS };
