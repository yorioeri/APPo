import {prepareTextForSpeech} from './voiceHelpers';

export type Lang = 'fil' | 'en' | 'tl';

export const FIL: Record<string, string> = {
  Home: 'Tahanan',
  'Daily Health Summary': 'Buod ng Kalusugan Ngayon',
  Screentime: 'Oras sa Telepono',
  'APPo Social Guide': 'Gabay ni APPo sa Online',
  Social: 'Online',
  'Social Guide': 'Gabay sa Online',
  Settings: 'Mga Ayos',
  'Dark / Light': 'Madilim / Maliwanag',
  'Safe Ba?': 'Ligtas Ba?',
  'Safe Ba ’To?': 'Ligtas Ba ’To?',
  'Safe ba ito?': 'Ligtas ba ito?',
  'Suriin sa Safe Ba ’To?': 'Suriin sa Ligtas Ba ’To?',
  'APPo sa Facebook': 'Si APPo sa Facebook',
  'Tulong sa Facebook at online': 'Tulong sa Facebook at internet',
  'Scam ba o hindi?': 'Panloloko ba o hindi?',
  'Scam ba ito?': 'Panloloko ba ito?',
  Scam: 'Panloloko',
  'Parang scam ito.': 'Parang panloloko ito.',
  'Parang scam ito. Huwag munang pindutin.': 'Parang panloloko ito. Huwag munang pindutin.',
  'Halimbawa: si Lola ay nag-i-scroll sa Facebook, at nakikita ni APPo ang scam':
    'Halimbawa: nagbabasa si Lola sa Facebook, at nakikita ni APPo ang panloloko',
  'Sabihin kung ano ang nangyari. Sasabihin ko kung scam.':
    'Sabihin kung ano ang nangyari. Sasabihin ko kung panloloko.',
  'Paano ko malalaman kung scam ang post o mensahe?':
    'Paano ko malalaman kung panloloko ang post o mensahe?',
  'Minamadali kayo o may “panalo” na hindi sinalihan? Scam ito.':
    'Minamadali kayo o may “panalo” na hindi sinalihan? Panloloko ito.',
  'Kung scam o bastos ang ginagawa, piliin din ang Report.':
    'Kung panloloko o bastos ang ginagawa, piliin din ang I-report.',
  'Sabi ng post, may ₱10,000 ang seniors. Baka scam ito. May link na hindi kilala.':
    'Sabi ng post, may ₱10,000 ang mga nakatatanda. Baka panloloko ito. May hindi kilalang link.',
  'Walang halatang palatandaan ng scam, pero mag-ingat pa rin.':
    'Walang halatang palatandaan ng panloloko, pero mag-ingat pa rin.',
  'Mag-video call': 'Tumawag gamit ang video',
  'Paano mag-video call sa pamilya?': 'Paano tumawag gamit ang video sa pamilya?',
  'Mag-share ng litrato': 'Magbahagi ng litrato',
  'Paano mag-share ng litrato?': 'Paano magbahagi ng litrato?',
  'Like, Share, Comment': 'Gusto, Ibahagi, Komento',
  'Ano ang ibig sabihin ng Like, Share, at Comment?':
    'Ano ang ibig sabihin ng Gusto, Ibahagi, at Komento?',
  'Like: ipinapakita na gusto ninyo ito.': 'Gusto: ipinapakita na gusto ninyo ito.',
  'Comment: sumusulat ng sagot sa post.': 'Komento: sumusulat ng sagot sa post.',
  'Share: ipinapasa ang post sa iba.': 'Ibahagi: ipinapasa ang post sa iba.',
  'Huwag mag-share kung hindi sigurado.': 'Huwag magbahagi kung hindi sigurado.',
  'Mag-message': 'Magpadala ng mensahe',
  'Paano mag-message sa pamilya ko?': 'Paano magpadala ng mensahe sa pamilya ko?',
  'Puwede ring i-tap ang mikropono para magsalita, tapos i-tap ang send.':
    'Puwede ring pindutin ang mikropono para magsalita, tapos pindutin ang ipadala.',
  'Hindi dapat i-post': 'Hindi dapat ibahagi',
  'I-block ang nanggugulo': 'Harangan ang nanggugulo',
  'Paano i-block ang nanggugulo?': 'Paano harangan ang nanggugulo?',
  'Piliin ang Block, tapos kumpirmahin.': 'Piliin ang Harangan, tapos kumpirmahin.',
  'Buksan ang camera': 'Buksan ang kamera',
  'Isara ang camera': 'Isara ang kamera',
  'Ituro ang camera': 'Ituro ang kamera',
  'Walang camera dito — pumili ng litrato mula sa gallery.':
    'Walang kamera dito — pumili ng litrato sa aparato.',
  'Walang nakitang camera sa device na ito.': 'Walang nakitang kamera sa aparatong ito.',
  'Subukan muli ang camera': 'Subukan muli ang kamera',
  'Pumili ng litrato sa device': 'Pumili ng litrato sa aparato',
  'Pumili sa gallery': 'Pumili ng litrato',
  'Bukas lang ang camera habang ginagamit. Walang sine-save.':
    'Bukas lang ang kamera habang ginagamit. Walang itinatabi.',
  'Pause / Resume': 'Ihinto / Ituloy',
  Like: 'Gusto',
  Comment: 'Komento',
  Share: 'Ibahagi',
  Flash: 'Ilaw',
  link: 'kawing',
  'Mag-click dito': 'Pindutin dito',
  'Offline Mode — Gumagamit ng lokal na data.': 'Walang Internet — Gumagamit ng naka-save na data.',
  'I-install ang APPo sa Phone': 'Ilagay ang APPo sa Telepono',
  'I-install sa iPhone / iPad': 'Ilagay sa iPhone o iPad',
  '1. Tap the Share button in Safari toolbar.': '1. Pindutin ang Share sa ibaba o itaas ng Safari.',
  '2. Scroll down and tap Add to Home Screen.': '2. Bumaba at pindutin ang Idagdag sa Home Screen.',
  'I-test ang halimbawa': 'Subukan ang halimbawa',
  'I-clear ang listahan': 'Burahin ang listahan',
  'I-paste dito ang SMS, chat, o link na gusto ninyong ipasuri…':
    'Ilagay dito ang mensahe o kawing na gusto ninyong ipasuri…',
  'I-paste ang post o balita na gusto ninyong basahin o suriin…':
    'Ilagay ang post o balita na gusto ninyong basahin o suriin…',
  'I-paste ang sariling post': 'Ilagay ang sariling post',
  'Basahin ang naka-paste': 'Basahin ang inilagay',
  'I-paste ang anumang post o mensahe para basahin, palakihin, o suriin.':
    'Ilagay ang anumang post o mensahe para basahin, palakihin, o suriin.',
  'Pumili po sa listahan o mag-type ng tanong.': 'Pumili po sa listahan o magsulat ng tanong.',
  'Okay na': 'Ayos na',
  'A+ Malaking text': 'A+ Malaking sulat',
  'A+ Malaki': 'A+ Mas Malaki',
  'A− Maliit': 'A− Mas Maliit',
  'Palakihin ang text': 'Palakihin ang sulat',
  'Paliitin ang text': 'Paliitin ang sulat',
  'Mataas na contrast': 'Mas Malinaw ang Kulay',
  'Walang nakikinig o nanonood sa background.': 'Walang nakikinig o nanonood nang palihim.',
  'Burahin ang data': 'Burahin ang mga nakatabi',
  'Nabura na ang data.': 'Nabura na ang mga nakatabi.',
  'Linawin ang text': 'Palinawin ang sulat',
  'Maliit na text': 'Maliit na sulat',
  'Walang nakitang text sa larawan.': 'Walang nakitang sulat sa larawan.',
  'Sige po, naitakda na ang laki ng text.': 'Sige po, naitakda na ang laki ng sulat.',
  'Pinalaki ko na po ang text. Pindutin ang Okay na kapag sapat na.':
    'Pinalaki ko na po ang sulat. Pindutin ang Ayos na kapag sapat na.',
  'Settings at pag-aayos ng app': 'Mga ayos ng APPo',
  'Bagong SMS': 'Bagong Mensahe',
  'Walang bagong SMS.': 'Walang bagong mensahe.',
  'Awtomatikong suriin ang SMS': 'Awtomatikong suriin ang mensahe',
  'May bagong SMS. Sinuri na ni APPo.': 'May bagong mensahe. Sinuri na ni APPo.',
  'Huwag ibigay ang OTP, password, o PIN kahit kanino.':
    'Huwag ibigay ang kodigo, password, o PIN kahit kanino.',
  'Huwag mag-post ng litrato ng ID, ATM card, o resibong may account number.':
    'Huwag magbahagi ng litrato ng ID, ATM card, o resibong may numero ng account.',
  'Huwag ilagay ang buong birthday, address, o kung kailan kayo wala sa bahay.':
    'Huwag ilagay ang buong kaarawan, tirahan, o kung kailan kayo wala sa bahay.',
  'Buksan ang Social Guide': 'Buksan ang Gabay sa Online',
  'Suriin ang mensahe o link': 'Suriin ang mensahe o kawing',
  'Mas simple po': 'Mas madaling paliwanag',
  'Paki-explain nang mas simple.': 'Pakipaliwanag nang mas madali.',
  'Hindi available ang boses. Basahin na lang po ang text.':
    'Hindi magamit ang boses ngayon. Basahin na lang po ang nakasulat.',
  'Naabot ang daily voice limit (10/araw). Gamit muna ang boses ng device; magdagdag ng billing key sa Settings > Secrets.':
    'Naabot ang takdang limit ng boses sa araw na ito (10 bawat araw). Boses muna ng aparato ang gagamitin; magdagdag ng billing key sa Settings > Secrets.',
  'Aling Nena’s Kitchen': 'Kusina ni Aling Nena',
  'BREAKING! Lahat ng senior citizen ay makakatanggap ng ₱10,000 sa susunod na linggo. Mag-register agad gamit ang link na ito: http://bit.ly/senior10k':
    'BALITA! Lahat ng nakatatanda ay makakatanggap ng ₱10,000 sa susunod na linggo. Magpatala agad gamit ang kawing na ito: http://bit.ly/senior10k',
  'URGENT: Na-lock ang account mo. Click http://bit.ly/gcash-verify at ibigay ang OTP ngayon din.':
    'MADALIAN: Na-lock ang account mo. Pindutin ang http://bit.ly/gcash-verify at ibigay ang kodigong OTP ngayon din.',
  'Congratulations! You won ₱50,000. Click this link now to claim your prize! http://bit.ly/claim-now':
    'Binabati kita! Nanalo ka ng ₱50,000. Pindutin ang kawing na ito para makuha ang premyo! http://bit.ly/claim-now',
  'May kinalaman sa pera o account.': 'May kinalaman sa pera o bangko.',
  'Humihingi ng code o password.': 'Humihingi ng kodigo o password.',
  'Pinapa-install ang app.': 'May pinapa-download na app.',
  'Puwedeng laktawan ang setup.': 'Puwedeng laktawan ang paunang ayos.',
  'I-save': 'Itala',
  'I-tap ang “Ano’ng iniisip mo?” sa itaas.': 'Pindutin ang “Ano’ng iniisip mo?” sa itaas.',
  'I-tap ang Photo, tapos pumili ng litrato.': 'Pindutin ang Litrato, tapos pumili ng larawan.',
  'I-tap ang Post.': 'Pindutin ang Ibahagi.',
  'I-tap ang search at i-type ang pangalan ng kausap.': 'Pindutin ang hanapin at isulat ang pangalan ng kausap.',
  'I-tap ang icon ng video camera sa itaas.': 'Pindutin ang larawan ng video kamera sa itaas.',
  'I-tap ang tatlong tuldok (…).': 'Pindutin ang tatlong tuldok (…).',
  'Hintayin silang sumagot. Ang pulang button ay pangtapos ng tawag.':
    'Hintayin silang sumagot. Ang pulang pindutan ay pangtapos ng tawag.',
  'Tingnan kung sino ang nag-post. Opisyal ba ang page?':
    'Tingnan kung sino ang nagbahagi. Opisyal ba ang pahina?',
  'Hanapin kung may ibang kilalang news source na nag-uulat nito.':
    'Hanapin kung may ibang kilalang balita na nag-uulat nito.',
  'Mag-ingat sa post na sobrang madiin o nagsasabing “i-share agad!”. Kung duda, huwag i-share.':
    'Mag-ingat sa balitang nagmamadali o nagsasabing “ibahagi agad!”. Kung duda, huwag ibahagi.',
  'Hindi pinayagan ang kamera. Puwedeng pumili ng litrato mula sa device.':
    'Hindi pinayagan ang kamera. Puwedeng pumili ng litrato mula sa aparato.',
  'Floating Companion': 'Kasamang Nakalutang',
  'Buksan sa ibabaw ng ibang app': 'Buksan sa ibabaw ng ibang app',
  'Isara ang Floating APPo': 'Isara ang Nakalutang na APPo',
  'Naka-lutang sa ibabaw ng ibang app': 'Nakalutang sa ibabaw ng ibang app',
  'I-overlay sa Facebook o ibang app gamit ang floating window. Puwede ring mag-copy o mag-Share ng post papunta sa APPo.':
    'Ilutang si APPo sa ibabaw ng Facebook o ibang app. Puwede ring kopyahin o ibahagi ang post papunta sa APPo.',
  'Buksan ang Facebook': 'Buksan ang Facebook',
  'Subukan muna dito': 'Subukan muna dito',
  'Basahin ang screen': 'Basahin ang screen',
  'Basahin muli ang screen': 'Basahin muli ang screen',
  'I-paste ang kinopya': 'Ilagay ang kinopya',
  'Itigil ang pagbasa': 'Itigil ang pagbasa',
  'Binabasa ni APPo ang nasa screen…': 'Binabasa ni APPo ang nasa screen…',
  'Hindi mabasa ang nasa screen ngayon. Pakisubukan muli.':
    'Hindi mabasa ang nasa screen ngayon. Pakisubukan muli.',
  'Kinansela o hindi pinayagan ang pagbabasa ng screen.':
    'Kinansela o hindi pinayagan ang pagbabasa ng screen.',
  'Hindi available ang pagbabasa ng screen sa browser na ito. Puwedeng mag-copy at mag-paste ng post.':
    'Hindi magamit ang pagbabasa ng screen sa browser na ito. Puwedeng kopyahin at ilagay ang post.',
  'Walang naka-copy na text ngayon. Mag-copy muna sa Facebook.':
    'Walang nakopyang sulat ngayon. Kopyahin muna sa Facebook.',
  'Kinopya mula sa clipboard': 'Kinopya mula sa aparato',
  'Hindi mabasa ang clipboard. I-paste na lang sa kahon.':
    'Hindi mabasa ang kinopya. Ilagay na lang sa kahon.',
  'Puwedeng i-paste nang mano-mano sa kahon sa ibaba.':
    'Puwedeng ilagay nang mano-mano sa kahon sa ibaba.',
  'I-paste dito ang post mula sa Facebook para basahin o suriin…':
    'Ilagay dito ang post mula sa Facebook para basahin o suriin…',
  'Buksan ang Facebook, i-copy ang post o i-share sa APPo para mabasa at masuri ko ito.':
    'Buksan ang Facebook, kopyahin ang post o ibahagi sa APPo para mabasa at masuri ko ito.',
  'Kasama sa Facebook at online': 'Kasama sa Facebook at internet',
  'Handang tumulong sa Facebook': 'Handang tumulong sa Facebook',
  'Mag-copy ng post o i-Share sa APPo.': 'Kopyahin ang post o Ibahagi sa APPo.',
  'Sa Facebook: i-tap ang Share → APPo o i-Copy ang post.':
    'Sa Facebook: pindutin ang Ibahagi → APPo o Kopyahin ang post.',
  'Bukas na ang Floating APPo sa ibabaw ng screen.':
    'Bukas na ang Nakalutang na APPo sa ibabaw ng screen.',
  'Bukas ang Floating APPo. Puwede na kayong lumipat sa Facebook.':
    'Bukas ang Nakalutang na APPo. Puwede na kayong lumipat sa Facebook.',
  'Hindi sinusuportahan ng browser na ito ang floating window sa labas, kaya binuksan ko ang tagabasa dito.':
    'Hindi pinapayagan ng browser na ito ang lumulutang na bintana sa labas, kaya binuksan ko ang tagabasa dito.',
  'Hindi pinapayagan ang floating window sa loob ng preview frame. Buksan ang app sa bagong browser tab o gamitin ang tagabasa dito.':
    'Hindi pinapayagan ang lumulutang na bintana sa loob ng preview frame. Buksan ang app sa bagong browser tab o gamitin ang tagabasa dito.',
  'Nasa screen': 'Nasa screen',
  'Ibinahagi mula sa Facebook / app': 'Ibinahagi mula sa Facebook / app',
  'Boses ni APPo': 'Boses ni APPo',
  Babae: 'Babae',
  Lalaki: 'Lalaki',
  Bata: 'Bata',
  'I-tap ang kahit anong post o ang bilog na APPo sa sulok para basahin at suriin.':
    'Pindutin ang kahit anong post o ang bilog na APPo sa sulok para basahin at suriin.',
  'Suriin / Tanong': 'Suriin o Tanong',
  Nagustuhan: 'Nagustuhan',
  'Pahintulot sa pagbasa ng SMS': 'Pahintulot sa pagbasa ng SMS',
  'Pahihintulutan ba ninyo si APPo na basahin at suriin ang inyong mga natanggap na SMS para makita agad kung may scam? Hindi ito itinatago o pinapasa sa ibang tao.':
    'Pahihintulutan ba ninyo si APPo na basahin at suriin ang inyong mga natanggap na mensahe (SMS) para makita agad kung may panloloko? Hindi ito iniimbak o ipinapasa sa ibang tao.',
  'Payagan ang SMS': 'Payagan ang SMS',
  'Huwag muna': 'Huwag muna',
  'May pahintulot sa pagbasa ng SMS': 'May pahintulot sa pagbasa ng SMS',
  'Naka-off ang pagbasa ng SMS. Puwede pa ring mag-paste ng mensahe sa ibaba o payagan anumang oras.':
    'Nakapatay ang pagbasa ng SMS. Puwede pa ring ilagay ang mensahe sa ibaba o payagan anumang oras.',
  Bawiin: 'Bawiin',
  'Binawi ang pahintulot sa pagbasa ng SMS.': 'Binawi ang pahintulot sa pagbasa ng mensahe.',
  'Payagan muna ang pagbasa ng SMS bago i-on ang awtomatikong pagsuri.':
    'Payagan muna ang pagbasa ng SMS bago buksan ang awtomatikong pagsuri.',
  'I-scan ang mga SMS ng Device': 'Suriin ang mga SMS ng Aparato',
  'Basahin ang SMS file o Screenshot': 'Pumili ng SMS file o Litrato',
  'Kunin ang kinopyang SMS': 'Kunin ang kinopyang SMS',
  'Suriin ang sample inbox': 'Subukan ang sample inbox',
  'Sa browser, hindi direktang mabuksan ang inbox ng telepono kaya puwedeng mag-upload ng SMS backup file (.xml, .csv, .txt), screenshot ng SMS, o kunin ang kinopyang mensahe.':
    'Sa browser, hindi direktang mabuksan ang inbox ng telepono kaya puwedeng pumili ng SMS backup file (.xml, .csv, .txt), litrato ng SMS, o kunin ang kinopyang mensahe.',
  'Walang nakitang SMS sa napiling file.': 'Walang nakitang mensahe sa napiling file.',
  'Hindi pinapayagan ng browser ang direktang pagbasa ng inbox. Mag-upload ng SMS file o screenshot, o kunin ang kinopyang SMS.':
    'Hindi pinapayagan ng browser ang direktang pagbasa ng inbox. Pumili ng SMS file o litrato, o kunin ang kinopyang SMS.',
  'Kinopyang SMS': 'Kinopyang SMS',
  'Sinusuri ang mga SMS ng device…': 'Sinusuri ni APPo ang mga SMS ng aparato…',
  'Walang naka-copy na SMS sa clipboard. Kopyahin muna ang text sa inyong Messages app.':
    'Walang nakopyang SMS ngayon. Kopyahin muna ang mensahe sa inyong Messages app.',
  'Pinayagan na ang pagbasa at pagsuri ng SMS.': 'Pinayagan na ang pagbasa at pagsuri ng SMS.',
  'Pinayagan ang SMS': 'Pinayagan ang SMS',
  'Pinayagan ang kamera, mikropono, at SMS.': 'Pinayagan ang kamera, mikropono, at SMS.',
  SMS: 'SMS',
  'Halimbawa: nagtatanong si Lola kay APPo kung paano gamitin ang Facebook':
    'Halimbawa: nagtatanong si Lola kay APPo kung paano gamitin ang Facebook',
  'Paano mag-share?': 'Paano magbahagi?',
  'Pindutin ang Litrato, tapos piliin ang Ibahagi.': 'Pindutin ang Litrato, tapos piliin ang Ibahagi.',
  'Pindutin ang mikropono at sabihin ang natanggap na text, tawag, o link. Sasabihin ni APPo kung scam ito.':
    'Pindutin ang mikropono at sabihin ang natanggap na mensahe, tawag, o kawing. Sasabihin ni APPo kung panloloko ito.',
  'Pindutin para magsalita': 'Pindutin para magsalita',
  'Subukan ang halimbawang kuwento': 'Subukan ang halimbawang kuwento',
  'Ikinuwento gamit ang mikropono': 'Ikinuwento gamit ang mikropono',
  'Halimbawang kuwento': 'Halimbawang kuwento',
  'Tagabantay sa Scam': 'Tagabantay sa Scam',
  'Kausapin si': 'Kausapin si',
  'tungkol sa nangyari': 'tungkol sa nangyari',
  'Mag-upload ng screenshot o mensahe': 'Pumili ng litrato o mensahe',
  'Kung may litrato ng text o chat, i-upload ito o i-paste sa ibaba para masuri ni APPo.':
    'Kung may litrato ng mensahe o usapan, pumili ng larawan o ilagay sa ibaba para masuri ni APPo.',
  'Mag-upload ng screenshot': 'Pumili ng litrato ng mensahe',
  'Na-upload na screenshot ng mensahe': 'Napiling litrato ng mensahe',
  'O i-paste dito ang SMS, chat, o link na gusto ninyong ipasuri…':
    'O ilagay dito ang mensahe o kawing na gusto ninyong ipasuri…',
  'Screenshot ng mensahe': 'Litrato ng mensahe',
  'Handang tumulong sa inyo': 'Handang tumulong sa inyo',
  'Mga karaniwang tanong': 'Mga karaniwang tanong',
  'Pinakabagong mensahe sa itaas': 'Pinakabagong mensahe sa itaas',
  Ikaw: 'Ikaw',
  Bumalik: 'Bumalik',
  'Usapan kay APPo': 'Usapan kay APPo',
  'Alaga ngayong araw': 'Alaga ngayong araw',
  'Pumili ng folder sa ibaba para tingnan o i-update.': 'Pumili ng folder sa ibaba para tingnan o i-update.',
};

export const FILP: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [/^(\d+) min ngayong araw$/, m => `${m[1]} minuto ngayong araw`],
];

export const EN: Record<string, string> = {
  Home: 'Home',
  'Daily Health Summary': 'Daily Health Summary',
  Settings: 'Settings',
  'Dark / Light': 'Dark / Light',
  'Pause / Resume': 'Pause / Resume',
  Like: 'Like',
  Comment: 'Comment',
  Share: 'Share',
  Flash: 'Flash',
  link: 'link',
  oras: 'hrs',
  'Mano po!': 'Bless me, Lola!',
  'Isang apo na nagmamano sa kaniyang lola sa harap ng bahay kubo':
    'A grandchild greeting their grandmother warmly in front of a nipa hut',
  Social: 'Social',
  'Social Guide': 'Social Guide',
  'APPo Social Guide': 'APPo Social Guide',
  'Parang scam ito. Huwag munang pindutin.': 'This looks like a scam. Don’t tap it yet.',
  'Mag-click dito': 'Click here',
  'Halimbawa: si Lola ay nag-i-scroll sa Facebook, at nakikita ni APPo ang scam':
    'Example: Lola scrolls through Facebook, and APPo spots a scam',
  Kagabi: 'Last night',
  Lin: 'Sun',
  Lun: 'Mon',
  Mar: 'Tue',
  Miy: 'Wed',
  Huw: 'Thu',
  Biy: 'Fri',
  Sab: 'Sat',
  'Kaawaan ka ng Diyos.': 'God bless you.',
  'Ano ’To?': 'What’s This?',
  'Safe Ba ’To?': 'Is This Safe?',
  'Safe Ba?': 'Safe?',
  Alaga: 'Care',
  'Alaga sa Katawan': 'Body Care',
  'Ano ang kailangan ninyo?': 'What do you need?',
  'Mga paalala': 'Reminders',
  'Mga Paalala': 'Reminders',
  'Iturо at alamin': 'Point and learn',
  'Ituro at alamin': 'Point and learn',
  'Scam ba o hindi?': 'Scam or not?',
  Pahinga: 'Rest',
  'Tulong sa Facebook at online': 'Help with Facebook and online',
  Gamot: 'Medicine',
  Screentime: 'Screen time',
  '3.5 oras ngayong araw': '3.5 hours today',
  'Tapos na lahat': 'All done',
  'Walang gamot': 'No medicine',
  'Walang paalala': 'No reminders',
  'Palakihin ang text': 'Bigger text',
  Magsalita: 'Speak',
  'Magdagdag ng paalala': 'Add a reminder',
  'Magdagdag ng gamot': 'Add medicine',
  'Okay na': 'Done',
  'A+ Malaki': 'A+ Large',
  'A− Maliit': 'A− Small',
  'Mataas na contrast': 'High contrast',
  'Walang nakikinig o nanonood sa background.': 'Nobody is listening or watching in the background.',
  'Burahin ang data': 'Delete data',
  Isara: 'Close',
  'Nakikinig po ako…': 'I am listening…',
  'Bukas ang mikropono — magsalita na po': 'Microphone is on — please speak',
  'Bukas ang mikropono (simulated)': 'Microphone is on (simulated)',
  'Ano itong nakita ko sa Facebook?': 'What is this I saw on Facebook?',
  'Basahin ko po ba o ipaliwanag?': 'Should I read it or explain it?',
  'Buksan ang Social Guide': 'Open Social Guide',
  'Alalay sa araw-araw. Kasama sa bawat tanong.': 'Your daily helper. With you for every question.',
  'Ako si APPo. Tutulong ako sa kalusugan, pag-unawa, at kaligtasan online.':
    'I am APPo. I help with health, understanding things, and staying safe online.',
  Wika: 'Language',
  'Mas madaling basahin': 'Easier to read',
  'A+ Malaking text': 'A+ Large text',
  Matingkad: 'High contrast',
  Magsimula: 'Start',
  'Puwedeng laktawan ang setup.': 'You can skip the setup.',
  'I-tap kapag nakita na ang paalala. Iskedyul ng doktor lang ang ilagay.':
    'Tap when you see the reminder. Only enter your doctor’s schedule.',
  Naghihintay: 'Waiting',
  'Nakita ang paalala': 'Reminder seen',
  'Walang gamot na nakalista.': 'No medicine listed.',
  'Gamot sa presyon': 'Blood pressure medicine',
  Bitamina: 'Vitamin',
  'Gamot sa gabi': 'Night medicine',
  'Kay Jun-Jun at sa inyo. I-tap ang bilog kapag tapos na.': 'From Jun-Jun and you. Tap the circle when done.',
  'Uminom ng tubig bago mag-almusal.': 'Drink water before breakfast.',
  'Dalhin ang payong at susi paglabas ng bahay.': 'Bring your umbrella and keys when leaving the house.',
  'Tawagan si Jun-Jun bago mag-tanghali.': 'Call Jun-Jun before noon.',
  'I-lock ang pinto at patayin ang kalan bago matulog.': 'Lock the door and turn off the stove before bed.',
  'Bago lumabas': 'Before going out',
  'Bago matulog': 'Before bed',
  Tulog: 'Sleep',
  'Tantiya lang, galing sa oras na inilagay ninyo.': 'Just an estimate, from the times you entered.',
  Matulog: 'Bedtime',
  Gumising: 'Wake up',
  'I-save': 'Save',
  'Mga nakaraang gabi': 'Past nights',
  'Bagong gamot': 'New medicine',
  'Pangalan ng gamot': 'Medicine name',
  'Bagong paalala': 'New reminder',
  'Ano ang paalala?': 'What is the reminder?',
  'Anong oras?': 'What time?',
  Kanselahin: 'Cancel',
  'Iskedyul ng doktor lang ang ilagay.': 'Only enter your doctor’s schedule.',
  'Ituro ang camera': 'Point the camera',
  '1 Ituro': '1 Point',
  '2 Kunan': '2 Snap',
  '3 Basahin': '3 Read',
  'Babasahin ko po para sa inyo. (Sample na gamot)': 'I will read it for you. (Sample medicine)',
  'Buksan ang camera': 'Open camera',
  'Subukan: malabong litrato': 'Try: blurry photo',
  'Ano ang puwedeng ituro?': 'What can you point at?',
  Pagkain: 'Food',
  'Maliit na text': 'Small text',
  Bagay: 'Things',
  'Nabasa (sample)': 'Read (sample)',
  'Uminom ng 1 tablet kada 4 hanggang 6 na oras kung kinakailangan.': 'Take 1 tablet every 4 to 6 hours if needed.',
  'Huwag lumampas sa 8 tablet sa loob ng 24 oras.': 'Do not take more than 8 tablets in 24 hours.',
  'Itago sa malamig at tuyong lugar.': 'Keep in a cool, dry place.',
  Basahin: 'Read aloud',
  Palakihin: 'Enlarge',
  'Itanong kay APPo': 'Ask APPo',
  'Ano po ito?': 'What is this?',
  'Ano ang tatandaan?': 'What should I remember?',
  'Mas simple po': 'Simpler please',
  'Ano ang dapat kong tandaan?': 'What should I remember?',
  'Paki-explain nang mas simple.': 'Please explain more simply.',
  'Paracetamol po, 500 mg bawat tableta.': 'This is Paracetamol, 500 mg per tablet.',
  '1 tablet kada 4–6 oras kung kailangan. Hindi hihigit sa 8 sa isang araw. Duda? Itanong sa parmasyutiko.':
    '1 tablet every 4 to 6 hours if needed. No more than 8 a day. Not sure? Ask the pharmacist.',
  'Isang tableta lang bawat beses. Huwag sobra sa 8 sa isang araw.':
    'Only one tablet at a time. Not more than 8 a day.',
  'Malabo ang litrato': 'Photo is blurry',
  'Malabo po. Kunan muli sa maliwanag.': 'Too blurry. Please retake it in better light.',
  'Malabo po o madilim ang kuha. Kunan muli sa maliwanag.':
    'The photo looks blurry or too dark. Please retake it in brighter light.',
  'Nakitang bagay o label': 'Detected item or label',
  'Kunan muli': 'Retake',
  'Label ng gamot': 'Medicine label',
  'Ituro sa label. Siguraduhing maliwanag.': 'Point at the label. Make sure it is bright.',
  'Ituro ang likod ng pakete.': 'Point at the back of the package.',
  'Ituro ang maliit na sulat. Papalakihin ko.': 'Point at the small writing. I will enlarge it.',
  'Ituro ang bagay. Sasabihin ko kung hindi sigurado.': 'Point at the thing. I will say if I am not sure.',
  'Test: malabo': 'Test: blurry',
  'Binabasa ni APPo…': 'APPo is reading…',
  'Sa totoong app, makakapili kayo ng litrato mula sa gallery.':
    'In the real app, you can pick a photo from your gallery.',
  'Walang camera dito. Sample na larawan ang gamit.': 'No camera here. Using a sample picture.',
  'Bukas lang ang camera habang ginagamit. Walang sine-save.':
    'The camera is only on while in use. Nothing is saved.',
  'Bagong SMS': 'New SMS',
  'Awtomatikong suriin': 'Check automatically',
  'Walang bagong SMS.': 'No new SMS.',
  Bago: 'New',
  'Subukan: may bagong SMS': 'Try: a new SMS arrives',
  'Totoong app: Android lang, kailangan ng permiso sa SMS.': 'Real app: Android only, needs SMS permission.',
  'Ikuwento ang nangyari': 'Tell what happened',
  'Sabihin kung ano ang nangyari. Sasabihin ko kung scam.':
    'Say what happened. I will tell you if it is a scam.',
  Itigil: 'Stop',
  'Tapos na': 'Done',
  'Ikuwento ang nangyari.': 'Tell me what happened.',
  'Sample na kuwento (simulated).': 'Sample story (simulated).',
  'Mataas ang panganib': 'High risk',
  'Kahina-hinala': 'Suspicious',
  'Mukhang ligtas': 'Looks safe',
  Scam: 'Scam',
  'Parang scam ito.': 'This looks like a scam.',
  'Medyo kahina-hinala ito.': 'This looks a bit suspicious.',
  'Walang kahina-hinala dito.': 'Nothing suspicious here.',
  'Huwag pindutin o sumagot.': 'Do not tap or reply.',
  'Itanong sa pamilya.': 'Ask family.',
  'Huwag pindutin o sumagot. Itanong sa pamilya.': 'Do not tap or reply. Ask family.',
  'Itanong muna sa pamilya.': 'Ask family first.',
  Pakinggan: 'Listen',
  'May link na pinapapindot.': 'Asks you to tap a link.',
  'Hindi inaasahang premyo o pera.': 'Unexpected prize or money.',
  'Humihingi ng code o password.': 'Asks for a code or password.',
  'Minamadali kayo.': 'Rushing you.',
  'May kinalaman sa pera o account.': 'Involves money or an account.',
  'Pinapa-install ang app.': 'Asks you to install an app.',
  'May nagpakilala na hindi kilala.': 'Someone unknown is claiming to be someone.',
  'Pinapasekreto.': 'Asks you to keep it secret.',
  'May hinihingi sa inyo.': 'Asking you for something.',
  'URGENT: Na-lock ang account mo. Click http://bit.ly/gcash-verify at ibigay ang OTP ngayon din.':
    'URGENT: Your account is locked. Click http://bit.ly/gcash-verify and give the OTP right now.',
  'Lola, nasa bahay na po ako mamaya. Magdadala ako ng ulam. Ingat po!':
    'Lola, I will be home later. I will bring food. Take care!',
  'Congratulations! You won ₱50,000. Click this link now to claim your prize! http://bit.ly/claim-now':
    'Congratulations! You won ₱50,000. Click this link now to claim your prize! http://bit.ly/claim-now',
  'Tumawag po ang nagpakilalang taga-bangko. Hinihingi niya ang OTP ko at minamadali ako agad.':
    'A caller said he was from the bank. He asks for my OTP and is rushing me.',
  'Bukas ang awtomatikong pagsuri.': 'Automatic checking is on.',
  'Sarado ang awtomatikong pagsuri.': 'Automatic checking is off.',
  'May bagong SMS. Sinuri na ni APPo.': 'New SMS. APPo already checked it.',
  'APPo sa Facebook': 'APPo on Facebook',
  'Nasa sulok si APPo. I-tap siya para sa tulong.': 'APPo stays in the corner. Tap APPo for help.',
  Subukan: 'Try it',
  'Totoong app: Android, kailangan ng permiso. iPhone, share sheet.':
    'Real app: Android needs permission. iPhone uses the share sheet.',
  'Kausapin si APPo': 'Talk to APPo',
  'Pumili ng tanong o mag-type. (Sample na sagot)': 'Pick a question or type. (Sample answers)',
  'Magandang araw po! Ano ang gusto ninyong malaman? Pumili sa ibaba.':
    'Hello! What would you like to know? Pick below.',
  'Mag-video call': 'Video call',
  'Scam ba ito?': 'Is it a scam?',
  'Mag-share ng litrato': 'Share a photo',
  'Mag-message': 'Send a message',
  'Totoo ba ang balita?': 'Is the news true?',
  'Hindi dapat i-post': 'Do not post',
  'I-block ang nanggugulo': 'Block a troublemaker',
  'Paano mag-video call sa pamilya?': 'How do I video call my family?',
  'Paano ko malalaman kung scam ang post o mensahe?': 'How do I know if a post or message is a scam?',
  'Paano mag-share ng litrato?': 'How do I share a photo?',
  'Ano ang ibig sabihin ng Like, Share, at Comment?': 'What do Like, Share, and Comment mean?',
  'Paano mag-message sa pamilya ko?': 'How do I message my family?',
  'Paano malalaman kung totoo ang balita?': 'How do I know if news is true?',
  'Ano ang hindi dapat ibahagi online?': 'What should I not share online?',
  'Paano i-block ang nanggugulo?': 'How do I block someone who is bothering me?',
  'Buksan ang Messenger.': 'Open Messenger.',
  'Piliin ang pangalan ng taong tatawagan.': 'Choose the name of the person to call.',
  'I-tap ang icon ng video camera sa itaas.': 'Tap the video camera icon at the top.',
  'Hintayin silang sumagot. Ang pulang button ay pangtapos ng tawag.':
    'Wait for them to answer. The red button ends the call.',
  'Kailangan ng internet.': 'You need internet.',
  'May pinapapindot na link o pinapa-install na app? Mag-ingat.':
    'A link to tap or an app to install? Be careful.',
  'Humihingi ng code, password, o pera? Huwag magbigay.':
    'Asking for a code, password, or money? Do not give it.',
  'Minamadali kayo o may “panalo” na hindi sinalihan? Scam ito.':
    'Rushing you, or a “win” you never entered? It is a scam.',
  'Mag-ingat po palagi.': 'Always be careful.',
  'I-tap ang “Ano’ng iniisip mo?” sa itaas.': 'Tap “What’s on your mind?” at the top.',
  'I-tap ang Photo, tapos pumili ng litrato.': 'Tap Photo, then pick a picture.',
  'Piliin kung sino ang makakakita, halimbawa Friends lang.': 'Choose who can see it, for example Friends only.',
  'I-tap ang Post.': 'Tap Post.',
  'Baka bahagyang iba ang itsura.': 'It may look a little different.',
  'Like: ipinapakita na gusto ninyo ito.': 'Like: shows that you like it.',
  'Comment: sumusulat ng sagot sa post.': 'Comment: write a reply to the post.',
  'Share: ipinapasa ang post sa iba.': 'Share: pass the post on to others.',
  'Huwag mag-share kung hindi sigurado.': 'Do not share if you are not sure.',
  'I-tap ang search at i-type ang pangalan ng kausap.': 'Tap search and type the name of the person.',
  'Piliin ang pangalan, tapos isulat ang mensahe sa ibaba.': 'Choose the name, then write your message at the bottom.',
  'Puwede ring i-tap ang mikropono para magsalita, tapos i-tap ang send.':
    'You can also tap the microphone to speak, then tap send.',
  'Tingnan kung sino ang nag-post. Opisyal ba ang page?': 'Check who posted it. Is the page official?',
  'Tingnan ang petsa. Baka luma na ang balita.': 'Check the date. The news may be old.',
  'Hanapin kung may ibang kilalang news source na nag-uulat nito.':
    'See if other known news sources report it too.',
  'Mag-ingat sa post na sobrang madiin o nagsasabing “i-share agad!”. Kung duda, huwag i-share.':
    'Be careful with posts that are too pushy or say “share now!”. If in doubt, do not share.',
  'Huwag ibigay ang OTP, password, o PIN kahit kanino.': 'Never give your OTP, password, or PIN to anyone.',
  'Huwag mag-post ng litrato ng ID, ATM card, o resibong may account number.':
    'Do not post photos of IDs, ATM cards, or receipts with account numbers.',
  'Huwag ilagay ang buong birthday, address, o kung kailan kayo wala sa bahay.':
    'Do not post your full birthday, address, or when you are away from home.',
  'Kung hindi sigurado, itanong muna sa pamilya.': 'If you are not sure, ask family first.',
  'Buksan ang profile ng taong nanggugulo.': 'Open the profile of the person bothering you.',
  'I-tap ang tatlong tuldok (…).': 'Tap the three dots (…).',
  'Piliin ang Block, tapos kumpirmahin.': 'Choose Block, then confirm.',
  'Kung scam o bastos ang ginagawa, piliin din ang Report.': 'If it is a scam or rude, also choose Report.',
  'Suriin sa Safe Ba ’To?': 'Check in Is This Safe?',
  'Hindi ko po sigurado ang sagot diyan mula sa sample na ito. Pumili po sa mga karaniwang tanong sa ibaba, o itanong sa pamilya.':
    'I am not sure about that from this sample. Pick a common question below, or ask family.',
  'Pumili po sa listahan o mag-type ng tanong.': 'Please pick from the list or type a question.',
  'Bumalik sa APPo': 'Back to APPo',
  'I-tap ang bilog na APPo sa sulok. Puwede itong hilahin.':
    'Tap the APPo circle in the corner. You can drag it.',
  'Balita Ngayon PH (sample)': 'News Today PH (sample)',
  'BREAKING! Lahat ng senior citizen ay makakatanggap ng ₱10,000 sa susunod na linggo. Mag-register agad gamit ang link na ito: http://bit.ly/senior10k':
    'BREAKING! All senior citizens will receive ₱10,000 next week. Register now using this link: http://bit.ly/senior10k',
  'Jun-Jun, pamangkin (sample)': 'Jun-Jun, nephew (sample)',
  'Kumain kami sa labas kanina. Ang saya ng pamilya!': 'We ate out earlier. What a happy family!',
  'Kumain kami sa labas kanina.': 'We ate out earlier.',
  'Ang saya ng pamilya!': 'What a happy family!',
  'Masarap na champorado ngayong umaga! Gamitin ang malagkit na bigas at tablea. Pakuluan ng 20 minuto. Magluto po tayo!':
    'Delicious champorado this morning! Use sticky rice and tablea. Boil for 20 minutes. Let us cook!',
  'Basahin ang post': 'Read the post',
  'Linawin ang text': 'Clarify text',
  Ipaliwanag: 'Explain',
  'Safe ba ito?': 'Is this safe?',
  'Tapos nang basahin': 'Finished reading',
  Ulitin: 'Repeat',
  'A+ Palakihin': 'A+ Enlarge',
  'A− Paliitin': 'A− Shrink',
  'Mula sa': 'From',
  'Sabi ng post, may ₱10,000 ang seniors. Baka scam ito. May link na hindi kilala.':
    'The post says seniors get ₱10,000. This may be a scam. It has an unknown link.',
  'Paraan ng pagluluto ng champorado. Walang hinihingi.':
    'A way to cook champorado. Nothing is being asked of you.',
  'Kuwento ng pamilya. Walang hinihingi.': 'A family story. Nothing is being asked of you.',
  'Itanong sa pamilya bago pindutin.': 'Ask family before tapping.',
  'Mag-ingat pa rin': 'Stay careful',
  'Mag-ingat pa rin.': 'Stay careful.',
  'Huwag munang pindutin ang link.': 'Do not tap the link yet.',
  'Walang halatang palatandaan ng scam, pero mag-ingat pa rin.':
    'No obvious signs of a scam, but stay careful.',
  'Pinakamalaki na po ito.': 'This is the biggest size.',
  'Pinakamaliit na po ito.': 'This is the smallest size.',
  'Sige po, naitakda na ang laki ng text.': 'Okay, the text size is set.',
  'Nabura na ang data.': 'Data deleted.',
  'Naidagdag na po.': 'Added.',
  'Isulat muna ang paalala.': 'Please write the reminder first.',
  'Isulat muna ang pangalan.': 'Please write the name first.',
  'Hindi available ang boses. Basahin na lang po ang text.':
    'Voice is not available. Please read the text.',
  'Pinalaki ko na po ang text. Pindutin ang Okay na kapag sapat na.':
    'I made the text bigger. Press Done when it is big enough.',
  'Settings at pag-aayos ng app': 'Settings and app adjustments',
  'Awtomatikong suriin ang SMS': 'Automatically check SMS',
  'Paliitin ang text': 'Smaller text',
  'Isara ang camera': 'Close camera',
  'Kunan ng litrato': 'Take photo',
  'Pumili sa gallery': 'Choose from gallery',
  'Pakinggan ang tulong': 'Listen to help',
  'Buksan si APPo para sa tulong': 'Open APPo for help',
  'APPo na tulong': 'APPo help',
  'I-minimize sa sulok': 'Minimize to corner',
  Magtanong: 'Ask',
  'Magtanong…': 'Ask…',
  Ipadala: 'Send',
  Mikropono: 'Microphone',
  'Sample na kahon ng gamot': 'Sample medicine box',
  'Halimbawa: itinuturo ang camera sa kahon ng gamot, kinukunan, at binabasa ni APPo':
    'Example: pointing the camera at a medicine box, taking a photo, and APPo reading it',
  'Hal. Bitamina C': 'E.g. Vitamin C',
  'Hal. Uminom ng tubig': 'E.g. Drink water',
  'Nakita ang paalala.': 'Reminder seen.',
  'Inihahanda ang boses…': 'Preparing voice…',
  'Sinusuri ang sinabi ninyo…': 'Understanding what you said…',
  'Hindi marinig nang malinaw. Pakisubukan muli.': 'Could not hear clearly. Please try again.',
  'Walang mikropono o permiso. Pakipayagan ang mikropono.': 'Microphone unavailable or permission denied.',
  'I-install ang APPo sa Phone': 'Install APPo on Phone',
  'I-install sa iPhone / iPad': 'Install on iPhone / iPad',
  '1. Tap the Share button in Safari toolbar.': '1. Tap the Share button in Safari toolbar.',
  '2. Scroll down and tap Add to Home Screen.': '2. Scroll down and tap Add to Home Screen.',
  'Offline Mode — Gumagamit ng lokal na data.': 'Offline Mode — Using local data.',
  'Naabot ang daily voice limit (10/araw). Gamit muna ang boses ng device; magdagdag ng billing key sa Settings > Secrets.':
    'Daily voice limit (10/day) reached. Using device voice; add a billing key in Settings > Secrets.',
  'Pansamantalang abala ang serbisyo ng boses. Subukan muli pagkatapos ng ilang segundo.':
    'Voice service is temporarily busy. Please try again in a few seconds.',
  'Babasahin at ipapaliwanag ko ang nasa larawan.': 'I will read and explain what is in the photo.',
  'Pumili ng litrato sa device': 'Choose a photo from device',
  'Sinusuri ni APPo ang larawan…': 'APPo is reading the photo…',
  'Sinusuring larawan': 'Photo being analyzed',
  'Hindi mabasa ngayon': 'Could not read right now',
  'Hindi mabasa ang napiling litrato.': 'Could not read the selected photo.',
  'Hindi nakunan ang larawan.': 'Could not capture the photo.',
  'Nabasa na': 'Scanned',
  'Kunan o pumili muli': 'Retake or pick another',
  'Walang nakitang text sa larawan.': 'No printed text detected in the photo.',
  'Mga paalala mula sa larawan': 'Key points from the photo',
  'Magtanong tungkol dito…': 'Ask a question about this…',
  'Sinusuri ang tanong ninyo…': 'Checking your question…',
  'Hindi masuri ang larawan ngayon. Pakisubukan muli.': 'Could not analyze the photo right now. Please try again.',
  'Hindi makakonekta ngayon. Pakisubukan muli.': 'Could not connect right now. Please try again.',
  'Walang camera dito — pumili ng litrato mula sa gallery.': 'No live camera found — choose a photo from your device.',
  'Walang nakitang camera sa device na ito.': 'No camera detected on this device.',
  'Subukan muli ang camera': 'Retry camera',
  'Suriin ang mensahe o link': 'Check a message or link',
  'I-paste dito ang SMS, chat, o link na gusto ninyong ipasuri…': 'Paste an SMS, chat message, or link to check…',
  'Suriin ngayon': 'Check now',
  'Sinusuri ni APPo…': 'APPo is checking…',
  'I-test ang halimbawa': 'Try an example',
  'I-clear ang listahan': 'Clear history',
  Alisin: 'Remove',
  Mensahe: 'Message',
  'Sinuring mensahe': 'Checked message',
  'I-paste ang post o balita na gusto ninyong basahin o suriin…': 'Paste any post or news item to read or check…',
  'Basahin ang naka-paste': 'Use pasted post',
  'Tagabasa ng Post': 'Post Reader',
  'I-paste ang sariling post': 'Paste your own post',
  'Pumili ng paksa o itanong kahit ano kay APPo.': 'Pick a topic or ask APPo anything.',
  'I-paste ang anumang post o mensahe para basahin, palakihin, o suriin.':
    'Paste any post or message to read aloud, enlarge, or check.',
  'Bagong bukas ngayong araw': 'Just opened today',
  'Balita Ngayon PH': 'News Today PH',
  'Aling Nena’s Kitchen': 'Aling Nena’s Kitchen',
  'Jun-Jun, pamangkin': 'Jun-Jun, nephew',
  'Isulat muna ang mensahe o link na susuriin.': 'Please paste or write a message or link first.',
  'Ano po ang pangalan ninyo?': 'What is your name?',
  'Hal. Lola Aida': 'E.g. Lola Aida',
  Pangalan: 'Name',
  'Mga Pahintulot': 'Permissions',
  'Payagan ang kamera at mikropono para mabasa ni APPo ang mga label at marinig kayo.':
    'Allow camera and microphone so APPo can read labels and hear your voice.',
  Kamera: 'Camera',
  'Pinayagan na ang kamera.': 'Camera access allowed.',
  'Pinayagan na ang mikropono.': 'Microphone access allowed.',
  'Pinayagan na ang kamera at mikropono.': 'Camera and microphone access allowed.',
  'Hindi pinayagan ang kamera. Puwedeng pumili ng litrato mula sa device.':
    'Camera was not allowed. You can still pick photos from your device.',
  'Floating Companion': 'Floating Companion',
  'Buksan sa ibabaw ng ibang app': 'Float over other apps',
  'Isara ang Floating APPo': 'Close Floating APPo',
  'Naka-lutang sa ibabaw ng ibang app': 'Floating on top of other apps',
  'I-overlay sa Facebook o ibang app gamit ang floating window. Puwede ring mag-copy o mag-Share ng post papunta sa APPo.':
    'Keep APPo floating on top while browsing Facebook or other apps, or Copy / Share any post straight to APPo.',
  'Buksan ang Facebook': 'Open Facebook',
  'Subukan muna dito': 'Try in-app reader',
  'Basahin ang screen': 'Read Screen',
  'Basahin muli ang screen': 'Read Screen Again',
  'I-paste ang kinopya': 'Paste Copied Post',
  'Itigil ang pagbasa': 'Stop Reading',
  'Binabasa ni APPo ang nasa screen…': 'APPo is reading your screen…',
  'Hindi mabasa ang nasa screen ngayon. Pakisubukan muli.':
    'Could not read the screen right now. Please try again.',
  'Kinansela o hindi pinayagan ang pagbabasa ng screen.':
    'Screen reading was canceled or not allowed.',
  'Hindi available ang pagbabasa ng screen sa browser na ito. Puwedeng mag-copy at mag-paste ng post.':
    'Screen reading is not available in this browser. You can copy and paste the post instead.',
  'Walang naka-copy na text ngayon. Mag-copy muna sa Facebook.':
    'No copied text found yet. Copy a post from Facebook first.',
  'Kinopya mula sa clipboard': 'Copied from clipboard',
  'Hindi mabasa ang clipboard. I-paste na lang sa kahon.':
    'Could not read clipboard automatically. Please paste into the box.',
  'Puwedeng i-paste nang mano-mano sa kahon sa ibaba.':
    'You can paste manually into the box below.',
  'I-paste dito ang post mula sa Facebook para basahin o suriin…':
    'Paste a Facebook post here to read or check…',
  'Buksan ang Facebook, i-copy ang post o i-share sa APPo para mabasa at masuri ko ito.':
    'Open Facebook, copy a post, or share it to APPo so I can read and check it for you.',
  'Kasama sa Facebook at online': 'Companion for Facebook and online',
  'Handang tumulong sa Facebook': 'Ready to help on Facebook',
  'Mag-copy ng post o i-Share sa APPo.': 'Copy a post or Share it to APPo.',
  'Sa Facebook: i-tap ang Share → APPo o i-Copy ang post.':
    'In Facebook: tap Share → APPo or Copy the post.',
  'Bukas na ang Floating APPo sa ibabaw ng screen.':
    'Floating APPo is now open on top of your screen.',
  'Bukas ang Floating APPo. Puwede na kayong lumipat sa Facebook.':
    'Floating APPo is active. You can switch to Facebook now.',
  'Hindi sinusuportahan ng browser na ito ang floating window sa labas, kaya binuksan ko ang tagabasa dito.':
    'This browser does not support floating windows over other apps, so the in-app reader opened instead.',
  'Hindi pinapayagan ang floating window sa loob ng preview frame. Buksan ang app sa bagong browser tab o gamitin ang tagabasa dito.':
    'Floating windows are blocked inside embedded preview frames. Open the app URL in its own browser tab, or use this in-app reader.',
  'Nasa screen': 'On screen',
  'Ibinahagi mula sa Facebook / app': 'Shared from Facebook / app',
  'Boses ni APPo': 'APPo’s voice',
  Babae: 'Woman',
  Lalaki: 'Man',
  Bata: 'Kid',
  'I-tap ang kahit anong post o ang bilog na APPo sa sulok para basahin at suriin.':
    'Tap any post or the APPo circle in the corner to read aloud and check it.',
  'Suriin / Tanong': 'Check / Ask',
  Nagustuhan: 'Liked',
  'Pahintulot sa pagbasa ng SMS': 'SMS Reading Consent',
  'Pahihintulutan ba ninyo si APPo na basahin at suriin ang inyong mga natanggap na SMS para makita agad kung may scam? Hindi ito itinatago o pinapasa sa ibang tao.':
    'Do you allow APPo to read and analyze your received SMS messages to spot scams early? Messages are never shared with anyone.',
  'Payagan ang SMS': 'Allow SMS',
  'Huwag muna': 'Not now',
  'May pahintulot sa pagbasa ng SMS': 'SMS permission granted',
  'Naka-off ang pagbasa ng SMS. Puwede pa ring mag-paste ng mensahe sa ibaba o payagan anumang oras.':
    'SMS scanning is off. You can still paste a message below or allow SMS anytime.',
  Bawiin: 'Revoke',
  'Binawi ang pahintulot sa pagbasa ng SMS.': 'SMS reading consent removed.',
  'Payagan muna ang pagbasa ng SMS bago i-on ang awtomatikong pagsuri.':
    'Please allow SMS reading first before turning on automatic checks.',
  'I-scan ang mga SMS ng Device': 'Scan Device SMS',
  'Basahin ang SMS file o Screenshot': 'Import SMS File or Screenshot',
  'Kunin ang kinopyang SMS': 'Check Copied SMS',
  'Suriin ang sample inbox': 'Scan sample inbox',
  'Sa browser, hindi direktang mabuksan ang inbox ng telepono kaya puwedeng mag-upload ng SMS backup file (.xml, .csv, .txt), screenshot ng SMS, o kunin ang kinopyang mensahe.':
    'Web browsers cannot read your phone inbox directly, so you can import an SMS backup file (.xml, .csv, .txt), an SMS screenshot, or paste a copied SMS.',
  'Walang nakitang SMS sa napiling file.': 'No SMS messages found in the selected file.',
  'Hindi pinapayagan ng browser ang direktang pagbasa ng inbox. Mag-upload ng SMS file o screenshot, o kunin ang kinopyang SMS.':
    'This browser blocks direct inbox access. Import an SMS file or screenshot, or check a copied SMS.',
  'Kinopyang SMS': 'Copied SMS',
  'Sinusuri ang mga SMS ng device…': 'Analyzing device SMS messages…',
  'Walang naka-copy na SMS sa clipboard. Kopyahin muna ang text sa inyong Messages app.':
    'No copied SMS found in clipboard. Copy a message from your Messages app first.',
  'Pinayagan na ang pagbasa at pagsuri ng SMS.': 'SMS reading and scam analysis enabled.',
  'Pinayagan ang SMS': 'SMS access allowed',
  'Pinayagan ang kamera, mikropono, at SMS.': 'Camera, microphone, and SMS allowed.',
  SMS: 'SMS',
  'Halimbawa: nagtatanong si Lola kay APPo kung paano gamitin ang Facebook':
    'Example: Lola asks APPo how to use Facebook',
  'Paano mag-share?': 'How do I share?',
  'Pindutin ang Litrato, tapos piliin ang Ibahagi.': 'Tap Photo, then choose Share.',
  'Pindutin ang mikropono at sabihin ang natanggap na text, tawag, o link. Sasabihin ni APPo kung scam ito.':
    'Tap the microphone and tell what happened in the text, call, or link. APPo will check if it looks like a scam.',
  'Pindutin para magsalita': 'Tap to speak',
  'Subukan ang halimbawang kuwento': 'Try a sample story',
  'Ikinuwento gamit ang mikropono': 'Told via microphone',
  'Halimbawang kuwento': 'Sample story',
  'Tagabantay sa Scam': 'APPo Scam Guard',
  'Kausapin si': 'Talk to',
  'tungkol sa nangyari': 'about what happened',
  'Mag-upload ng screenshot o mensahe': 'Upload a screenshot or message',
  'Kung may litrato ng text o chat, i-upload ito o i-paste sa ibaba para masuri ni APPo.':
    'If you have a screenshot of a text or chat, upload it or paste the message below for APPo to check.',
  'Mag-upload ng screenshot': 'Upload screenshot',
  'Na-upload na screenshot ng mensahe': 'Uploaded message screenshot',
  'O i-paste dito ang SMS, chat, o link na gusto ninyong ipasuri…':
    'Or paste an SMS, chat message, or link to check…',
  'Screenshot ng mensahe': 'Message screenshot',
  'Handang tumulong sa inyo': 'Ready to help you',
  'Mga karaniwang tanong': 'Common questions',
  'Pinakabagong mensahe sa itaas': 'Latest message first',
  Ikaw: 'You',
  Bumalik: 'Back',
  'Usapan kay APPo': 'Chat with APPo',
  'Alaga ngayong araw': 'Daily Care',
  'Pumili ng folder sa ibaba para tingnan o i-update.': 'Tap a folder below to view or update.',
};

const MO_MAP: Record<string, string> = {
  Ene: 'Jan',
  Peb: 'Feb',
  Mar: 'Mar',
  Abr: 'Apr',
  May: 'May',
  Hun: 'Jun',
  Hul: 'Jul',
  Ago: 'Aug',
  Set: 'Sep',
  Okt: 'Oct',
  Nob: 'Nov',
  Dis: 'Dec',
};

const GREET_MAP: Record<string, string> = {
  Umaga: 'morning',
  Tanghali: 'midday',
  Hapon: 'afternoon',
  Gabi: 'evening',
};

export const ENP: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [/^(Ene|Peb|Mar|Abr|May|Hun|Hul|Ago|Set|Okt|Nob|Dis) (\d+)$/, m => `${MO_MAP[m[1]]} ${m[2]}`],
  [/^Susunod: (.+)$/, m => `Next: ${enT(m[1])}`],
  [/^(\d+) sa (\d+) ang (tapos na|nakita)$/, m => `${m[1]} of ${m[2]}${m[3] === 'nakita' ? ' seen' : ' done'}`],
  [/^Tinatayang ([\d.]+) oras ang tulog\.$/, m => `About ${m[1]} hours of sleep.`],
  [/^Post ni (.+)$/, m => `Post by ${enT(m[1])}`],
  [/^Mula sa: (.+)$/, m => `From: ${enT(m[1])}`],
  [/^Flash: (bukas|sarado)$/, m => `Flash: ${m[1] === 'bukas' ? 'on' : 'off'}`],
  [/^Tapos na: (.+)$/, m => `Done: ${enT(m[1])}`],
  [/^(.+), (\d+:\d+(?:AM|PM))\. Nakita ang paalala$/, m => `${enT(m[1])}, ${m[2]}. Reminder seen`],
  [/^Magandang (Umaga|Tanghali|Hapon|Gabi),$/, m => `Good ${GREET_MAP[m[1]]},`],
  [/^(\d+) min ngayong araw$/, m => `${m[1]} min today`],
  [/^([\d.]+) oras ngayong araw$/, m => `${m[1]} hours today`],
];

export const TL: Record<string, string> = {
  'Daily Health Summary': 'Daily Health Summary',
  'Tagabasa ng Post': 'Post Reader',
  'Sinusuri ni APPo ang larawan…': 'Chine-check ni APPo ang photo…',
  'Sinusuring larawan': 'Photo being checked',
  'Hindi mabasa ngayon': 'Cannot read right now',
  'Sinusuri ang tanong ninyo…': 'Checking your question…',
  'Sinusuri ni APPo…': 'Chine-check ni APPo…',
  'Sinusuri ang sinabi ninyo…': 'Chine-check ang sinabi ninyo…',
  'I-paste ang sariling post': 'I-paste ang sariling post',
  'Basahin ang naka-paste': 'Basahin ang naka-paste',
  'Bagong bukas ngayong araw': 'Kakabukas lang today',
  'I-test ang halimbawa': 'I-test ang example',
  'I-clear ang listahan': 'I-clear ang list',
  'Pumili ng litrato sa device': 'Pumili ng photo sa device',
  'Offline Mode — Gumagamit ng lokal na data.': 'Offline Mode — Gamit ang local data.',
  '1. Tap the Share button in Safari toolbar.': '1. I-tap ang Share button sa Safari toolbar.',
  '2. Scroll down and tap Add to Home Screen.': '2. Mag-scroll down at i-tap ang Add to Home Screen.',
  'Ano po ang pangalan ninyo?': 'Ano po ang name ninyo?',
  'Hal. Lola Aida': 'Hal. Lola Aida',
  Pangalan: 'Name',
  'Mga Pahintulot': 'Permissions',
  'Payagan ang kamera at mikropono para mabasa ni APPo ang mga label at marinig kayo.':
    'I-allow ang camera at mic para mabasa ni APPo ang labels at marinig kayo.',
  Kamera: 'Camera',
  Mikropono: 'Microphone',
  'Pinayagan na ang kamera.': 'Allowed na ang camera.',
  'Pinayagan na ang mikropono.': 'Allowed na ang microphone.',
  'Pinayagan na ang kamera at mikropono.': 'Allowed na ang camera at mic.',
  'Hindi pinayagan ang kamera. Puwedeng pumili ng litrato mula sa device.':
    'Hindi na-allow ang camera. Puwede pa ring pumili ng photo sa device.',
  'Walang nakitang camera sa device na ito.': 'Walang nakitang camera sa device na ito.',
  'Walang mikropono o permiso. Pakipayagan ang mikropono.':
    'Walang microphone o permission. Paki-allow ang mic.',
  'Floating Companion': 'Floating Companion',
  'Buksan sa ibabaw ng ibang app': 'Float over other apps',
  'Isara ang Floating APPo': 'Close Floating APPo',
  'Naka-lutang sa ibabaw ng ibang app': 'Naka-float sa ibabaw ng ibang app',
  'I-overlay sa Facebook o ibang app gamit ang floating window. Puwede ring mag-copy o mag-Share ng post papunta sa APPo.':
    'I-float si APPo sa ibabaw ng Facebook o ibang app. Puwede ring mag-copy o mag-Share ng post papunta sa APPo.',
  'Buksan ang Facebook': 'Open Facebook',
  'Subukan muna dito': 'Try in-app reader',
  'Basahin ang screen': 'Read Screen',
  'Basahin muli ang screen': 'Read Screen Again',
  'I-paste ang kinopya': 'Paste Copied Post',
  'Itigil ang pagbasa': 'Stop Reading',
  'Binabasa ni APPo ang nasa screen…': 'Binabasa ni APPo ang screen…',
  'Hindi mabasa ang nasa screen ngayon. Pakisubukan muli.':
    'Hindi mabasa ang screen ngayon. Pakisubukan ulit.',
  'Kinansela o hindi pinayagan ang pagbabasa ng screen.':
    'Na-cancel o hindi na-allow ang screen reading.',
  'Walang naka-copy na text ngayon. Mag-copy muna sa Facebook.':
    'Walang naka-copy na text. Mag-copy muna sa Facebook.',
  'Kinopya mula sa clipboard': 'Kinopya mula sa clipboard',
  'Buksan ang Facebook, i-copy ang post o i-share sa APPo para mabasa at masuri ko ito.':
    'Open Facebook, i-copy ang post o i-share sa APPo para mabasa at ma-check ko.',
  'Bukas na ang Floating APPo sa ibabaw ng screen.':
    'Open na ang Floating APPo sa ibabaw ng screen.',
  'Bukas ang Floating APPo. Puwede na kayong lumipat sa Facebook.':
    'Open ang Floating APPo. Puwede na kayong lumipat sa Facebook.',
  'Hindi pinapayagan ang floating window sa loob ng preview frame. Buksan ang app sa bagong browser tab o gamitin ang tagabasa dito.':
    'Naka-block ang floating window sa loob ng preview frame. I-open ang app sa sariling browser tab o gamitin ang reader dito.',
  'Nasa screen': 'On screen',
  'Ibinahagi mula sa Facebook / app': 'Shared from Facebook / app',
  'Boses ni APPo': 'Boses ni APPo',
  Babae: 'Babae (Woman)',
  Lalaki: 'Lalaki (Man)',
  Bata: 'Bata (Kid)',
  'I-tap ang kahit anong post o ang bilog na APPo sa sulok para basahin at suriin.':
    'I-tap ang kahit anong post o ang APPo circle sa sulok para basahin at i-check.',
  'Suriin / Tanong': 'Check / Ask',
  Nagustuhan: 'Liked',
  'Pahintulot sa pagbasa ng SMS': 'SMS Reading Consent',
  'Pahihintulutan ba ninyo si APPo na basahin at suriin ang inyong mga natanggap na SMS para makita agad kung may scam? Hindi ito itinatago o pinapasa sa ibang tao.':
    'Payagan ba si APPo na basahin at i-check ang inyong SMS messages para makita agad kung may scam? Hindi ito sine-share sa iba.',
  'Payagan ang SMS': 'Allow SMS',
  'Huwag muna': 'Not now',
  'May pahintulot sa pagbasa ng SMS': 'Allowed ang pagbasa ng SMS',
  'Naka-off ang pagbasa ng SMS. Puwede pa ring mag-paste ng mensahe sa ibaba o payagan anumang oras.':
    'Naka-off ang SMS reading. Puwede pa ring mag-paste ng message sa ibaba o i-allow anumang oras.',
  Bawiin: 'Revoke',
  'Binawi ang pahintulot sa pagbasa ng SMS.': 'Tinanggal ang permission sa SMS.',
  'Payagan muna ang pagbasa ng SMS bago i-on ang awtomatikong pagsuri.':
    'I-allow muna ang SMS reading bago i-on ang auto-check.',
  'I-scan ang mga SMS ng Device': 'I-scan ang Device SMS',
  'Basahin ang SMS file o Screenshot': 'Mag-upload ng SMS File o Screenshot',
  'Kunin ang kinopyang SMS': 'Kunin ang kinopyang SMS',
  'Suriin ang sample inbox': 'I-check ang sample inbox',
  'Sa browser, hindi direktang mabuksan ang inbox ng telepono kaya puwedeng mag-upload ng SMS backup file (.xml, .csv, .txt), screenshot ng SMS, o kunin ang kinopyang mensahe.':
    'Sa browser, puwedeng mag-upload ng SMS backup file (.xml, .csv, .txt), SMS screenshot, o kunin ang kinopyang SMS para ma-check ni APPo.',
  'Walang nakitang SMS sa napiling file.': 'Walang nakitang SMS sa file na iyon.',
  'Hindi pinapayagan ng browser ang direktang pagbasa ng inbox. Mag-upload ng SMS file o screenshot, o kunin ang kinopyang SMS.':
    'Hindi ma-access ng browser ang inbox nang direkta. Mag-upload ng SMS file o screenshot, o kunin ang kinopyang SMS.',
  'Kinopyang SMS': 'Copied SMS',
  'Sinusuri ang mga SMS ng device…': 'Chine-check ang mga SMS ng device…',
  'Walang naka-copy na SMS sa clipboard. Kopyahin muna ang text sa inyong Messages app.':
    'Walang naka-copy na SMS sa clipboard. Mag-copy muna sa Messages app.',
  'Pinayagan na ang pagbasa at pagsuri ng SMS.': 'Allowed na ang pagbasa at pag-check ng SMS.',
  'Pinayagan ang SMS': 'Allowed ang SMS',
  'Pinayagan ang kamera, mikropono, at SMS.': 'Allowed ang camera, mic, at SMS.',
  SMS: 'SMS',
  'Halimbawa: nagtatanong si Lola kay APPo kung paano gamitin ang Facebook':
    'Halimbawa: nagtatanong si Lola kay APPo kung paano gamitin ang Facebook',
  'Paano mag-share?': 'Paano mag-share?',
  'Pindutin ang Litrato, tapos piliin ang Ibahagi.': 'I-tap ang Photo, tapos piliin ang Share.',
  'Pindutin ang mikropono at sabihin ang natanggap na text, tawag, o link. Sasabihin ni APPo kung scam ito.':
    'I-tap ang mic at sabihin ang natanggap na text, call, o link. Sasabihin ni APPo kung scam ito.',
  'Pindutin para magsalita': 'I-tap para magsalita',
  'Subukan ang halimbawang kuwento': 'I-try ang sample story',
  'Ikinuwento gamit ang mikropono': 'Kinuwento gamit ang mic',
  'Halimbawang kuwento': 'Sample story',
  'Tagabantay sa Scam': 'APPo Scam Guard',
  'Kausapin si': 'Kausapin si',
  'tungkol sa nangyari': 'tungkol sa nangyari',
  'Mag-upload ng screenshot o mensahe': 'Mag-upload ng screenshot o message',
  'Kung may litrato ng text o chat, i-upload ito o i-paste sa ibaba para masuri ni APPo.':
    'Kung may screenshot ng text o chat, i-upload ito o i-paste sa baba para ma-check ni APPo.',
  'Mag-upload ng screenshot': 'Mag-upload ng screenshot',
  'Na-upload na screenshot ng mensahe': 'Na-upload na message screenshot',
  'O i-paste dito ang SMS, chat, o link na gusto ninyong ipasuri…':
    'O i-paste dito ang SMS, chat, o link na gusto ninyong ipa-check…',
  'Screenshot ng mensahe': 'Message screenshot',
  'Handang tumulong sa inyo': 'Ready na tumulong sa inyo',
  'Mga karaniwang tanong': 'Mga common questions',
  'Pinakabagong mensahe sa itaas': 'Pinakabagong message sa itaas',
  Ikaw: 'Ikaw',
  Bumalik: 'Back',
  'Usapan kay APPo': 'Chat kay APPo',
  'Alaga ngayong araw': 'Daily Care',
  'Pumili ng folder sa ibaba para tingnan o i-update.': 'Pumili ng folder sa baba para makita o ma-update.',
};

export const TLP: Array<[string, string]> = [
  ['Alaga sa Katawan', 'Body Care'],
  ['Mga Paalala', 'Reminders'],
  ['Mga paalala', 'Reminders'],
  ['Magdagdag ng paalala', 'Add reminder'],
  ['Magdagdag ng gamot', 'Add meds'],
  ['Bagong paalala', 'New reminder'],
  ['Bagong gamot', 'New meds'],
  ['Nakita ang paalala', 'Reminder seen'],
  ['Scam ba o hindi?', 'Scam or not?'],
  ['Mataas ang panganib', 'High risk'],
  ['Mukhang ligtas', 'Looks safe'],
  ['Kahina-hinala', 'Suspicious'],
  ['Bagong SMS', 'New SMS'],
  ['Awtomatikong suriin', 'Auto-check'],
  ['Ikuwento ang nangyari', 'Tell what happened'],
  ['Mag-video call', 'Video call'],
  ['Mag-share ng litrato', 'Share a photo'],
  ['Buksan ang camera', 'Open camera'],
  ['Palakihin ang text', 'Bigger text'],
  ['Burahin ang data', 'Delete data'],
  ['Tapos na lahat', 'All done'],
  ['paalala', 'reminder'],
  ['Paalala', 'Reminder'],
  ['Gamot', 'Meds'],
  ['gamot', 'meds'],
  ['Alaga', 'Care'],
  ['Tulog', 'Sleep'],
  ['tulog', 'sleep'],
  ['Matulog', 'Bedtime'],
  ['Gumising', 'Wake up'],
  ['Susunod', 'Next'],
  ['Magsalita', 'Speak'],
  ['Magsimula', 'Start'],
  ['Isara', 'Close'],
  ['Kanselahin', 'Cancel'],
  ['I-save', 'Save'],
  ['Pakinggan', 'Listen'],
  ['Itigil', 'Stop'],
  ['Palakihin', 'Enlarge'],
  ['Paliitin', 'Shrink'],
  ['Maliit', 'Small'],
  ['Malaki', 'Large'],
  ['Matingkad', 'High contrast'],
  ['Suriin', 'Check'],
  ['Subukan', 'Try'],
  ['Ituro', 'Point'],
  ['Kunan', 'Snap'],
  ['Basahin', 'Read'],
  ['tapos na', 'done'],
  ['Naghihintay', 'Waiting'],
];

function lookupWithPunctuation(dict: Record<string, string>, s: string): string | undefined {
  if (dict[s] !== undefined) return dict[s];
  const m = s.match(/^(.+?)([.!?…]+)$/);
  if (m && dict[m[1]] !== undefined) {
    const base = dict[m[1]];
    return /[.!?…]$/.test(base) ? base : base + m[2];
  }
  return undefined;
}

export function filT(s: string): string {
  const hit = lookupWithPunctuation(FIL, s);
  if (hit !== undefined) return hit;
  for (const [r, f] of FILP) {
    const m = s.match(r);
    if (m) return f(m);
  }
  return s;
}

export function enT(s: string): string {
  const hit = lookupWithPunctuation(EN, s);
  if (hit !== undefined) return hit;
  for (const [r, f] of ENP) {
    const m = s.match(r);
    if (m) return f(m);
  }
  return s;
}

export function tlT(s: string): string {
  const hit = lookupWithPunctuation(TL, s);
  if (hit !== undefined) return hit;
  let out = s;
  for (const [a, b] of TLP) {
    out = out.split(a).join(b);
  }
  return out;
}

export function tr(s: unknown, lang: Lang): string {
  const str = String(s);
  const k = str.trim();
  if (!k) return str;
  const ld = str.match(/^\s*/)?.[0] ?? '';
  const tl = str.match(/\s*$/)?.[0] ?? '';

  const translateSingle = (line: string): string => {
    if (lang === 'fil') return filT(line);
    if (lang === 'en') return enT(line);
    return tlT(line);
  };

  let o = translateSingle(k);
  if (o === k && k.includes('\n')) {
    o = k
      .split('\n')
      .map(l => {
        const q = l.trim();
        return q ? translateSingle(q) : l;
      })
      .join('\n');
  }
  return ld + o + tl;
}

export function spk(t: string, lang: Lang): string {
  const clean = String(t).replace(/\.\./g, '.');
  let translated = tr(clean, lang);
  if (translated === clean) {
    translated = clean
      .split(/(?<=[.?!…])\s+/)
      .map(x => tr(x, lang))
      .join(' ');
  }
  return prepareTextForSpeech(translated, lang);
}
