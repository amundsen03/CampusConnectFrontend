# 🦉 CampusConnect AI v3.1 — Chrome Extension

**Din personlige AI-assistent for INN University studenter!**

## Funksjoner

- RAG-basert chatbot med 22 knowledge-filer om INN
- Multi-turn samtaler (husker kontekst innen samme sesjon)
- Norsk + engelsk støtte
- Floating widget på alle nettsider + popup-vindu
- Premium dark glass UI med Apple-inspirert design
- Typing-indikator, kopier-knapp, hurtigvalg-chips
- Automatisk fallback ved server-nedetid

## Installasjon

### 1. Last ned filene
Klon eller last ned hele repoet.

### 2. Mappestruktur
```
CampusConnect/
├── manifest.json
├── background.js
├── content.js
├── content.css
├── popup.html
├── popup.js
├── styles.css
├── README.MD
└── assets/
    ├── icon16.png
    ├── icon48.png
    ├── icon128.png
    └── Owl-logo.png
```

### 3. Installer i Chrome
1. Gå til `chrome://extensions/`
2. Aktiver **Utviklermodus** (øverst til høyre)
3. Klikk **Last inn upakket**
4. Velg mappen med filene

### 4. Bruk
- Klikk ugle-ikonet nederst til høyre på en nettside → floating widget
- Klikk extension-ikonet i Chrome-toolbar → popup-vindu
- Spør om hva som helst om INN University!

## Backend
Server: `https://campusconnectbackend-8h3x.onrender.com`
Model: llama-3.3-70b-versatile via Groq
RAG: TF-IDF med 149 chunks fra 22 knowledge-filer

## Knowledge-base (22 filer)
Canvas, eksamen/WISEflow, semesterregistrering, IT/WiFi, studentkort, kantine, bibliotek, studier, studenttjenester, timeplan, brannsikkerhet, parkering, praktisk info, Lånekassen, trening/helse, utveksling, studieteknikk, studieadministrasjon, praksis, studentboliger, lover/rettigheter, viktige lenker.

## Teknologi
- **Frontend:** Chrome Extension (Manifest V3), vanilla JS
- **Backend:** FastAPI + scikit-learn TF-IDF + Groq LLM
- **Hosting:** Render (backend)