# LifePilot Privacy Notice

> **DRAFT to be reviewed by a lawyer before publication.** Parts in [square brackets] must be completed. Last updated: [date].

## 1. Who we are (data controller)
[Company name], [address], [country] ("**we**"). Privacy contact: [privacy email]. Data protection officer (if appointed): [name/contact]. EU representative (Art. 27 GDPR) / Swiss representative (Art. 14 nFADP), if required: [details].

This notice explains how we process personal data when you use the LifePilot app ("**the app**"), in line with Regulation (EU) 2016/679 (GDPR) and the Swiss Federal Act on Data Protection (nFADP).

## 2. The basic principle: your data stays on your phone
LifePilot works first of all **on your device**. Agenda, tasks, notes, finances, bank statement, health, food, travel and the other information you enter are stored on your phone. We do not upload them to our servers by default. If you turn on synchronization or connect to a server on your phone, the app explains it and you can turn it off.

### Your data stays yours
The data you enter in the app is **yours**: it does not become ours and we do not sell it. We process it only to give you the service you ask for, and at any time you can see it, correct it, take it with you or delete it (including the whole account).
**Critical data.** Health and wellbeing, finances and bank documents, identity and ID documents, precise location and private messages are always critical; you can mark other data as critical too. For critical data: we use it **only** for the single request you make; we do **not** use it to train artificial-intelligence models, for statistics, to profile you or for advertising; we do **not** share it with third parties other than the supplier who, on our behalf, is needed to carry out that request; it leaves the phone **only** with your explicit consent, specific to each category, which you can withdraw at any time and which is never required to use the other features.
**All other data** is used to make the app work; usage statistics, if you turn them on, are anonymous.
If any data leaves the phone we tell you **before**, saying where it goes and who processes it.

## 3. Which data we process
| Category | Examples | Where it lives |
|---|---|---|
| **Account data** | first and last name, email, date of birth, country, city, street and postcode (optional), language, version and date of the documents you accepted (Terms, Privacy Notice, age confirmation) | server in the European Union (Supabase, Frankfurt) and, in part, your phone |
| Profile data | photo, bio, business card | phone (and, if you use LifeNetwork, visible to others according to your settings) |
| Agenda and productivity | tasks, events, notes, goals, files, shifts | phone |
| **Finances** (sensitive) | bank statement, transactions, budget, bills, taxes, investments, LifePoints | phone |
| **Health and wellbeing** (special category, Art. 9 GDPR) | sleep, steps, mood, workouts, weight, meals, fridge, Apple Health data if you connect it | phone |
| Travel and location | cities, hotels, itineraries; location only if you turn it on | phone; server only if you turn on “We crossed paths” or show where you are (a single point, never the route, deleted within about 20 minutes; with the screen off only if you choose it) |
| LifeNetwork and messages | posts, comments, messages, bookings, seminars, applications | phone and, when needed to deliver them, server |
| Technical data | app version, device type, errors (anonymous, only if error reporting is configured) | error-reporting server |
| AI requests | your questions to Theia and, **only with your consent**, the parts of your data needed to answer | sent to the AI service for the single request |

**Messages between friends**: if you add a friend with their code and you message each other, text messages go through our server (Supabase, Switzerland/EU) and can be read only by the two of you and the server; **they are not end-to-end encrypted yet**. They are deleted with the account. Your friend code only lets people who know it send you a request: there is no search by name.

We do not collect data for advertising, we do not sell it and we do not do commercial profiling.

## 4. Why we process it and on which legal basis
- **Creating and managing your account**: identifying you by email and a confirmation code, keeping one account per person, restoring your data on another phone, checking the minimum age of 16 (performance of the service, Art. 6.1.b GDPR; legal obligation for age).
- **Keeping proof of your consents**: which document you accepted, in which version and when (duty to demonstrate consent, Art. 7.1 GDPR; legitimate interest).
- **Making the app work on your phone** (performance of the service you requested, Art. 6.1.b GDPR).
- **Sending your data to Theia with the external AI**: your **explicit consent**, specific for each category (Art. 6.1.a and, for health and other special-category data, Art. 9.2.a GDPR; consent under the nFADP). You give or refuse it for each category in the **Privacy Center** and can withdraw it at any time.
- **Notifications, reminders and briefings** you turn on (performance of the service / consent).
- **Security, abuse prevention and moderation** in LifeNetwork (legitimate interest, Art. 6.1.f GDPR; legal obligations).
- **Legal obligations** (e.g. authority requests, tax obligations for any payments).

## 5. Artificial intelligence (Theia)
Theia reads everything in the app on your phone to help you. When it answers with an external AI service (**open** AI models run on **Cloudflare (Workers AI)** infrastructure, through **our server**), your question and the parts of your data that are needed must leave the phone. Before doing so we ask for your consent, **per category**, with three choices: *ask every time*, *always allow*, *never*. If you do not consent, Theia answers without looking at that data. Photos and files (bills, receipts, PDF statements) leave only with your consent for that sending. When Theia does not know something it can search the web (DuckDuckGo, or Wikipedia as a fallback) through our server: only a generic search phrase derived from your question is sent, without your personal data; you can turn it off in Theia's Intelligence settings. **Body photos** (Body check) stay on your phone, leave it only with your consent given every single time (never "always"), are used only for that analysis and are neither stored nor used to train models.
- The "What was sent" log only keeps type, date and size, never the content.
- **AI can make mistakes.** Always check figures and information. Guidance on health and finances is general and does not replace a doctor, dietitian or advisor.
- We do not use your data to train models. [To be confirmed with the AI provider contract.]

- **Signals on the phone.** The game may notice, only on the phone and without sending anything, changes in your data (for example less sleep, less activity, very harsh phrases written to Theia) to gently suggest an activity. They are hints, not diagnoses; we do not analyse anyone's face, voice or posture. You can turn it off at any time from Theia's page.


### Recorded and transcribed work meetings
Meetings in a work workspace are **recorded and transcribed by Theia automatically** for everyone who joins: nothing needs to be switched on and each person's separate consent is not required, because joining the meeting means accepting this rule, which is shown before joining. Each phone transcribes the voice of its user and the lines are merged into one shared transcript; **no audio is stored**, only text. Transcript, notes and minutes are visible to invited people and workspace administrators. The call runs on the free Jitsi Meet service (meet.jit.si), which handles its audio and video under its own privacy notice. The employer using the workspace must inform the people involved and comply with employment and data-protection rules (Italy: GDPR and Workers' Statute; Switzerland: FADP).

## 6. Who we share data with (recipients)
- **AI service**: Cloudflare (Workers AI, open models), through our server, only with your consent and for the single request.
- **Our server and hosting provider** ([name, e.g. Cloudflare]) to forward AI requests and, if you turn on synchronization or LifeNetwork, to deliver data.
- **Services the app queries to give you information** (they receive technical data such as the IP address and, when needed, a city or coordinates): Open-Meteo (weather and city search), OpenStreetMap/Nominatim, Overpass and OSRM (places and routes), Stooq (quotes), news feeds of news publishers, GitHub (exercise photos).
- **Other users**, only what you choose to publish or send in LifeNetwork and chats.
- **Authorities**, if the law requires it.
We do not sell data to anyone.

## 7. Transfers outside the EU/EEA and Switzerland
Some recipients (e.g. Cloudflare, hosting providers) may process data outside the EU/EEA and Switzerland, including in the United States. We do so only with adequate safeguards: an adequacy decision (including the EU-US and Swiss-US Data Privacy Framework for certified entities) or standard contractual clauses, with supplementary measures where necessary. [List the actual recipients and safeguards.]

## 8. How long we keep data
- **On the phone**: until you delete it (per category from the Privacy Center, or with "Delete all my data") or uninstall the app.
- **AI requests**: we do not keep them on our server beyond the technical time needed to answer [to be confirmed]. The AI provider processes them under its contract with us.
- **Send log and consent choices**: stay on your phone until you delete them.
- **Account data** (name, email, date of birth, address, consent log): for as long as you keep the account. "Delete all my data" removes the account and all linked data from the server and the phone; only an anonymous counter of deleted accounts remains, with no personal data.
- **Email confirmation codes**: valid for a few minutes and not kept after use.
- **Data on the server** (if you turn on synchronization/LifeNetwork): as long as you keep the account and then for [●] days, unless the law requires otherwise.

## 9. Your rights
You have the right to: **access**, **rectification**, **erasure**, **restriction**, **objection**, **portability** and to **withdraw consent** at any time, without affecting processing already carried out. How to exercise them:
- In the app, **Privacy Center**: export or delete data per category, change or withdraw consents.
- By writing to [privacy email]: we reply within one month.
You have the right to **lodge a complaint** with a supervisory authority: in Switzerland the Federal Data Protection and Information Commissioner (FDPIC/EDÖB), in Italy the Garante per la protezione dei dati personali, in other EU countries the authority of your country of residence.
We do not take decisions based solely on automated processing that produce legal effects on you.

## 10. Security
We use appropriate technical and organizational measures: on-phone storage with optional encryption and app lock, encrypted backup, encrypted communications (HTTPS), minimization of the data sent. No system is 100% secure: we recommend protecting your phone with a passcode or biometrics. In case of a data breach that presents a risk to you, we notify the authority and you within the legal deadlines.

## 11. Minors
The app is intended for people aged **at least 16**. We do not knowingly collect data from younger people; if we become aware of it, we delete it.

## 12. Cookies and similar technologies
The mobile app does not use advertising cookies. If we offer a website or a web version, its cookie policy is separate.

## 13. Changes
If we change this notice significantly, we tell you in the app before the changes apply and, where needed, ask for your consent again.

## 14. Contact
[Company name], [address] · [privacy email].
