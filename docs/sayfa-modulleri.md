# Sayfa modüllerini düzenleme

**İçerik Yönetimi → Sayfalar** bölümünden bir sayfa açın ve düzenlemek istediğiniz dili seçin. **Sayfa İçeriği → Sayfa bölümleri** alanında bir bölüm ekleyebilir, çoğaltabilir, taşıyabilir veya kaldırabilirsiniz. Aynı modülü bir sayfada farklı içeriklerle birden fazla kez kullanabilirsiniz.

Türkçe ve İngilizce sayfa düzenleri birbirinden bağımsızdır. İkinci dilde de sıralama, metin ve bağlantıları kontrol edin. Değişiklikleri ziyaretçilere göstermek için düzenlediğiniz sayfayı yayımlayın.

## Ana sayfayı ve ürün fotoğraflarını yönetme

Ana sayfayı **Sayfalar** içinde kalıcı bağlantısı `home` olan kayıttan açın. Bu adresi koruyun. Sayfanın kapağını, ürün noktalarını, kategori şeridini, filmli tanıtımları ve diğer bölümleri **Sayfa İçeriği → Sayfa bölümleri** alanında düzenleyin.

| Değişiklik | Paneldeki yeri | Görünüm |
| --- | --- | --- |
| Ürün fotoğrafı ve sıralama | Ürünler → ilgili ürün → Görseller ve Medya → Ana Görsel ve Ürün Galerisi | Ürün sayfasını besler. Seçilen renge veya varyasyona özel galeri varsa onun gösterim ayarları geçerlidir. |
| Kart fotoğrafı | Aynı sekmede Katalog kartı görseli | Katalogda ve arama önerilerinde kullanılır. Boşsa ana görsel kullanılır. Tam eşleşen seçeneğin kendi fotoğrafı önceliklidir. |
| Bölüme özel fotoğraf | Sayfa bölümleri → Etkileşimli ürün sahnesi → Ürün noktaları veya Ürün tanıtımı ve film → Ürünler | Sadece ilgili noktayı ya da tanıtımı değiştirir. Ürün fotoğrafının sonraki değişikliklerini otomatik izlemek için özel fotoğrafı boş bırakın. |
| Paylaşım kapağı | Sayfalar → Ana sayfa → Arama sonuçları → Sosyal Medya Görseli | Boşsa sıradaki ilk uygun sahne, kapak veya slayt fotoğrafı kullanılır. Diğer sayfalarda o kaydın özel kapağı, ardından varsa ürün veya haber fotoğrafı önceliklidir. |
| Ortak bağlantı metinleri | Site Ayarları → Dil ve metinler → Ana sayfa ve ürün vitrini | Ürüne, filme, tüm ürünlere ve haberlerle etkinliklere giden bağlantıları her dilde ayrı düzenleyin. Alanı temizlemek varsayılan metni geri getirir. |

Yeni yüklemelerden sonra görsel optimizasyon panelinde **yeni/değişen görseller** işlemini çalıştırın. Kayıtlı görselleri güncellemek için kod dağıtımı gerekmez.

### Tam yedeği taşıma

Tam `.ertip` paketi veritabanını ve medya dosyalarını içerir. Uygulama kodunu, sunucu ayarlarını ve şifreleme anahtarını ayrıca yönetin. Sayfa modülleri için hedefte uyumlu kod sürümü ve veritabanı şeması gerekir. Kaynak anahtarını güvenli biçimde saklayın.

Test paketini önce ayrı bir kopyada açın. Yeni tasarım onaylandıktan sonra canlı sistemin güncel tam yedeğini alın. Tam geri yükleme hedef verilerini değiştirir. Canlı teklifleri, iletişim kayıtlarını, aboneleri, indirme kayıtlarını, kullanıcıları ve sonradan düzenlenen içerikleri koruyacak birleştirme planını kopyada doğrulayın. İki dildeki sayfaları, medya bağlantılarını, alan adı ayarlarını ve geri dönüşü kontrol edin.

## Sayfa görünümü

Sağ sütundaki **Sayfa görünümü** her iki dil için ortaktır. Seçim, metinleri, görselleri, bölüm sırasını ve kayıtlı bölüm ayarlarını korur.

- **Standart** ile her bölüm kendi yerleşim ayarlarını kullanır. Hakkımızda sayfasının önceki görünümüne dönmek için bu seçeneği seçip yayımlayın.
- **Kurumsal** kapak, görselli metin, sabit istatistikler, ürün grupları, özellikler, tarihçe ve iletişim çağrısına ortak bir düzen uygular. Kuruluş yılı gibi değerler ilk kareden itibaren doğru görünsün diye bu düzende sayılar sabit kalır. Fotoğraflı tarihçe ve özellikler, açılır metinler ve görselli kapaklar kendi ayarlarını kullanmaya devam eder.
- **Kurumsal · İstanbul** aynı düzene Boğaz çizimini ekler. Çizimi görmek için kapak bölümünün masaüstü ve mobil görsel alanlarını boş bırakın.

Test sitesinde [standart görünümü](https://ertip.progesor.net/tr/about-us?view=standard) kayıt değiştirmeden inceleyebilirsiniz.

## Etkileşimli ürün sahnesi

1. Başlığı ve arka plan fotoğrafını belirleyin. Yatay 3:2 bir görsel önerilir. Görselin kendi oranı telefonda da korunur.
2. **Ürün noktaları** alanında her işaret için bir ürün seçin. Görselin sol kenarı ve üst kenarı başlangıçtır. Soldan 25 ve yukarıdan 50 değerleri işareti görselin sol çeyreğine, orta yüksekliğe yerleştirir.
3. Açılan kartın adını ve fotoğrafını boş bırakırsanız ürün adı ve katalog fotoğrafı kullanılır. Açıklama ve öne çıkan özellik isteğe bağlıdır.
4. Film düğmesi için **Filmi oynatılacak ürün** seçin. Seçilen ürünün etkin bir ana filmi olmalıdır. Filmi kaldırmak için bu bağlantıyı temizleyin.
5. Kapak olarak kullanıyorsanız ilk sıraya yerleştirin. İlk sırada sayfa başlığı, diğer konumlarda bölüm başlığı olarak işaretlenir.

## Ürün tanıtımı ve film

| Sunum | Önerilen içerik |
| --- | --- |
| Geniş ürün tanıtımı | Koyu zeminde geniş bir fotoğraf, sağda ürün, solda metin alanı. Eklenen her ürün için ayrı bant oluşur. |
| Detay kartları | Aynı temada ürünler, uç detayları veya kısa tanıtım filmleri. |
| Kompakt ürün sırası | Ürün ailesi veya aksesuarlar. Telefonda görsel ve metin yan yana görünür. |

Özel görsel ve başlık yalnızca ilgili modülü etkiler. Fotoğraf seçilmezse önce katalog kartı görseli, ardından ana ürün fotoğrafı kullanılır. Listeden ürünü kaldırmak, ilgili ürünü katalogdan silmez.

**Ürün kaydındaki etkin filmi kullan** seçimini kaldırarak filmi sadece bu bölümde gizleyin. Filmi bütün sayfalardan gizlemek için **Ürünler → Video ve detaylar → Ürün filmini göster** seçimini kaldırın. Film dosyaları ürün düzenleme ekranından değiştirilir. Dar ve dikey bir ekranda varsa dikey sürüm oynatılır.

## Ürün Kategori Vitrini

Yerleşimden **Kategori şeridi** seçin. Manuel seçimde kategorileri görmek istediğiniz sırayla ekleyin. Şeride özel adlar ve görseller alanında dilediğiniz kategoriye kısa bir ad veya farklı bir görsel verebilirsiniz. Ürünü bulunmayan gruplar gizlenir.

## Görsel ve Metin

**Açılır bilgi metni** yerleşimi başlık tıklandığında içeriği ve varsa bağlantıyı gösterir. Bu yerleşimde görsel kullanılmaz. Bölümü normal görünüme döndürmek için iki sütunlu yerleşimi seçin.

## Adımlar ve bağlantılar

Bir süreci kısa adımlarla açıklayın. Ana düğmeyi ve diğer bağlantıları ihtiyaca göre ekleyin. Örneğin `/products`, `/quote-cart`, `/certificates` ve `/contact` kullanabilirsiniz. Site dil önekini kendisi ekler.

## Teknik çizim

Bir cihazın ön görünüşünü, ölçü şemasını veya parça detayını eklemek için bu bölümü kullanın. Başlık ve ana görsel gereklidir. Açıklama ve telefon görseli isteğe bağlıdır. Telefon görseli 640 pikselin altındaki ekranlarda gösterilir. Boş bırakırsanız ana görsel kullanılır.

Bu bölümü [ürün düzenleyicisindeki Teknik çizimler sekmesinden](urun-gorsel-eslestirme.md) de ekleyebilirsiniz. Her bölümün görünürlüğü, sırası ve içeriği kendi sayfasında ve dilinde yönetilir.

## İletişim ve konum

**Site Yapılandırması → Site Ayarları** içindeki iletişim alanlarını her dil için doldurun. **İletişim ve Talep Bloğu** içinde telefon ve e-posta boşsa bu bilgiler kullanılır. Bir sayfada farklı bir hat göstermek için modüldeki **Hızlı İletişim Bilgileri** alanlarını doldurun. Bu alanlar formun gönderim adresini değiştirmez.

- **Sertifikalar bağlantısını göster** seçeneği renkli belge kartını açar. Kartın açıklaması isteğe bağlıdır. Telefon ve e-posta mobilde formun üstündedir.
- **Lokasyon ve İletişim** bölümünü aynı sayfaya eklediğinizde adres kısayolu ilk dolu konum bölümüne gider. Her ofis için çalışma saatini ve harita adresini kontrol edin.
- Ürün sayfasından gelen ziyaretçinin ürün kodu forma taşınır. Teknik destek seçeneği için konular arasına Türkçede **Teknik destek**, İngilizcede **Technical support** satırı ekleyin.

## Sertifika galerisi

Her belge için adı, kart görselini ve varsa düzenleyen kurumu belirleyin. Belge grubu filtreler için kullanılır. Grup seçilmezse belge genel listede kalır. **Belgenin yazıldığı dil** alanına taramanın üzerindeki dili girin. Sayfanın Türkçe veya İngilizce olması bu seçimi etkilemez. İki dilde düzenlenmiş tek belge için **Türkçe ve İngilizce** seçin. Dili doğrulayamadığınızda alanı boş bırakın.

Kart açıldığında ziyaretçi kapak görselini büyütebilir. Bu nedenle belgenin okunaklı, tam sayfa bir taramasını kullanın. PDF eklerseniz **PDF’i aç** bağlantısı görünür. PDF yoksa **Tam boy aç** ile orijinal görsel açılır. Kurum ve açıklama yalnızca doldurulduğunda gösterilir. Yalnızca herkese açık belgeleri kullanın. Arama belge adı, açıklaması ve kurum adını kapsar.

## Katalog ve Ürünler menüsü

**Ürün Yönetimi → Kategoriler** bölümünden bir kategori açın.

- **Katalog sayfa başlığı** boşsa kategori adı kullanılır. Kısa açıklama ürünlerden önce görünür.
- **Ürünler sayfasında kategori görselini göster** kutusu başlangıçta kapalıdır. İşaretleyip kaydettiğinizde o kategorinin görseli iki dilde de başlığın yanında görünür. Görsel için yatay 3:2 kadraj önerilir. Kutuyu kapatmak menüyü ve vitrinleri etkilemez.
- **Ürünler menüsünde gösterim** bölümünde bir sıra numarası girin. Küçük sayılar önce görünür. 10, 20, 30 gibi aralıklar bırakabilirsiniz. Sayıyı silerseniz kategori menüden kalkar ve katalogda kalır.
- Kısa menü adını ve menü açıklamasını iki dilde ayrı düzenleyin. Sıra numarası iki dil için ortaktır. Sayfa içerisindeki kategori vitrinlerinin seçimleri bağımsızdır.
- Yeni bir kategori için o dilde başlığı ve bağlantısı bulunan en az bir ürün yayımlayın. Yayımlanmış ürün içeren alt kategoriler de hesaba katılır.

## Alt menü ve iletişim

**Site Yapılandırması → Site Ayarları → Alt menü** bölümünde iki dilin ayarlarını ayrı ayrı düzenleyebilirsiniz. Ürünler sütunu, kategorilerin üst menüdeki sırasını ve kısa adlarını kullanır. Bu sütunu kapatmak için **Üst menüdeki ürün gruplarını alt menüde de göster** seçimini kaldırın. Yasal bağlantılar ve alt bar aynı hedefi içeriyorsa alt bardaki metin kullanılır.

**Web tasarım imzası** ve **Web tasarım bağlantısı** alanlarında adı ve adresi güncelleyebilirsiniz. Bağlantıyı temizlerseniz sadece ad görünür. Adı da temizlerseniz imza kaybolur.

WhatsApp numarası ve başlangıç mesajı, sabit iletişim düğmesinin ayarlarından gelir. İletişim sütunundaki WhatsApp bağlantısı da aynı bilgileri kullanır. Düğme mobilde ekranın seçilen köşesinde yuvarlak simge olarak görünür.

Ürün sahnesi ve ürün vitrini modüllerinde film penceresindeki ürün bağlantısı, modülde seçilen ürünü ve sayfanın dilini izler.
