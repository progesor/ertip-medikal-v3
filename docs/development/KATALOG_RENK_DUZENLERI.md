# Katalog renk düzenleri ve karşılaştırma PDF’i

Katalog Stüdyosu, ürün yerleşiminden bağımsız beş renk kuralı sunar: Sade,
Renkli şeritler, Renkli kartlar, Editoryal ve Çift ton. Eski çalışmalar Sade
ile açılır. Kapak havası, ürün yoğunluğu ve sayfa planı ayrı ayarlardır.

## Kullanım

- Hazır palet seçin veya ana renk ve ikinci rengi değiştirin. Kategoriye göre
  renk seçeneği yalnızca bu iki renkten türetilmiş tonları kullanır.
- Sayfa atölyesinde tek bir sayfanın renk kuralını veya vurgu rengini
  değiştirebilirsiniz. Varsayılan seçenek katalog ayarını izler.
- Renkli zeminlerde başlık ve SKU yazıları otomatik olarak açık/koyu seçilir.
  Ürün fotoğrafları renk filtresi uygulanmadan beyaz yüzeyde gösterilir.
- **Dışa aktarma → Demo · Tasarım karşılaştırması** seçeneği, seçili ürünlerin
  ilk dokuzunu kullanır. En az dokuz yayımlanmış ürün gerekir. Karşılaştırma
  için Tüm ürünler seçilebilir; kaynak ürünler ve kayıtlı sayfa planı değişmez.
- Demo tek paletle 35 A4 dikey sayfa üretir: 7 yerleşim × 5 renk kuralı.
  Yerleşimler: tek ürün vitrin, iki ürün yan yana, iki ürün satırlar, 4/6/9
  ürünlü ızgara ve dört ürünün iki bölüm halinde yerleşimi. Her sayfada
  yerleşim ve renk kuralının adı bulunur. Aynı yerleşimde aynı ürünler kullanılır.
- Demoda 6/9 ürünlü ve bölümlü sayfalarda kısa açıklama gizlenir; teknik
  özellik sayısı yoğun sayfalarda iki, diğerlerinde dört ile sınırlanır.
  Varyasyonlar, paketleme, bağlantılar ve ölçü ekleri kapatılır. Bu değişiklikler
  yalnızca demo dosyasına uygulanır. Uzun içerik bir örneği birden fazla sayfaya
  taşırırsa eksik bir örnek sunmak yerine anlaşılır bir hata verilir.
- Demo dosyası mevcut iş kuyruğunda hazırlanır; dosya arşivinden indirilir
  ve mevcut yönetici silme yetkisiyle silinebilir.

## Teknik notlar

Renk kuralları `appearance.ts` ve `colorStyles.ts` içinde merkezileştirilmiştir.
PDF, sunucuda ölçülen önizleme ve düzenlenebilir SVG aynı HTML/CSS kaynağını
kullanır. Kapak süsleri SVG’ye taşınabilen gerçek DOM öğeleridir.
Karşılaştırma, normal sayfa planının ürün tekilleştirmesini değiştirmeden ayrı
bir plan üretir. Normal kataloglarda ürünler yine yalnızca bir kez yerleştirilir.

Ayarlar mevcut JSON alanlarında saklandığından veritabanı migration gerektirmez.
Yeni bağımlılık eklenmemiştir.

## Doğrulama

- Katalog birim testleri, TypeScript ve değişen dosyalarda ESLint.
- Yerel arşivdeki gerçek ürün verisi/görselleri ile 35 sayfalık karşılaştırma;
  her örnek için sayfa sayısı, ürün adedi ve taşma kontrolü.
- Beyaz/sarı, siyah/beyaz ve terracotta paletlerinde aynı 35 örnek; serif yazı tipi.
- Beş renk kuralında kapak, içindekiler, bölüm ayırıcı, ürün sayfaları ve arka
  kapak içeren PDF + SVG paketleri; canlı metinlerin ve sayfaların korunması.
- Çıktı PDF’lerini görüntüye çevirerek görsel inceleme.

Test sunucusunda: önce bir katalogda renk düzenini seçip Önizle'yi deneyin;
ardından Tüm ürünler seçimiyle Demo dışa aktarımını başlatın. Arşiv kaydının
35 sayfa ile tamamlandığını, dosyanın indiğini ve normal PDF seçeneğine dönünce
kendi sayfa planınızın korunduğunu kontrol edin.
