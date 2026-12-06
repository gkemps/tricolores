# Tricolores

Klikbare, responsive designmockup voor een familiepoule rond de wedstrijden van Willem II, Ajax en PSV.

## Starten

```bash
npm install
npm run dev
```

Open daarna de lokale URL die Vite toont. Voor een productiecheck:

```bash
npm run build
npm run lint
```

## In de mockup

- Dashboard als cockpit: deadline, jouw positie, inzendstatus, terugblik op de vorige ronde, kopgroep, prijs van de week en spelers die nog moeten insturen (met "porren")
- Voorspellingen per wedstrijd, stap voor stap, met overzicht en bevestiging
- Ranglijst met vorm, voltreffers en achterstand, te sorteren op totaal of laatste ronde
- Statistieken in drie subpagina's: Prijzenkast, Mijn seizoen en Analyse
- Beheer voor deadlines, deelnemers en extra e-mailreminders
- Profiel met clubvoorkeur en reminderinstellingen
- Responsive navigatie voor laptop en mobiel

Alle namen, scores, wedstrijden en standen zijn mockdata. Interacties zijn lokaal en worden niet opgeslagen. Clublogo's worden tijdens het laden opgehaald via de publieke asset-CDN van FotMob.

## Productbesluiten

- Inloggen wordt later e-mail-OTP met optioneel Google-login.
- De standaarddeadline is 15 minuten voor de eerste wedstrijd en kan door een beheerder worden aangepast.
- Voorspellingen blijven geheim tot de deadline; alleen de inzendstatus is zichtbaar.
- E-mailreminders gaan standaard 24 en 2 uur voor de deadline uit en zijn per speler instelbaar.
- Uitgestelde wedstrijden blijven onderdeel van hun oorspronkelijke speelronde.