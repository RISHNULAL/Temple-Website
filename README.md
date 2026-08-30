# 🛕 Narayathiri Sree Bhagavathi Temple

<p align="center">
  <img src="public/asset/nbk_logo_notext.png" alt="Narayathiri Sree Bhagavathi Temple Logo" width="150"/>
</p>

<p align="center">
  <strong>A digital presence for Narayathiri Sree Bhagavathi Temple, Kodikuthiparamba</strong>
</p>

<p align="center">
  A modern, responsive and bilingual temple website built with React, TypeScript and Tailwind CSS.
</p>

<p align="center">
  <a href="https://github.com/RISHNULAL/Temple-Website">
    <img src="https://img.shields.io/badge/Repository-GitHub-black?style=for-the-badge&logo=github" alt="GitHub Repository"/>
  </a>
  <img src="https://img.shields.io/badge/React-TypeScript-3178C6?style=for-the-badge&logo=react&logoColor=white" alt="React TypeScript"/>
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase"/>
</p>

---

## 🌺 About the Project

**Narayathiri Sree Bhagavathi Temple** is a temple website created to provide devotees with a simple, elegant and accessible digital platform for temple information and services.

The website brings together important temple information such as:

- 🛕 Temple history and information
- 🙏 Pooja and Vazhipadu details
- 📅 Temple programmes and calendar
- 🪔 Temple opening information
- 🎉 Annual Ulsavam details
- 👶 Choroonu ceremony information
- 📋 Online Vazhipadu and pooja booking
- 📞 Temple helpline and representatives
- 📍 Temple location and directions
- 🖼️ Temple gallery
- 🔐 Secure administrative dashboard

The website is designed with a **traditional temple-inspired visual identity** while providing a modern and responsive user experience.

---

## ✨ Features

### 🏠 Temple Home

A welcoming home page featuring:

- Temple branding
- Temple highlights
- Devotional content
- Temple programmes
- Opening information
- Helpline
- Location information

### 📖 Temple History

Provides information about the history and traditions of Narayathiri Sree Bhagavathi Temple.

The content supports both:

**English 🇬🇧**  
**Malayalam 🇮🇳**

The Home page uses Malayalam as its default language, while the About page uses English as its default language, with visitors able to switch between languages.

### 🙏 Pooja & Vazhipadu

Displays temple poojas and Vazhipadu offerings in a structured and easy-to-read format.

Includes:

- Vazhipadu names
- Malayalam names
- English names
- Offering amounts
- Monthly pooja information
- Temple programme information

### 📅 Temple Calendar

Provides temple programme and event information in an organized calendar interface.

### 🪔 Temple Opening

Displays important temple opening information including:

- Friday morning activities
- Evening temple access
- Prayer and lamp-lighting information

### 🎉 Annual Ulsavam

Provides information about the annual temple Ulsavam, including:

- Festival schedule
- Rituals
- Important timings
- Associated ceremonies

### 👶 Choroonu

Provides information about the traditional first-feeding ceremony and booking enquiries.

### 📋 Online Booking

Devotees can submit pooja/Vazhipadu booking requests through the website.

Booking information is securely stored using Supabase.

### 📞 Temple Helpline

Displays temple representatives and their contact information with relevant communication links.

### 📍 How To Reach

Provides temple location information and travel guidance including:

- Google Maps
- Bus
- Train
- Air
- Taxi

### 🖼️ Gallery

Displays temple photographs and media in a responsive gallery interface.

### 🔐 Admin Dashboard

A protected administration dashboard for authorized temple administrators.

The dashboard provides facilities for managing:

- Pooja bookings
- Booking information
- Income
- Expenses
- Bills and receipts
- Temple-related administrative data

Administrator authentication is handled through **Supabase Authentication**.

---

# 🛡️ Security

Security was considered during the production preparation of the project.

### Environment Variables

Sensitive local configuration is stored using environment variables.

Example:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_GOOGLE_MAPS_URL=