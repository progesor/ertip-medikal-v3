# Stüdyo ürün görsellerine uyarlanan vitrin — 11 Aralık 2026

## Değişiklikler

- Katalog, öne çıkan ürünler ve benzer ürünler ortak ProductCard bileşenini kullanır. 3:2 görsel alanı, kırpılmayan kaynak görsel ve nötr zemin ile fotoğrafın çevresindeki ek beyaz çerçeve ve multiply karışımı kaldırıldı.
- Kartlarda başlıklar kesilmez; SKU ve etkin varyant sayısı görselin altında gösterilir. Mobilde iki sütun ve daha kısa kartlar kullanılır.
- Katalog kategori alanı 244px genişliğinde, alt kategoriler açılır gruplar halinde düzenlendi. Mobilde kategori alanı kapanabilir. Sayfalama ilk/son ve komşu sayfalarla sınırlandı.
- Detay galerisi 4:3 ana görsel ve yatay küçük görsel şeridi kullanır. Mobilde önceki/sonraki kontrolleri görünürdür.
- Ana sayfa kategori kartları, bölüm aralıkları, iç sayfa başlıkları, haberler, sertifikalar ve teklif sepeti boşlukları dengelendi.
- Mobil iletişimde bilgiler haritadan önce gelir. Yüzen iletişim düğmesi mobilde küçük simgeye dönüşür; açıklama balonu masaüstünde etkileşimle görünür.

## Doğrulama

- TypeScript ve değişen TS/TSX dosyalarında ESLint başarılı.
- Üretim derlemesi başarılı. Yerel SMTP servisi bulunmadığı için bağlantı uyarısı ve mevcut yedekleme dosya izleme uyarıları görüldü; derlemeyi engellemedi.
- Yerel üretim sürümünde Türkçe/İngilizce ana sayfa, katalog, hakkımızda, iletişim, haberler, sertifikalar ve sepet; ayrıca üç Türkçe yasal sayfa HTTP 200 döndürdü (17 sayfa).
- 390px mobil ve 1265–1440px masaüstü ekranlarda temsilî sayfalar görsel olarak incelendi. Kategori açma/seçme, ürün detayına geçiş, galeri ileri geçişi ve büyütme çalıştı.
- Önizleme ayrı yerel veritabanı kopyasında yapıldı. Canlı içerik, ürün kayıtları ve medya dosyaları bu kod değişikliğiyle değiştirilmez. Yerel eski arşivde bulunmayan bazı medya dosyaları canlı yayın sonrasında ayrıca kontrol edilecektir.

## Yayın

Mevcut yayın dalı: `codex/netcup-backup-compatibility`. Hedef: Coolify Ertıp / production / ertip-live-web, https://ertip.com.
