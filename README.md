# Live Update Demo

A small app to answer one question: after a release build is installed, can we ship a fix without a new build?

- `backend/` is a Laravel API with sign up, login, dashboard and profile update. It uses SQLite, so there is no database server to set up.
- `mobile/` is a React Native app made with Expo. It has the same four features, and a sidebar with the app version and updates.

Both also have **site safety inspections**, modelled on the forms in the LLS Logistics app: list, create, edit and delete, with a signature pad and a PDF for each inspection. See section 5.

This is for testing only. The app allows plain `http://` so a phone can reach your PC. Remove `usesCleartextTraffic` from `mobile/app.json` in a real app and use `https://`.

## What you need

- Git, and access to this repository
- PHP 8.3 or newer with Composer, and Node.js 22 or newer
- PHP's `gd` extension, which puts the signature in the PDF. If `composer install` says `ext-gd` is missing, open the file shown by `php --ini`, change `;extension=gd` to `extension=gd`, save it, and run the command again
- A free account at https://expo.dev
- An Android emulator from Android Studio, or an Android phone on the same Wi-Fi as your PC

## Get the code

Clone the repository (the green **Code** button on GitHub shows its address), then open a terminal in the new folder. PowerShell works for every command here.

To get later changes, run `git pull`. Then run `composer install` and `php artisan migrate` in `backend`, and `npm install` in `mobile`.

These stay on your PC and are never committed: `backend/.env`, the SQLite database, saved signatures, `vendor` and `node_modules`. Keep Expo tokens out of the code too.

## 1. Start the backend

From the repository folder:

```
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --force
php artisan serve --host=0.0.0.0 --port=8000
```

Leave it running. The address to type in the app depends on where the app runs:

| App runs on | Server address |
|---|---|
| Android emulator on the same PC | `10.0.2.2:8000` |
| Real phone on the same Wi-Fi | your PC's address, for example `192.168.1.20:8000` |

`10.0.2.2` is the emulator's name for your PC. Inside the emulator, `localhost` means the emulator itself, so it will not work.

To check the connection, open `http://10.0.2.2:8000/up` in the emulator's Chrome. If that page does not load, the app cannot connect either, so fix this first.

For a real phone, run `ipconfig` and use the "IPv4 Address" of your Wi-Fi. If Windows Firewall asks, allow access on private networks.

## 2. Install the app's packages and sign in to Expo

In a second terminal, from the repository folder:

```
cd mobile
npm install
npx eas-cli@latest login
```

This project is already connected to the Expo project `chirag-parex/live-update-demo`. A brand new app also needs `npx eas-cli@latest init` and `npx eas-cli@latest update:configure` before its first build. Do not run `update:configure` again here: it can give `production-apk` its own channel in `eas.json`, and updates sent to `production` would then miss the app.

For a quick look before building, run `npx expo start --web`.

## 3. Make the release build

```
npx eas-cli@latest build --platform android --profile production-apk
```

Expo builds it on their servers, so you do not need Android Studio. Answer yes when it offers to create a keystore (the key that signs your app). When it finishes, open the link and install the APK:

- **Emulator:** download the APK on your PC and drag the file onto the emulator window.
- **Phone:** open the link on the phone. Android will ask you to allow installs from the browser.

`production-apk` uses the same settings and update channel as `production`. The only difference is the file type: an APK installs directly, while the Play Store wants the AAB file that `production` makes.

Open the app, tap **Create an account**, type the server address from step 1, and sign up. The dashboard opens. Tap the menu button at the top left to see the sidebar, which has the app version and a **Check for updates** button.

## 4. Ship a change without a new build

1. Make a change you can see. For example, in `mobile/src/app/(drawer)/_layout.tsx` change `'Dashboard'` to `'Home'`.
2. Publish it from the `mobile` folder:

   ```
   npx eas-cli@latest update --channel production --environment production --platform android --message "Rename the dashboard"
   ```

3. In the app, open the sidebar and tap **Check for updates**. The app restarts and the title says "Home".

`eas update` sends the code on your PC, not the code on GitHub. Commit and push the change as well, so the repository matches what users have.

To see what happens when the user does nothing, publish another change. Fully close and open the app: it still shows the old version while it downloads the new one, and then the menu button gets a red dot. Close and open it again: it shows the new version.

To undo an update, run `npx eas-cli@latest update:rollback`.

## 5. Site inspections

Version 1.1.0 adds native parts: the signature pad, the date picker and the PDF viewer. An installed 1.0.0 app cannot get them through `eas update`, so make a new build with the command in step 3 and install it over the old app. After that, changes to these screens can go out with `eas update` again.

In the app, open **Site inspections** from the dashboard or the sidebar.

| What | Where |
|---|---|
| Form fields | `mobile/src/app/inspections/form.tsx` |
| Signature picture and the modal to edit it | `mobile/src/components/signature-field.tsx`, `mobile/src/components/signature-pad.tsx` |
| Add images button and its modal | `mobile/src/components/image-field.tsx` |
| List with the View PDF button | `mobile/src/app/(drawer)/inspections.tsx` |
| PDF viewer | `mobile/src/components/pdf-viewer.tsx` |
| API | `backend/app/Http/Controllers/Api/SiteInspectionController.php` |
| PDF layout | `backend/resources/views/pdf/site-inspection.blade.php` |

**Signature.** The app sends the signature as a PNG image, and the backend saves it in `backend/storage/app/private/signatures`. It also sends the drawn lines, so **Edit** can open the old signature and change it. A backend that keeps only the image can still show it, but the user would have to sign again to change it.

**Images.** Each image is uploaded as soon as the user picks it, and saving the inspection sends the ids of the images to keep. The backend makes each one smaller and saves it in `backend/storage/app/private/inspection-images`. Images that were never saved with an inspection are deleted after a day, at that user's next upload. PHP allows only 2 MB per upload by default, so `php artisan serve` also loads `backend/php/uploads.ini`. On a real server, put those settings in its `php.ini`.

**PDF.** The backend makes the PDF each time an inspection is saved and keeps it in `backend/public/pdfs`. `GET /api/site-inspections` returns its `pdf_url`, and the app opens that link in the viewer. Anyone with the link can open the PDF without logging in, so each file name is random. For real customer data, use private storage with expiring links instead.

**Get the latest version.** After pulling new code, run `composer install` and `php artisan migrate --force` in `backend`, then publish the app change with `eas update` as in step 4. Do both together: the new backend requires fields that the old screens don't have.

The choices in the form are listed twice, in `mobile/src/lib/inspections.ts` and `backend/app/Models/SiteInspection.php`. Change both together.

## What an update can and cannot change

| Change | How it goes live |
|---|---|
| Screens, text, colors, app logic, images | `eas update` |
| Laravel code | Pull on the server, as you do today |
| A new library with native code, a permission, the app icon or name, a new Expo version | New build and store upload |

An update only reaches builds with the same `version` in `app.json`. Raise `version` whenever you make a change from the last row, so old installs never receive code they cannot run.

## Tests

`cd backend`, then `php artisan test`
