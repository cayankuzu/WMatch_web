# WMatch web

WMatch’in public ürün landing’i, yasal/güvenlik sayfaları ve Supabase e-posta doğrulama/şifre sıfırlama yüzeyidir.

Canlı adres: <https://cayankuzu.github.io/WMatch_web/>

## Route’lar

- `/` — Figma tasarımına uygun ürün landing’i ve gerçek uygulama mock’u
- `/support.html` — destek ve güvenlik iletişim merkezi
- `/privacy.html` — gizlilik / KVKK politikası
- `/child-safety.html` — çocuk güvenliği standardı
- `/account-deletion.html` — hesap silme ve veri kaldırma talebi
- `/terms.html` — kullanım şartları
- `/auth/verify/` — Supabase e-posta doğrulama akışı
- `/auth/reset-password/` — Supabase recovery ve yeni şifre akışı
- `/404.html` — GitHub Pages özel 404 sayfası

## Yerel çalıştırma

Proje statik olduğu için depo kökünü herhangi bir statik sunucuyla açabilirsin:

```powershell
python -m http.server 4187 --bind 127.0.0.1
```

Ardından `http://127.0.0.1:4187/` adresini aç.

## Yapılandırma

`assets/config.js` yalnızca public istemci değerlerini içerir:

- Supabase URL ve anon key
- Uygulama deep link’i
- Destek, gizlilik ve güvenlik e-postaları
- Gerçek yayınlandıklarında mağaza URL’leri

Service-role key veya private secret bu dosyaya eklenmemelidir. Yeni ortam kurulumunda `assets/config.example.js` şablon olarak kullanılabilir.

Mağaza URL’leri yayınlanana kadar landing’de yalnızca doğru “Yakında” durumu gösterilir.

## Yayın

GitHub Pages depo kökünü `main` dalından yayınlar. `main` dalına gönderilen doğrulanmış commit Pages build’ini otomatik başlatır.

Supabase Dashboard → Authentication → URL Configuration alanında şunlar Redirect URLs listesinde bulunmalıdır:

- `https://cayankuzu.github.io/WMatch_web/auth/verify/`
- `https://cayankuzu.github.io/WMatch_web/auth/reset-password/`

Mobil uygulamadaki `PUBLIC_WEB_BASE_URL` bu canlı base URL ile aynı kalmalıdır.

## Tasarım ve QA belgeleri

- `docs/redesign/WMATCH_AUDIT.md`
- `docs/redesign/WMATCH_DESIGN.md`
- `docs/redesign/WMATCH_CONTENT.md`
- `docs/redesign/WMATCH_MEDIA_POLICY.md`
- `docs/redesign/WMATCH_QA.md`
- `docs/ASSET_LICENSES.md`
