# Third-Party Notices

Krushi Seva's own code, design and text are proprietary (see `LICENSE`).
The items below are NOT owned by the project owner and are not covered by that licence.

## 1. Images and icons

| File / URL | Where it is used | Status |
|---|---|---|
| `frontend/src/assets/google-logo.jpg`, `apple-logo.jpg`, `microsoft-logo.jpg` | Social login buttons | Trademarks of Google, Apple and Microsoft. Used only to show sign-in options. |
| `frontend/src/assets/Camera.jpg`, `UploadPhoto.jpg`, `Helpline.jpg` | Sick Crop page, Support page | Downloaded from the internet. Source and licence not recorded. **Replace with own or licensed images.** |
| `frontend/src/assets/sell-harvest.jpg`, `sick-crops.jpg`, `what-to-grow.jpg` | Farmer dashboard cards | Downloaded from the internet. Source and licence not recorded. **Replace with own or licensed images.** |
| `frontend/src/assets/krushi-seva-logo.png`, `frontend/public/krushiseva1.png` (favicon) | Branding | Downloaded from the internet. **Replace with a logo you create yourself.** |
| `images.unsplash.com/photo-1601597111158…`, `…1598514982846…`, `…1586201375761…` | Farmer dashboard advice slideshow (linked, not stored) | Unsplash photos under the Unsplash licence. Credit the photographers or replace. |
| `cdn-icons-png.flaticon.com/512/1828/1828490.png` | Logout confirmation pages (linked, not stored) | Flaticon icon. The free licence requires attribution to the author. Credit or replace. |

Record the source and licence of every replacement image here.

## 2. Software libraries

All libraries installed from npm (production dependencies) use permissive licences:
MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD or BlueOak-1.0.0.
Their licence texts are in each package's folder inside `node_modules` and must be kept when redistributing.

Main libraries: React, React Router, Vite, Axios, Lucide React, Firebase (Web + Admin SDK),
Express, Mongoose, helmet, cors, express-rate-limit, jsonwebtoken, bcryptjs, multer, zod, dotenv, Cloudinary SDK, Vercel Analytics.

Check again after changing dependencies: `npx license-checker --production --summary` (run in `backend` and in `frontend`).

## 3. Online services

Google Translate widget, Firebase Authentication, Cloudinary, Resend, OpenRouter (and the AI models it provides),
MongoDB Atlas, Vercel and Render are used under their own terms of service.
