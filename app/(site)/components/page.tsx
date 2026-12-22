import { TextArea } from "@/components/text-area";
import { Badge, Button, Card, Empty, Field, Notice, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/current-user";

export const metadata = { title: "Bileşenler" };

/** Hazır parçaların vitrini. Yeni sayfa yazarken buradan kopyala. */
export default async function ComponentsPage() {
  await requireUser();
  return (
    <>
      <PageHead title="Bileşenler">Yeni sayfa yaparken kullanılacak hazır parçalar.</PageHead>
      <div className="halves">
        <Card title="Butonlar" description="Yeşil ana işlem, kırmızı silme ve engelleme içindir.">
          <div className="actions">
            <Button variant="primary">Kaydet</Button><Button>Vazgeç</Button><Button variant="danger">Sil</Button><Button variant="text">Bağlantı</Button><Button variant="primary" disabled>Bekle</Button>
          </div>
        </Card>
        <Card title="Etiketler">
          <div className="actions"><Badge tone="green">Aktif</Badge><Badge tone="red">Kapalı</Badge><Badge>Taslak</Badge></div>
        </Card>
        <Card title="Form alanları">
          <div className="form">
            <Field label="Ad" placeholder="Örn. Ayşe" hint="Kısa bir açıklama yazılabilir." />
            <Field label="Kapalı alan" defaultValue="Değiştirilemez" disabled />
            <TextArea label="Uzun metin" />
          </div>
        </Card>
        <div className="stack">
          <Card title="Bildirimler">
            <div className="stack"><Notice tone="green">Değişiklikler kaydedildi.</Notice><Notice tone="red">Bir sorun oldu, yeniden dene.</Notice></div>
          </Card>
          <Card title="Liste" action={<Button>Ekle</Button>}>
            <ul className="rows">
              <li className="row"><div className="row-main"><strong>İlk satır <Badge tone="green">Aktif</Badge></strong><small>Alt bilgi</small></div><Button>Düzenle</Button></li>
              <li className="row"><div className="row-main"><strong>İkinci satır <Badge tone="red">Kapalı</Badge></strong><small>Alt bilgi</small></div><Button>Düzenle</Button></li>
            </ul>
          </Card>
          <Card title="Boş durum"><Empty title="Kayıt yok">Liste boşken ne yapılacağını söyler.</Empty></Card>
        </div>
      </div>
    </>
  );
}
