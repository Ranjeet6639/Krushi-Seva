/*
 * Krushi Seva - Digital AgriTech Platform
 * Copyright (c) 2026 Ranjeet Dharmendra Shinde. All rights reserved.
 * Proprietary software. Unauthorized copying, use or distribution is prohibited.
 * See the LICENSE file in the project root.
 */

import "../App.css";

function Privacy() {
  return (
    <div className="page">

      <h1>Privacy Policy</h1>

      <p>
        Krushi Seva respects your privacy and protects your personal information.
      </p>

      <h2>Information We Collect</h2>
      <ul>
        <li>Name, email address and phone number</li>
        <li>Gender and date of birth (if you add them)</li>
        <li>Address, village, taluka, district, state and pincode</li>
        <li>Ration card details (farmers, if you add them)</li>
        <li>Crop listings, offers and the photos you upload</li>
      </ul>

      <h2>How We Use Your Information</h2>
      <p>
        The collected information helps farmers connect with traders,
        list crops, make and receive offers, and use our crop advice tools.
      </p>

      <h2>Who Can See Your Information</h2>
      <ul>
        <li>
          Traders see a farmer's phone number and address only after the farmer
          accepts that trader's offer.
        </li>
        <li>
          Krushi Seva administrators can view account details, crop listings and
          offers for support, safety and fair-use checks. Administrator access
          is restricted and recorded in server logs.
        </li>
      </ul>

      <h2>Service Providers</h2>
      <p>
        To run the platform we use trusted services: Firebase (social login),
        Cloudinary (photo storage), Resend (emails), OpenRouter (AI analysis of
        crop photos and recommendations) and Google Translate (language
        switcher). They process data only to provide their service.
      </p>

      <h2>Data Protection</h2>
      <p>
        Your information is never sold. It is not shared with anyone else
        without your permission, except as described above or where the law
        requires.
      </p>

    </div>
  );
}

export default Privacy;