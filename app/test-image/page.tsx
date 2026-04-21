import Image from "next/image"; // ← IMPORT ESSENTIEL

export default function TestImagePage() {
  return (
    <div style={{ padding: 20 }}>
      <h1>Test d'affichage des images</h1>

      <h2>1. Balise img classique</h2>
      <img src="/DSC_0577.png" alt="Test 1" width="300" />

      <h2>2. Next/Image (fill)</h2>
      <div style={{ position: 'relative', width: 300, height: 200 }}>
        <Image
          src="/DSC_0577.png"
          alt="Test 2"
          fill
          style={{ objectFit: 'cover' }}
        />
      </div>

      <h2>3. Next/Image (avec dimensions)</h2>
      <Image
        src="/DSC_0577.png"
        alt="Test 3"
        width={300}
        height={200}
      />

      <h2>4. Fichier statique direct</h2>
      <p>
        Ouvrez ce lien dans un nouvel onglet :{" "}
        <a href="/DSC_0577.png" target="_blank" rel="noreferrer">
          /DSC_0577.png
        </a>
      </p>
    </div>
  );
}