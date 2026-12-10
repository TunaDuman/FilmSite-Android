## Gereksinimler

Projeyi yerel ortamda derleyip çalıştırmak için aşağıdakilerin kurulu olması gerekir:

- **Node.js 18+** ve **npm**
- **JDK 17** (ör. Eclipse Temurin JDK 17 — kurulumda `JAVA_HOME` değişkeni tanımlı olmalı)
- **Android Studio** ve **Android SDK** bileşenleri:
  - Android 15.0 (API 35) SDK Platform
  - Android SDK Build-Tools 35
  - Android SDK Platform-Tools (`adb`)
  - NDK (Side by side) `26.1.10909125`
- **Android Emülatör** veya **USB Hata Ayıklamayla telefona bağlanacak** açık fiziksel Android cihaz

### Windows Ortam Değişkenleri

1. **Sistem ortam değişkenlerini düzenle → Ortam Değişkenleri → Kullanıcı değişkenleri** bölümüne yeni değişken ekleyin:
   - `ANDROID_HOME` = `C:\Users\<KULLANICI_ADINIZ>\AppData\Local\Android\Sdk`
2. Aynı bölümde **Path** değişkenine şu yolu ekleyin:
   - `C:\Users\<KULLANICI_ADINIZ>\AppData\Local\Android\Sdk\platform-tools`
3. Terminali kapatıp yeniden açtıktan sonra `java -version` ve `adb version` komutlarının çalıştığını doğrulayın.

## 1. Backend Kurulumu (`backend/`)

```bash
cd backend
npm install
```

`backend/.dev.vars.example` dosyasını `backend/.dev.vars` olarak kopyalayıp kendi TMDB API Read Access Token (Bearer) ve Auth0 domain bilgilerinizi ekleyin:
`env.example.ts`dosyasını `env.ts` yapıp düzenlemeyi unutmayın.
```env
TMDB_API_KEY="TMDB_BEARER_TOKEN"
AUTH0_DOMAIN="dev-xxxxxx.us.auth0.com"
```

Yerel Cloudflare D1 veritabanı tablolarını oluşturun:

```bash
npx wrangler d1 execute movie-portal-db --local --file=./schema.sql
```

## 2. Auth0 Yapılandırması

1. **Auth0 Dashboard → Applications → Applications** üzerinden uygulamanızı açın (**Settings** sekmesi).
2. **Allowed Callback URLs** ve **Allowed Logout URLs** kutularının **ikisine de** `<AUTH0_DOMAIN>` yerine kendi Auth0 domain'inizi (`https://` olmadan) yazarak şu adresi ekleyin:

```text
com.filmsite.auth0://<AUTH0_DOMAIN>/android/com.filmsite/callback
```

3. Sayfanın altından **Save Changes** ile kaydedin.

## 3. Frontend Kurulumu (`frontend/` — Bare React Native Android)

```bash
cd frontend
npm install
```

1. `frontend/.env.example` dosyasını `frontend/.env` olarak kopyalayıp kendi bilgilerinizi girin:

```env
API_URL=http://localhost:8787
AUTH0_DOMAIN=dev-xxxxxx.us.auth0.com
AUTH0_CLIENT_ID=AUTH0_CLIENT_ID
```

2. `frontend/src/config/env.ts` dosyasındaki `RAW_API_URL`, `RAW_AUTH0_DOMAIN` ve `RAW_AUTH0_CLIENT_ID` değerlerini kendi Auth0 bilgilerinizle güncelleyin:

```ts
const RAW_API_URL = 'http://localhost:8787';
const RAW_AUTH0_DOMAIN = 'dev-xxxxxx.us.auth0.com';
const RAW_AUTH0_CLIENT_ID = 'AUTH0_CLIENT_ID';
```

3. `frontend/android/app/build.gradle` içindeki `dotenv.gradle` satırının şu şekilde olduğunu doğrulayın:

```groovy
apply from: file("../../node_modules/react-native-config/android/dotenv.gradle")
```

4. Repo içinde `gradlew`, `gradlew.bat`, `android/gradle/wrapper/gradle-wrapper.jar` veya `android/app/debug.keystore` dosyaları yoksa tek seferlik olarak geçici bir RN şablonundan kopyalayın:

```bash
npx @react-native-community/cli@15.0.1 init TempRN --version 0.76.6 --skip-install
```

`TempRN/android/` içindeki `gradlew`, `gradlew.bat`, `gradle/wrapper/gradle-wrapper.jar` ve `app/debug.keystore` dosyalarını `frontend/android/` içindeki karşılık gelen yerlere kopyalayıp `TempRN` klasörünü silebilirsiniz.

## 4. Cihazı Bağlama ve Uygulamayı Çalıştırma

### Seçenek A: Fiziksel Android Telefon (USB)
1. Telefonda **Ayarlar → Telefon Hakkında → Yapım Numarası**'na 7 kez dokunup Geliştirici Seçenekleri'ni açın.
2. **Ayarlar → Geliştirici Seçenekleri → USB Hata Ayıklama**'yı aktif edin.
3. Telefonu veri destekli USB kabloyla bilgisayara bağlayıp USB tercihinden **Dosya aktarımı** (veya **PTP**) seçin ve ekrandaki izni onaylayın.

### Seçenek B: Android Emülatör
Android Studio → **Device Manager** üzerinden API 35 bir emülatör başlatın.

### Port Yönlendirme ve Başlatma

Önce cihazın göründüğünü doğrulayın ve portları tek bir terminalde bir kez yönlendirin:

```bash
adb devices
adb reverse tcp:8081 tcp:8081
adb reverse tcp:8787 tcp:8787
```

Ardından **üç ayrı terminalde** sırayla çalıştırın:

- **Terminal 1 (`backend/`):**
  ```bash
  cd backend
  npm run dev
  ```
  (`http://localhost:8787` adresinde API ve görsel proxy başlar.)

- **Terminal 2 (`frontend/`):**
  ```bash
  cd frontend
  npm start
  ```
  (Metro bundler başlar.)

- **Terminal 3 (`frontend/`):**
  ```bash
  cd frontend
  npm run android
  ```
  (Android uygulaması derlenip bağlı cihaza/emülatöre kurulur ve açılır. İlk derleme Gradle ve SDK indirimi nedeniyle 5–15 dakika sürebilir; sonraki derlemeler çok daha hızlıdır.)

## Test Hesapları ve Roller

Backend, Auth0 ile giriş yapan kullanıcının e-posta adresine göre yetki atar:

| E-posta | Rol | Erişim Yetkisi |
| :--- | :--- | :--- |
| `user1@proje.com` | `movie_only` | Popüler/aranan filmler, ID ile film getirme, puan/not verme, film önerme |
| `user2@proje.com` | `actor_only` | Popüler/aranan oyuncular |
| `user3@proje.com` | `both` | Hem film hem oyuncu ekranlarına tam erişim |

- Test hesaplarının şifresi: `Patatesadam0912_`
- Listede olmayan başka bir hesapla giriş yapıldığında varsayılan olarak `both` yetkisi verilir.

## Karşılaşabileceğiniz Sorunlar:

- **`Network connection lost.` hatası:** Bazı internet sağlayıcılarında veya VPN/DNS yapılandırmalarında yerel `wrangler dev` TMDB sunucusuna bağlanamayabilir. Cloudflare WARP (`Trafik ve DNS (UDP)` / `Trafik ve DNS (HTTPS)` / `Yalnızca DNS (HTTPS)`) kullanıp `backend` terminalini yeniden başlatın.
- **`'adb' is not recognized` hatası:** Android SDK `platform-tools` yolunu Windows `Path` ortam değişkenine ekleyip terminali yeniden başlatın.
- **`adb devices` boş dönüyor:** Telefonda **USB Hata Ayıklama**'nın açık olduğundan emin olun, USB modunu **PTP** veya **Dosya aktarımı** olarak değiştirin ve `adb kill-server && adb start-server && adb devices` çalıştırın.
- **Paket sürüm / Gradle derleme hatası:** React Native `0.76.6` ile tam uyum için `react-native-screens@4.4.0` ve `react-native-gesture-handler@2.21.2` sürümlerini sabit tutun (`npm install react-native-screens@4.4.0 react-native-gesture-handler@2.21.2 --save-exact`).
