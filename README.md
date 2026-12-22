# web

Projenin sitesi. Ziyaretçi buraya doğrudan değil, `gate` üzerinden gelir: giriş ve yetki kapıda çözülür, site hazır kimlikle açılır. Veriler `api` projesinden okunur.

```
ziyaretçi → gate → web → api
               └──────────↗  (/api adresleri)
```

## Sayfalar

| Adres | Ne yapar | Kim açar |
| --- | --- | --- |
| `/` | Son duyurular ve notlar | Giriş yapan |
| `/notes` | Kendi notunu ekle, düzenle, sil | Giriş yapan |
| `/announcements` | Duyuruları oku | Giriş yapan |
| `/components` | Hazır arayüz parçaları | Giriş yapan |
| `/admin` | Duyuru yayınla, sil | Yönetici |
| `/health` | Ayakta mı? | Herkes |

Notlar ve duyurular örnektir; kendi projende yerlerine kendi konunu koyarsın.

## Nasıl çalışır

- **Kimlik:** Gate her isteğe 60 saniyelik imzalı kimlik ekler. `proxy.ts` ve sayfalar imzayı ayrı ayrı doğrular. Sitenin kendi `vercel.app` adresine gelen ziyaretçi aynı sayfayla gate'e yönlendirilir.
- **Okuma:** Sayfa açılırken web'in sunucusu api'yi doğrudan çağırır (`lib/api.ts`).
- **Kaydetme ve silme:** Tarayıcı `/api/...` adresine gönderir, istek gate'ten geçer (`lib/send.ts`).

## Yeni sayfa eklemek

1. `app/(site)/adres/page.tsx` dosyasını oluştur; ilk satırı `await requireUser()` ya da `await requireAdmin()` olsun.
2. `components/nav.tsx` içine menü satırını ekle.
3. Veri gerekiyorsa `lib/api.ts` içine okuma fonksiyonunu yaz.

## Kendi bilgisayarında

```bash
npm install
npm run dev
```

Ayar olmadan demo yöneticiyle açılır. `api` projesinin de demo hâlinde `http://localhost:3001` adresinde çalışması gerekir (`npm run dev -- -p 3001`).

## Ayarlar

| Ad | Açıklama |
| --- | --- |
| `SIGNING_SECRET` | `gate` ve `api` ile aynı değer, en az 32 karakter |
| `API_URL` | `api` projesinin adresi |
| `GATE_URL` | `gate` projesinin adresi; siteye doğrudan gelen buraya yönlendirilir (isteğe bağlı, boşsa 403 alır) |
| `AUTH_URL` | `auth` projesinin adresi; menüdeki "Hesabım" bağlantısı (isteğe bağlı) |
| `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS` | İstek ölçümlerini Grafana'ya gönderir; `monitor` oradan okur (isteğe bağlı, `auth` ile aynı değerler) |

Site yayınlandıktan sonra adresi `gate` projesine `WEB_URL` olarak eklenir. Canlıda zorunlu bir ayar eksikse site 503 döner.

## Kontroller

```bash
npm test
npm run lint
npm run build
```
