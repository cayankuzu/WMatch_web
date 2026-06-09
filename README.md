# WMatch_web

Bu klasör WMatch için public yayınlanacak statik web yüzeyidir.

Kapsam:
- `privacy.html`: Gizlilik politikası
- `child-safety.html`: Çocuk güvenliği standardı
- `account-deletion.html`: Uygulama dışı hesap silme talebi
- `terms.html`: Kullanım şartları
- `auth/verify/`: E-posta doğrulama sayfası
- `auth/reset-password/`: Web üzerinden şifre yenileme sayfası

Yayın öncesi yapman gereken minimum işler:
1. `assets/config.example.js` dosyasını `assets/config.js` olarak kopyala.
2. `supabaseUrl`, `supabaseAnonKey`, destek e-postaları ve mağaza linklerini kendi gerçek değerlerinle güncelle.
3. Bu klasörü GitHub Pages, Vercel veya Netlify gibi public bir hosta yayınla.
4. Mobil uygulamadaki `src/shared/config/publicWeb.ts` içindeki `PUBLIC_WEB_BASE_URL` değerini bu yayınlanan alan adıyla değiştir.
5. Supabase Dashboard > Authentication > URL Configuration bölümünde aşağıdaki URL'leri Redirect URLs listesine ekle:
   - `https://senin-domainin.com/auth/verify/`
   - `https://senin-domainin.com/auth/reset-password/`
   - Gerekirse GitHub Pages veya preview domain varyasyonları
6. Supabase Dashboard > Authentication > Providers > Email altında `Confirm email` ayarını açık tut.
7. Şifre sıfırlama ve doğrulama maillerinde kullanılan template'lerin varsayılan Supabase akışını bozmadığından emin ol.

Notlar:
- `auth` altındaki sayfalar menüde öne çıkarılmaz; yalnızca e-posta akışları için kullanılır.
- `auth/reset-password/` sayfası yeni şifreyi iki kez ister ve Supabase recovery akışını doğrudan web sayfasında tamamlar.
- Bu klasör tek başına statik yayın içindir; mobil uygulamanın private kalmasına engel olmaz.
