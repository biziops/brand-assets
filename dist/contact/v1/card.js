// Public pages opt in by loading this companion to re8ch-footer and re8ch-navigator.
(() => {
  const brands = {
    'aesthete.re8ch.com':'Aesthete',
    'anycam.re8ch.com':'Anycam',
    'anysiteonearth.re8ch.com':'AnySite',
    'compocv.re8ch.com':'CompoCV',
    'ledger.re8ch.com':'Ledger',
    're8ch.com':'RE8CH','www.re8ch.com':'RE8CH','2wood.cn':'2wood','blog.2wood.cn':'2wood',
    'phonaid.com':'Phonaid','pilrs.org':'Pillars Cloud','cluster.re8ch.com':'Pillars Cloud',
    'srn.observer':'Siren','observable.re8ch.com':'Siren','stsil.com':'Strata Silica',
    'image.re8ch.com':'Strata Silica','8i.fyi':'8i','bzops.net':'biziops',
    'advfab.org':'Advanced Fabrics','amocls.org':'Among Clusters','pbedge.org':'Public Edge','bifurc.org':'Bifurcate'
  };
  const site = location.hostname;
  if (['aesthete.re8ch.com','anycam.re8ch.com','ledger.re8ch.com'].includes(site)
      && !/^\/(?:[a-z]{2}(?:-[A-Z]{2})?\/?)?$/.test(location.pathname)) return;
  if (!Object.hasOwn(brands,site) || !window.HTMLDialogElement || document.querySelector('re8ch-contact')) return;
  const brand = brands[site];
  // Pilot sites load the same module from their regional build.
  if (document.getElementById && !document.getElementById('re8ch-journey-script') &&
      !['pilrs.org','cluster.re8ch.com','srn.observer','observable.re8ch.com','stsil.com','image.re8ch.com','2wood.cn','blog.2wood.cn','www.re8ch.com'].includes(site) &&
      /^\/(?:[a-z]{2,3}(?:-[a-z]{2,4})?\/?)?$/i.test(location.pathname) &&
      document.currentScript?.src && new URL(document.currentScript.src).origin==='https://brand-assets.re8ch.com') {
    const journey = document.createElement('script');
    journey.id = 're8ch-journey-script';
    journey.src = 'https://re8ch.com/cdn/analytics/journey-v1.js';
    journey.referrerPolicy = 'no-referrer';
    document.head.append(journey);
  }
  // Self-contained for sites with strict CSP. Keep translations in the order below.
  const translations = {
    "en": ["Contact us", "Feedback", "General inquiry", "Request a demo", "Request a trial", "Request a quote", "Reply email", "Request type", "What would you like to do?", "What could we improve?", "Preferred time and time zone", "Do not include passwords, keys or sensitive data.", "I agree to store my email, message and source page in HubSpot for this request only. No marketing.", "Send request", "Send feedback", "Sending…", "Received. We’ll reply by email.", "Delivery unconfirmed. Check your email address or contact us by email.", "Close", "Privacy", "My tickets"],
    "zh-CN": ["咨询", "反馈", "一般咨询", "预约演示", "申请试用", "获取报价", "回复邮箱", "咨询类型", "你希望解决什么问题？", "哪里需要改进？", "请注明时区和方便的时间。", "请勿填写密码、密钥或敏感信息。", "同意将邮箱、内容和来源页保存到 HubSpot，仅用于本次跟进，不订阅营销邮件。", "发送咨询", "提交反馈", "发送中…", "已收到，我们会通过邮件回复。", "未能确认收件，请检查邮箱格式，或用下方邮箱联系。", "关闭", "隐私政策", "我的工单"],
    "zh-TW": ["聯絡我們", "意見回饋", "一般詢問", "預約示範", "申請試用", "索取報價", "回覆信箱", "需求類型", "想解決什麼問題？", "哪些地方可以改善？", "請註明時區及方便的時間。", "請勿提供密碼、金鑰或敏感資料。", "同意將信箱、訊息及來源頁儲存至 HubSpot，僅供本次聯繫，不訂閱行銷郵件。", "送出詢問", "送出意見", "傳送中…", "已收到，我們會以電子郵件回覆。", "無法確認送達，請檢查信箱或來信聯絡。", "關閉", "隱私權", "我的工單"],
    "ja": ["お問い合わせ", "ご意見", "一般のお問い合わせ", "デモを依頼", "試用を申請", "見積もりを依頼", "返信先メール", "ご用件", "何を実現したいですか？", "改善点をお聞かせください。", "ご希望の日時とタイムゾーンをご記入ください。", "パスワードや鍵、機密情報は入力しないでください。", "今回の対応に限りメールアドレス、内容、参照ページを HubSpot に保存することに同意します。広告の配信はありません。", "送信", "意見を送信", "送信中…", "受け付けました。メールで返信します。", "送信を確認できません。アドレスを確認するかメールでご連絡ください。", "閉じる", "プライバシー", "チケット"],
    "ko": ["문의", "의견", "일반 문의", "데모 요청", "체험 신청", "견적 요청", "회신 이메일", "문의 유형", "무엇을 하려고 하시나요?", "어떤 점을 개선하면 좋을까요?", "희망 시간과 시간대를 적어 주세요.", "암호, 키, 민감한 정보를 입력하지 마세요.", "이번 문의 응대만을 위해 이메일, 내용, 유입 페이지를 HubSpot에 저장하는 데 동의합니다. 마케팅 메일은 보내지 않습니다.", "문의 보내기", "의견 보내기", "전송 중…", "접수했습니다. 이메일로 답변드리겠습니다.", "전송을 확인할 수 없습니다. 주소를 확인하거나 이메일로 문의해 주세요.", "닫기", "개인정보 처리방침", "내 티켓"],
    "es": ["Contacto", "Comentarios", "Consulta general", "Solicitar demo", "Solicitar prueba", "Pedir presupuesto", "Correo de respuesta", "Tipo de solicitud", "¿Qué quieres conseguir?", "¿Qué podemos mejorar?", "Indica tu horario y zona horaria.", "No incluyas contraseñas, claves ni datos sensibles.", "Acepto guardar mi correo, mensaje y página de origen en HubSpot solo para esta consulta. Sin publicidad.", "Enviar consulta", "Enviar comentarios", "Enviando…", "Recibido. Responderemos por correo.", "Envío sin confirmar. Revisa tu dirección o escríbenos.", "Cerrar", "Privacidad", "Mis solicitudes"],
    "pt-BR": ["Contato", "Opinião", "Dúvida geral", "Pedir demonstração", "Solicitar teste", "Pedir orçamento", "E-mail para resposta", "Tipo de pedido", "O que você quer fazer?", "O que podemos melhorar?", "Informe horário e fuso horário.", "Não inclua senhas, chaves ou dados sensíveis.", "Concordo em salvar e-mail, mensagem e página de origem no HubSpot só para este pedido. Sem marketing.", "Enviar pedido", "Enviar opinião", "Enviando…", "Recebido. Responderemos por e-mail.", "Envio não confirmado. Confira o endereço ou envie um e-mail.", "Fechar", "Privacidade", "Meus chamados"],
    "fr": ["Contact", "Avis", "Question générale", "Demander une démo", "Demander un essai", "Demander un devis", "E-mail de réponse", "Type de demande", "Quel est votre objectif ?", "Que pouvons-nous améliorer ?", "Précisez vos disponibilités et votre fuseau horaire.", "Aucun mot de passe, clé ou renseignement sensible.", "J’accepte que mon e-mail, mon message et la page source soient conservés dans HubSpot uniquement pour cette demande, sans prospection.", "Envoyer", "Envoyer mon avis", "Envoi…", "Bien reçu. Nous répondrons par e-mail.", "Envoi non confirmé. Vérifiez votre adresse ou écrivez-nous.", "Fermer", "Confidentialité", "Mes tickets"],
    "de": ["Kontakt", "Feedback", "Allgemeine Anfrage", "Demo anfragen", "Test anfragen", "Angebot anfragen", "E-Mail für Antwort", "Anliegen", "Was möchten Sie erreichen?", "Was können wir verbessern?", "Bitte Wunschzeit und Zeitzone angeben.", "Keine Passwörter, Schlüssel oder sensiblen Daten eintragen.", "Meine E-Mail, Nachricht und Quellseite dürfen in HubSpot nur für diese Anfrage gespeichert werden. Keine Werbung.", "Anfrage senden", "Feedback senden", "Senden…", "Erhalten. Wir antworten per E-Mail.", "Versand unbestätigt. Adresse prüfen oder per E-Mail melden.", "Schließen", "Datenschutz", "Meine Tickets"],
    "it": ["Contatti", "Feedback", "Domanda generale", "Richiedi demo", "Richiedi prova", "Chiedi preventivo", "E-mail di risposta", "Tipo di richiesta", "Cosa vuoi ottenere?", "Come possiamo migliorare?", "Indica orario e fuso orario.", "Non inserire password, chiavi o dati sensibili.", "Acconsento a salvare e-mail, messaggio e pagina di origine in HubSpot solo per questa richiesta. Niente marketing.", "Invia richiesta", "Invia feedback", "Invio…", "Ricevuto. Risponderemo via e-mail.", "Invio non confermato. Controlla l’indirizzo o scrivici.", "Chiudi", "Privacy", "I miei ticket"],
    "nl": ["Contact", "Feedback", "Algemene vraag", "Demo aanvragen", "Proefversie aanvragen", "Offerte aanvragen", "E-mailadres", "Soort aanvraag", "Wat wilt u bereiken?", "Wat kan beter?", "Vermeld tijd en tijdzone.", "Geen wachtwoorden, sleutels of gevoelige gegevens.", "Mijn e-mail, bericht en bronpagina mogen alleen voor deze vraag in HubSpot worden opgeslagen. Geen marketing.", "Verzenden", "Feedback sturen", "Verzenden…", "Ontvangen. Wij antwoorden per e-mail.", "Niet bevestigd. Controleer uw adres of mail ons.", "Sluiten", "Privacy", "Mijn tickets"],
    "pl": ["Kontakt", "Opinie", "Pytanie ogólne", "Poproś o demo", "Poproś o test", "Poproś o wycenę", "E-mail do odpowiedzi", "Typ zgłoszenia", "Co chcesz osiągnąć?", "Co możemy poprawić?", "Podaj termin i strefę czasową.", "Nie podawaj haseł, kluczy ani danych wrażliwych.", "Zgadzam się na zapis adresu e-mail, wiadomości i strony źródłowej w HubSpot tylko w celu obsługi zgłoszenia. Bez marketingu.", "Wyślij", "Wyślij opinię", "Wysyłanie…", "Otrzymano. Odpowiemy e-mailem.", "Brak potwierdzenia. Sprawdź adres lub napisz e-mail.", "Zamknij", "Prywatność", "Moje zgłoszenia"],
    "ru": ["Связаться", "Отзыв", "Общий вопрос", "Запросить демо", "Пробный доступ", "Узнать цену", "Почта для ответа", "Тип запроса", "Какую задачу хотите решить?", "Что можно улучшить?", "Укажите время и часовой пояс.", "Не указывайте пароли, ключи и личные данные.", "Разрешаю хранить почту, сообщение и исходную страницу в HubSpot только для ответа. Без рекламы.", "Отправить", "Отправить отзыв", "Отправка…", "Получено. Ответим по почте.", "Нет подтверждения. Проверьте адрес или напишите нам.", "Закрыть", "Конфиденциальность", "Мои заявки"],
    "uk": ["Зв’язатися", "Відгук", "Загальне питання", "Замовити демо", "Пробний доступ", "Дізнатися ціну", "Пошта для відповіді", "Тип запиту", "Що ви хочете зробити?", "Що можна покращити?", "Вкажіть час і часовий пояс.", "Не вказуйте паролі, ключі чи чутливі дані.", "Дозволяю зберігати пошту, повідомлення й вихідну сторінку в HubSpot лише для відповіді. Без реклами.", "Надіслати", "Надіслати відгук", "Надсилання…", "Отримано. Відповімо поштою.", "Немає підтвердження. Перевірте адресу або напишіть нам.", "Закрити", "Приватність", "Мої запити"],
    "ar": ["تواصل معنا", "ملاحظات", "استفسار عام", "طلب عرض توضيحي", "طلب تجربة", "طلب عرض سعر", "بريد الرد", "نوع الطلب", "ما الذي تريد تحقيقه؟", "ماذا يمكننا تحسينه؟", "اذكر الوقت المناسب والمنطقة الزمنية.", "لا تكتب كلمات مرور أو مفاتيح أو بيانات حساسة.", "أوافق على حفظ بريدي ورسالتي وصفحة المصدر في HubSpot لمتابعة طلبي فقط دون تسويق.", "إرسال الطلب", "إرسال الملاحظات", "جارٍ الإرسال…", "تم الاستلام. سنرد عبر البريد.", "لم يتأكد الإرسال. تحقق من عنوانك أو راسلنا.", "إغلاق", "الخصوصية", "طلباتي"],
    "he": ["צור קשר", "משוב", "שאלה כללית", "בקשת הדגמה", "בקשת ניסיון", "בקשת הצעת מחיר", "דוא״ל לתשובה", "סוג פנייה", "מה המטרה שלך?", "מה אפשר לשפר?", "נא לציין שעה ואזור זמן.", "אין לכלול סיסמאות, מפתחות או מידע רגיש.", "אני מסכים לשמירת הדוא״ל, ההודעה ודף המקור ב־HubSpot לצורך טיפול בפנייה זו בלבד, ללא שיווק.", "שליחת פנייה", "שליחת משוב", "שולח…", "התקבל. נשיב בדוא״ל.", "אין אישור מסירה. בדקו את הכתובת או שלחו דוא״ל.", "סגירה", "פרטיות", "הפניות שלי"],
    "fa": ["تماس", "بازخورد", "پرسش عمومی", "درخواست نمایش", "درخواست آزمایش", "درخواست قیمت", "ایمیل پاسخ", "نوع درخواست", "هدف شما چیست؟", "چه چیزی را بهبود دهیم؟", "زمان و منطقه زمانی را بنویسید.", "رمز، کلید یا اطلاعات حساس ننویسید.", "با ذخیره ایمیل، پیام و صفحه مبدأ در HubSpot فقط برای این درخواست و بدون بازاریابی موافقم.", "ارسال درخواست", "ارسال بازخورد", "در حال ارسال…", "دریافت شد. با ایمیل پاسخ می‌دهیم.", "ارسال تأیید نشد. نشانی را بررسی کنید یا ایمیل بزنید.", "بستن", "حریم خصوصی", "درخواست‌های من"],
    "ur": ["رابطہ", "رائے", "عام سوال", "ڈیمو کی درخواست", "آزمائش کی درخواست", "قیمت پوچھیں", "جوابی ای میل", "درخواست کی قسم", "آپ کیا کرنا چاہتے ہیں؟", "کیا بہتر کیا جا سکتا ہے؟", "وقت اور ٹائم زون بتائیں۔", "پاس ورڈ، کلید یا حساس معلومات نہ لکھیں۔", "میں ای میل، پیغام اور ماخذ صفحہ صرف اس درخواست کے لیے HubSpot میں محفوظ کرنے پر رضامند ہوں۔ کوئی تشہیر نہیں۔", "درخواست بھیجیں", "رائے بھیجیں", "ارسال ہو رہا ہے…", "موصول ہوا۔ ای میل پر جواب دیں گے۔", "تصدیق نہیں ہوئی۔ پتہ دیکھیں یا ای میل کریں۔", "بند کریں", "رازداری", "میری درخواستیں"],
    "hi": ["संपर्क", "सुझाव", "सामान्य सवाल", "डेमो माँगें", "ट्रायल माँगें", "कीमत पूछें", "जवाब के लिए ईमेल", "अनुरोध का प्रकार", "आप क्या करना चाहते हैं?", "हम क्या सुधार सकते हैं?", "समय और समय क्षेत्र बताएँ।", "पासवर्ड, कुंजी या संवेदनशील जानकारी न दें।", "मैं केवल इस अनुरोध के लिए ईमेल, संदेश और मूल पेज को HubSpot में सहेजने की अनुमति देता हूँ। कोई मार्केटिंग नहीं।", "अनुरोध भेजें", "सुझाव भेजें", "भेज रहे हैं…", "मिल गया। ईमेल से जवाब देंगे।", "पुष्टि नहीं हुई। पता जाँचें या ईमेल करें।", "बंद करें", "गोपनीयता", "मेरे अनुरोध"],
    "bn": ["যোগাযোগ", "মতামত", "সাধারণ প্রশ্ন", "ডেমো চাই", "ট্রায়াল চাই", "দাম জানতে চাই", "উত্তরের ইমেল", "অনুরোধের ধরন", "আপনার লক্ষ্য কী?", "কী উন্নত করা যায়?", "সময় ও সময় অঞ্চল জানান।", "পাসওয়ার্ড, কী বা সংবেদনশীল তথ্য দেবেন না।", "শুধু এই অনুরোধের জন্য ইমেল, বার্তা ও উৎস পাতা HubSpot-এ রাখতে সম্মতি দিচ্ছি। বিপণন নয়।", "পাঠান", "মতামত পাঠান", "পাঠানো হচ্ছে…", "পেয়েছি। ইমেলে উত্তর দেব।", "নিশ্চিত করা যায়নি। ঠিকানা যাচাই করুন বা ইমেল করুন।", "বন্ধ করুন", "গোপনীয়তা", "আমার অনুরোধ"],
    "tr": ["İletişim", "Geri bildirim", "Genel soru", "Demo iste", "Deneme iste", "Teklif al", "Yanıt e-postası", "Talep türü", "Ne yapmak istiyorsunuz?", "Neyi geliştirebiliriz?", "Saat ve saat dilimi belirtin.", "Parola, anahtar veya hassas bilgi girmeyin.", "E-posta, mesaj ve kaynak sayfanın yalnızca bu talep için HubSpot’ta saklanmasını kabul ediyorum. Pazarlama yok.", "Talebi gönder", "Görüş gönder", "Gönderiliyor…", "Alındı. E-postayla yanıtlayacağız.", "Onaylanmadı. Adresi kontrol edin veya e-posta gönderin.", "Kapat", "Gizlilik", "Taleplerim"],
    "id": ["Hubungi kami", "Masukan", "Pertanyaan umum", "Minta demo", "Minta uji coba", "Minta penawaran", "Email balasan", "Jenis permintaan", "Apa tujuan Anda?", "Apa yang bisa diperbaiki?", "Sertakan waktu dan zona waktu.", "Jangan sertakan kata sandi, kunci, atau data sensitif.", "Saya setuju email, pesan, dan halaman asal disimpan di HubSpot hanya untuk permintaan ini. Tanpa pemasaran.", "Kirim permintaan", "Kirim masukan", "Mengirim…", "Diterima. Kami akan membalas lewat email.", "Belum terkonfirmasi. Periksa alamat atau kirim email.", "Tutup", "Privasi", "Tiket saya"],
    "ms": ["Hubungi kami", "Maklum balas", "Soalan umum", "Minta demo", "Minta percubaan", "Minta sebut harga", "E-mel balasan", "Jenis permintaan", "Apakah matlamat anda?", "Apa yang boleh diperbaiki?", "Nyatakan masa dan zon waktu.", "Jangan sertakan kata laluan, kunci atau data sensitif.", "Saya bersetuju e-mel, mesej dan halaman asal disimpan dalam HubSpot hanya untuk permintaan ini. Tiada pemasaran.", "Hantar", "Hantar maklum balas", "Menghantar…", "Diterima. Kami akan membalas melalui e-mel.", "Belum disahkan. Semak alamat atau e-mel kami.", "Tutup", "Privasi", "Tiket saya"],
    "vi": ["Liên hệ", "Góp ý", "Câu hỏi chung", "Yêu cầu demo", "Đăng ký dùng thử", "Yêu cầu báo giá", "Email phản hồi", "Loại yêu cầu", "Bạn muốn làm gì?", "Chúng tôi nên cải thiện gì?", "Ghi rõ thời gian và múi giờ.", "Không gửi mật khẩu, khóa hoặc dữ liệu nhạy cảm.", "Tôi đồng ý lưu email, nội dung và trang nguồn trong HubSpot chỉ để xử lý yêu cầu này. Không tiếp thị.", "Gửi yêu cầu", "Gửi góp ý", "Đang gửi…", "Đã nhận. Chúng tôi sẽ trả lời qua email.", "Chưa xác nhận. Kiểm tra địa chỉ hoặc gửi email cho chúng tôi.", "Đóng", "Quyền riêng tư", "Yêu cầu của tôi"],
    "th": ["ติดต่อเรา", "ความคิดเห็น", "สอบถามทั่วไป", "ขอชมการสาธิต", "ขอทดลองใช้", "ขอใบเสนอราคา", "อีเมลตอบกลับ", "ประเภทคำขอ", "คุณต้องการทำอะไร", "ควรปรับปรุงอะไรบ้าง", "ระบุเวลาและเขตเวลา", "อย่าใส่รหัสผ่าน คีย์ หรือข้อมูลที่ละเอียดอ่อน", "ฉันยินยอมให้เก็บอีเมล ข้อความ และหน้าต้นทางใน HubSpot เพื่อคำขอนี้เท่านั้น ไม่ใช้เพื่อการตลาด", "ส่งคำขอ", "ส่งความคิดเห็น", "กำลังส่ง…", "ได้รับแล้ว เราจะตอบทางอีเมล", "ยังไม่ยืนยัน โปรดตรวจที่อยู่หรือส่งอีเมลหาเรา", "ปิด", "ความเป็นส่วนตัว", "คำขอของฉัน"],
    "fil": ["Makipag-ugnayan", "Puna", "Pangkalahatang tanong", "Humiling ng demo", "Humiling ng pagsubok", "Humingi ng presyo", "Email para sa sagot", "Uri ng kahilingan", "Ano ang layunin mo?", "Ano ang dapat pagbutihin?", "Ilagay ang oras at time zone.", "Huwag ilagay ang password, susi o sensitibong datos.", "Pumapayag akong itago sa HubSpot ang email, mensahe at pinagmulang pahina para lang sa kahilingang ito. Walang marketing.", "Ipadala", "Ipadala ang puna", "Ipinapadala…", "Natanggap. Sasagot kami sa email.", "Hindi nakumpirma. Suriin ang address o mag-email sa amin.", "Isara", "Pagkapribado", "Mga tiket ko"],
    "sw": ["Wasiliana nasi", "Maoni", "Swali la jumla", "Omba onyesho", "Omba jaribio", "Omba bei", "Barua pepe ya majibu", "Aina ya ombi", "Unataka kutimiza nini?", "Tuboreshe nini?", "Taja muda na saa za eneo lako.", "Usiweke nywila, funguo au taarifa nyeti.", "Nakubali barua pepe, ujumbe na ukurasa wa chanzo kuhifadhiwa katika HubSpot kwa ombi hili pekee. Bila matangazo.", "Tuma ombi", "Tuma maoni", "Inatuma…", "Tumepokea. Tutajibu kwa barua pepe.", "Haijathibitishwa. Hakiki anwani au tutumie barua pepe.", "Funga", "Faragha", "Maombi yangu"],
  };
  const routeLang = location.pathname.match(/^\/(?:updates\/)?([a-z]{2,3}(?:-[a-z]+)?)(?:\/|$)/i)?.[1];
  const routeCode = routeLang?.toLowerCase().split('-')[0];
  const tag = (['zh','pt'].includes(routeCode) || Object.hasOwn(translations,routeCode)
    ? routeLang : document.documentElement.lang || 'en').toLowerCase();
  const short = tag.split('-')[0];
  const locale = short==='zh' ? (/hant|tw|hk|mo/.test(tag) ? 'zh-TW' : 'zh-CN')
    : short==='pt' ? 'pt-BR' : Object.hasOwn(translations,short) ? short : 'en';
  const [contact,feedback,inquiry,demo,trial,quote,emailLabel,typeLabel,question,improve,timeHint,
    sensitive,consent,submitRequest,submitFeedback,sending,received,deliveryError,closeLabel,privacy,tickets] = translations[locale];
  const offerMeasurement = !['pilrs.org','cluster.re8ch.com','2wood.cn','blog.2wood.cn','www.re8ch.com'].includes(site)
    && !window.navigator?.globalPrivacyControl && window.navigator?.doNotTrack !== '1'
    && !!document.currentScript?.src && new URL(document.currentScript.src).origin === 'https://brand-assets.re8ch.com';
  const zh = short==='zh';
  const useCases = {
    'Aesthete': ['Which makeup workflow would you like to evaluate?', '希望评估哪种妆效流程？'],
    'Anycam': ['What field task needs image capture?', '需要为哪种现场任务采集影像？'],
    'AnySite': ['What type of place do you want to model?', '希望为哪类地点建模？'],
    'CompoCV': ['Which role are you targeting? Please omit personal details.', '你希望匹配哪类岗位？无需提供个人资料。'],
    'Ledger': ['Which accounting workflow needs review? Please omit financial records.', '希望梳理哪类账务流程？请勿提供财务记录。'],

    'Pillars Cloud': ['How many clusters do you manage, and where do deployments get stuck?', '你管理多少个集群？部署时遇到了什么问题？'],
    'Siren': ['Which service needs monitoring? What incident would you like to catch earlier?', '你需要监控什么服务？希望更早发现哪类故障？'],
    'Strata Silica': ['What do you store, how much, and how do people access it?', '你存储哪类数据？容量和访问方式如何？'],
    '8i': ['Which task should your agents handle, and where will they run?', '希望智能体执行什么任务？计划在哪种环境运行？'],
    'biziops': ['Do you need identity, usage metering or billing? Describe your stack.', '需要身份认证、用量计量还是计费？请简述现有技术栈。'],
    'Phonaid': ['Which calls should be answered and who should receive the handoff?', '需要接听哪些来电？摘要应该交给哪个岗位？'],
    'Advanced Fabrics': ['Which Kubernetes network path do you need to diagnose?', '你要排查哪条 Kubernetes 网络路径？'],
    'Among Clusters': ['Which clusters need to communicate, and what must stay isolated?', '哪些集群需要互通？哪些资源必须隔离？'],
    'Public Edge': ['Which service needs public ingress and how should it fail over?', '哪个服务需要公网入口？故障时如何切换？'],
    'Bifurcate': ['Which Prometheus metrics should count toward usage or quota?', '哪些 Prometheus 指标需要计入用量或配额？'],
    'RE8CH': ['Which product or partnership would you like to discuss?', '希望了解哪款产品或哪类合作？']
  };
  const intents = {inquiry,demo,trial,quote};
  const requested = new URLSearchParams(location.search).get('contact');
  const salesMode = key => Object.hasOwn(useCases,brand) && Object.hasOwn(intents,key);
  const pilot = ['pilrs.org','srn.observer','stsil.com'].includes(site);
  const support = zh ? '售后支持' : ({ja:'サポート',ko:'지원',es:'Soporte',fr:'Assistance',de:'Support',it:'Assistenza',pt:'Suporte',ar:'الدعم',nl:'Hulp',pl:'Pomoc',ru:'Поддержка',uk:'Підтримка',he:'תמיכה',fa:'پشتیبانی',ur:'مدد',hi:'सहायता',bn:'সহায়তা',tr:'Destek',id:'Bantuan',ms:'Bantuan',vi:'Hỗ trợ',th:'ช่วยเหลือ',fil:'Suporta',sw:'Usaidizi'}[short] || 'Support');
  const labels = pilot ? {contact,support,feedback} : {contact,feedback};
  const host = document.createElement('re8ch-contact');
  host.lang = locale;
  host.dir = ['ar','he','fa','ur'].includes(locale) ? 'rtl' : 'ltr';
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    :host{font:normal 15px/1.45 system-ui,sans-serif;letter-spacing:normal;text-align:start;color-scheme:light}
    *{box-sizing:border-box}
    dialog,button,label,small{overflow-wrap:anywhere}
    select,nav button{min-width:0}
    :host([dir=rtl]) dialog{text-align:right}
    input[type=email]{direction:ltr}
    button,input,textarea{font:inherit;color:inherit}
    button{border:0;cursor:pointer;background:none;border-radius:12px;padding:10px 14px;font-weight:600}
    button:disabled{opacity:.6;cursor:wait}
    button:hover{filter:brightness(.92)}
    :focus-visible{outline:3px solid #6899ff;outline-offset:2px}
    #launch{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:2147483000;
      border:1px solid #ffffff38;background:#182127;color:white;border-radius:50px;display:flex;align-items:center;gap:8px;box-shadow:0 6px 22px #10182826}
    dialog{position:fixed;inset:auto 18px 18px auto;width:min(412px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 36px);
      margin:0;padding:22px;border:1px solid #80808038;border-radius:22px;color:#172127;background:#fff;box-shadow:0 16px 70px #0c172833;overscroll-behavior:contain}
    dialog::backdrop{background:#10152235}
    header,nav,.check{display:flex;align-items:center;gap:8px}
    header{justify-content:space-between;font-size:19px;font-weight:700}
    #close{font-size:22px;line-height:1;padding:7px 11px;background:#8881}
    nav{background:#80808015;border-radius:14px;padding:4px;margin:14px 0}
    nav button{flex:1;padding:8px;overflow-wrap:anywhere}
    [aria-pressed=true]{background:#fff;color:#172127;box-shadow:0 1px 4px #14243920}
    [hidden]{display:none!important}
    label{display:block;font-weight:600;margin:12px 0}
    input:not([type=checkbox]),textarea{display:block;border:1px solid #8893a377;background:transparent;border-radius:11px;width:100%;padding:10px;margin-top:5px;font-size:16px;font-weight:400}
    select{font:inherit;color:inherit;border:1px solid #8893a377;background:transparent;border-radius:11px;padding:10px;width:100%;margin-top:5px;font-size:16px}
    select option{background:Canvas;color:CanvasText}
    textarea{resize:vertical}
    .check,small,#status{font-size:13px;font-weight:400}
    .check{align-items:flex-start}
    input[type=checkbox]{flex:none;width:18px;height:18px;margin:1px 0}
    #send{width:100%;background:#16242d;color:white;padding:13px}
    a{color:inherit}small{display:block;margin-top:10px}#status:empty{display:none}
    @media(prefers-color-scheme:dark){dialog{background:#181c22;color:#f5f6fa;color-scheme:dark}#send,#launch{background:#eef3f8;color:#182127}}
    @media(max-width:520px){dialog{inset:auto 12px max(12px,env(safe-area-inset-bottom)) 12px;padding:16px;max-height:calc(100dvh - 48px)}}
  </style>
  <button id="launch" aria-haspopup="dialog"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17a3 3 0 0 1-2-3V7a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-7l-6 4v-5Z"/><path d="M7 9h10M7 13h6"/></svg>${labels.contact}</button>
  <dialog aria-labelledby="brand">
    <header><span id="brand">${brand}</span><button id="close" aria-label="${closeLabel}">×</button></header>
    <nav><button id="contact">${labels.contact}</button>${pilot ? `<button id="support">${support}</button>` : ''}<button id="feedback">${labels.feedback}</button></nav>
    <form method="dialog" class="ph-no-capture">
      <label>${emailLabel}<input type="email" required autocomplete="email" maxlength="254" name="email"></label>
      <label id="reason" hidden>${typeLabel}<select id="intent">${Object.entries(intents).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
      <label><span id="prompt"></span><textarea rows="3" required minlength="3" maxlength="2900" dir="auto" name="message"></textarea></label>
      <small>${sensitive}</small>
      ${pilot ? `<label hidden id="rating">${zh?'回访评分（可选，5 分最高）':'Follow-up rating (optional, 5 is best)'}<select id="score"><option value="">—</option>${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label>` : ''}
      <label class="check"><input type="checkbox" required name="consent" value="yes">${consent}</label>
      ${offerMeasurement ? `<label class="check"><input type="checkbox" name="measure" value="yes">${zh?'可选：允许 PostHog 匿名统计此次咨询结果，不含邮箱和正文。':'Optional: allow PostHog to count this inquiry outcome without my email or message.'}</label>` : ''}
      <button id="send" type="submit"></button>
    </form>
    <p role="status" id="status"></p>
    <small><a href="mailto:contact@re8ch.com">contact@re8ch.com</a> · <a target="_blank" rel="noopener" href="https://re8ch.com/${zh?'zh-CN':'en'}/privacy/">${privacy}</a></small>
  </dialog>`;
  const el = name => root.querySelector(name);
  const dialog = el('dialog'), form = el('form'), send = el('#send');
  let topic, previous, pending=false, supportRef;
  // An unconfirmed upstream response may still have created a CRM record.
  // Retain only the opaque reference, never a copy of the request.
  form.oninput = e => {
    if (['email','message'].includes(e.target.name) || e.target.id==='score') supportRef=undefined;
  };
  form.onreset = () => { supportRef=undefined; };
  const valid = mode => Object.hasOwn(labels,mode);
  const intent = el('#intent');
  function updateIntent(){
    const sales = topic==='contact' && salesMode(intent.value);
    el('#reason').hidden = !sales;
    if (pilot) el('#rating').hidden=topic!=='support';
    if (topic==='support') {
      el('#prompt').textContent=zh?'哪里遇到了问题？回访请附上原受理编号。':locale==='en'?'What went wrong? For follow-up, include your original reference.':question;
      send.textContent=zh?'提交支持请求':locale==='en'?'Send support request':submitRequest;
    } else if (sales && intent.value!=='inquiry') {
      const time = intent.value==='demo' ? ' '+timeHint : '';
      el('#prompt').textContent = (locale==='en' ? useCases[brand][0] : locale==='zh-CN' ? useCases[brand][1] : brand+' · '+question) + time;
      send.textContent = intents[intent.value];
    } else {
      el('#prompt').textContent = topic==='contact' ? question : improve;
      send.textContent = topic==='contact' ? submitRequest : submitFeedback;
    }
  }
  intent.onchange = updateIntent;
  function sync() {
    const mode = location.hash.slice(1);
    if (!valid(mode) && !salesMode(mode)) { dialog.close(); return; }
    if (form.hidden && !pending) {form.hidden=false;el('#status').textContent='';}
    const entering=mode==='support' && (!dialog.open || topic!=='support');
    topic = salesMode(mode) ? 'contact' : mode;
    if (salesMode(mode)) intent.value=mode;
    else if (mode==='contact' && !dialog.open) intent.value='inquiry';
    for (const key in labels) el('#'+key).setAttribute('aria-pressed',String(topic===key));
    updateIntent();
    if (entering) supportSignal('support_opened');
    if (!dialog.open) {
      dialog.showModal();
      if (topic==='contact') signal('inquiry_opened', intent.value, null);
    }
  }
  function supportSignal(event,is_test,score){
    document.dispatchEvent(new CustomEvent('re8ch:support',{detail:{event,is_test,score}}));
  }
  function signal(event, kind, test) {
    if (!salesMode(kind)) return;
    try {
      document.dispatchEvent(new CustomEvent('re8ch:inquiry', {detail:{event, intent:kind, is_test:test}}));
    } catch { /* Optional analytics must never change delivery. */ }
  }
  function open(mode) {
    if (pending) return;
    if (!dialog.open) previous = location.hash;
    if (salesMode(requested) && new URLSearchParams(location.search).has('contact')) {
      const url = new URL(location.href);
      url.searchParams.delete('contact');
      history.replaceState(history.state,'',url.pathname+url.search+url.hash);
    }
    history.replaceState(history.state,'',location.pathname+location.search+'#'+mode);
    sync();
  }
  dialog.onclose = () => {
    if (valid(location.hash.slice(1)) || salesMode(location.hash.slice(1))) history.replaceState(history.state,'',location.pathname+location.search+(previous||''));
    if (!pending) {form.reset();form.hidden=false;el('#status').textContent='';}
  };
  el('#close').onclick = () => dialog.close();
  el('#launch').onclick = () => open('contact');
  for (const key in labels) el('#'+key).onclick = () => open(key);
  window.addEventListener('hashchange',sync);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const a = event.composedPath().find(x=>x instanceof HTMLAnchorElement);
    if (!a || !a.href) return;
    const url = new URL(a.href);
    if (!url.searchParams.has('product') && url.origin==='https://re8ch.com' && url.pathname==='/inquire' && brands[url.searchParams.get('site')]===brand) {
      event.preventDefault();open('contact');
    }
  },true);
  form.onsubmit = async event => {
    event.preventDefault();
    if (pending) return;
    pending=send.disabled=true;
    const status = el('#status');
    status.textContent=sending;
    const isSupport=topic==='support';
    const kind = topic==='contact' ? intent.value : null;
    let test = null;
    try {
      const body = new URLSearchParams(new FormData(form));
      test = /^re8ch-qa-/i.test(body.get('email').trim()) || /@example\.com$/i.test(body.get('email').trim()) || /RE8CH-QA/i.test(body.get('message'));
      if (document.getElementById?.('re8ch-journey')?.hasAttribute('data-measuring') || !offerMeasurement || !kind || window.navigator?.globalPrivacyControl || window.navigator?.doNotTrack==='1') body.delete('measure');
      if (kind) body.set('intent',kind);
      body.set('topic',topic);
      let ref, score;
      if (isSupport) {
        ref = supportRef ??= crypto.randomUUID().replaceAll('-','').slice(0,16);
        body.set('ref',ref);
        score=Number(el('#score').value);
        if (score) body.set('score',String(score));
      }
      if (topic==='contact' && salesMode(intent.value) && intent.value!=='inquiry') {
        body.set('message','['+brand+' / '+intent.value+'] '+body.get('message'));
      }
      const params = new URLSearchParams({card:'1',site,page:location.pathname});
      const result = await fetch('https://re8ch.com/inquire?'+params,{method:'POST',body,credentials:'omit',referrerPolicy:'origin',redirect:'error',signal:AbortSignal.timeout(15000)});
      if (result.status!==204) throw Error();
      supportRef=undefined;
      signal('inquiry_accepted', kind, test);
      form.reset();
      form.hidden=true;
      status.textContent=isSupport ? received+' · '+support+' #'+ref : received;
      if (isSupport) supportSignal('support_received',test,score);
    } catch {
      signal('inquiry_submit_failed', kind, test);
      status.textContent=isSupport && supportRef ? deliveryError+' · '+support+' #'+supportRef : deliveryError;
      if (isSupport) supportSignal('support_submit_failed',test);
    } finally {
      pending=send.disabled=false;
      if (!dialog.open) {form.reset();form.hidden=false;status.textContent='';}
    }
  };
  function enhance() {
    for (const footer of document.querySelectorAll('re8ch-footer .re8ch-footer__inner,footer.muxi-footer')) {
      if (footer.querySelector('[data-contact-links]')) continue;
      const row = document.createElement('div');
      row.dataset.contactLinks='';
      row.style.cssText='display:flex;gap:1.25rem;flex-wrap:wrap;padding:12px 0;align-items:center;font-size:15px';
      const links = salesMode('demo') ? {...labels,demo,trial,quote} : labels;
      for (const key in links) {
        const link = document.createElement('a');
        link.href='#'+key; link.textContent=links[key]; link.style.cssText='color:inherit;text-decoration:underline;text-underline-offset:4px';
        row.append(link);
      }
      row.lang=locale; row.dir=host.dir;
      footer.prepend(row);
    }
    for (const nav of document.querySelectorAll('re8ch-navigator')) {
      const mode = nav.getAttribute('contact-action') || 'contact';
      if (mode==='off') continue;
      let actions;
      try {actions=JSON.parse(nav.getAttribute('extra-actions')||'[]');}catch{continue;}
      if (!Array.isArray(actions)) continue;
      const href = mode==='tickets' ? nav.getAttribute('tickets-href') : valid(mode) ? '#'+mode : '';
      if (!href || (mode==='tickets' && !/^https:\/\//.test(href))) continue;
      if (pilot && mode==='contact' && !actions.some(a=>a?.href==='#support')) {
        actions.unshift({label:support,href:'#support'});
        nav.setAttribute('extra-actions',JSON.stringify(actions));
      }
      if (actions.some(a=>a?.href===href || (mode==='contact' && a?.href?.startsWith('https://re8ch.com/inquire?')))) continue;
      actions.unshift({label:labels[mode] || tickets,href});
      nav.setAttribute('extra-actions',JSON.stringify(actions));
    }
  }
  const observer = new MutationObserver(records=>{
    if (records.some(r=>r.target.matches?.('re8ch-footer') || [...r.addedNodes].some(x=>x.matches?.('re8ch-navigator,re8ch-footer,.muxi-footer') || x.querySelector?.('re8ch-navigator,re8ch-footer,.muxi-footer')))) enhance();
  });
  observer.observe(document.body,{childList:true,subtree:true});
  enhance();
  if (!location.hash && salesMode(requested)) open(requested);
  else sync();
})();
