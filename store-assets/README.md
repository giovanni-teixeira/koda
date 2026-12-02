# 🎨 Koda App — Ícones Oficiais para Lojas e Produção

Assets gerados a partir do design canônico do Figma ([Node 1:24](https://www.figma.com/design/PavJetGaPCWJcp06kIHmQx/Koda-App---%C3%8Dcone?node-id=1-24&m=dev)) com o novo mascote camaleão Koda, circuitos cibernéticos e robô-mosca no gradiente oficial verde-para-azul (`#7BCB6D` ➔ `#45B1FF` ➔ `#00B7FF`).

---

## 📁 Estrutura de Arquivos

### 1. `google-play-store/` (Google Play Console)
* **`icon-512x512.png`** (Recomendado para envio na Google Play)
  * Resolução: **512 x 512 px**
  * Formato: **PNG 32-bit (sRGB)**
  * Tamanho: < 100 KB (limite da Google é 1024 KB)
  * Cantos retos: A Google Play Store aplica automaticamente o recorte squircle (20% de raio) e a sombra dinâmica. Enviar cantos pré-arredondados causa artefatos escuros.
* **`icon-rounded-512x512.png`**
  * Resolução: **512 x 512 px**
  * Versão com cantos arredondados (squircle de raio 100px) e fundo transparente para landing pages, mockups e apresentações.
* **`feature-graphic-1024x500.png`** (Gráfico de Destaque Obrigatório da Google Play)
  * Resolução: **1024 x 500 px**
  * Formato: **PNG 24-bit sRGB**
  * Banner horizontal com o logo Koda e o mascote estilizado para a listagem da Play Store.

### 2. `apple-app-store/` (App Store Connect / iOS)
* **`app-store-icon-1024x1024.png`** (Recomendado para envio na App Store)
  * Resolução: **1024 x 1024 px**
  * Formato: **PNG 24-bit RGB (100% opaco, sem transparência)**
  * Conformidade estrita: A Apple rejeita qualquer ícone com transparência (`ITMS-90717`). O iOS aplica o corte contínuo de curvatura automaticamente em todos os iPhones e iPads.
* **`app-store-icon-rounded-1024x1024.png`**
  * Resolução: **1024 x 1024 px**
  * Versão squircle com transparência para marketing e materiais de divulgação.

### 3. `android-adaptive/` (Android Studio & Mipmap)
* **`adaptive-foreground-1024x1024.png`**: Mascote centralizado com margem de segurança de 66% (safe zone) e fundo transparente.
* **`adaptive-background-1024x1024.png`**: Fundo com o gradiente oficial Koda (1024 x 1024 px).

---

## 📱 Assets do Aplicativo Local (Expo / React Native)
Os arquivos locais do app já foram atualizados e sincronizados em:
* `assets/images/icon.png` (1024 x 1024 px)
* `assets/images/adaptive-icon.png` (1024 x 1024 px, adaptive safe zone)
* `assets/images/splash-icon.png` (512 x 512 px)
* `assets/images/favicon.png` (48 x 48 px)
* `app.json` configurado com `adaptiveIcon.foregroundImage` e `backgroundColor: "#7BCB6D"`.
