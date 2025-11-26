# Temă - Trello

Radulescu Stefan - AAC (anul II)
Email: stefan.radulescu01@stud.acs.upb.ro

Acesta este o aplicație de tip Trello, care permite utilizatorilor să își organizeze proiectele folosind Board-uri, Liste și Carduri.

**Live Demo:** [https://trello-git-main-stefs-projects-bcaa800e.vercel.app?_vercel_share=4n2vuWAJKejVsMfA6EJFz868tLLreQwE]

## Tehnologii folosite

Am ales un stack modern și scalabil pentru a asigura performanță și o dezvoltare rapidă:

* **Frontend & Backend:** [Next.js](https://nextjs.org/) (App Router) - Am ales Next.js pentru că îmi permite să am atât partea vizuală (React), cât și logica de server (API-urile) în același loc.
* **Bază de Date:** [MongoDB](https://www.mongodb.com/) + [Mongoose](https://mongoosejs.com/) - Fiind o bază de date NoSQL, este perfectă pentru structura ierarhică a datelor (Un Board are Liste, o Listă are Carduri).
* **Design:** [Tailwind CSS](https://tailwindcss.com/) + [DaisyUI](https://daisyui.com/) - DaisyUI m-a ajutat să folosesc componente gata făcute (Butoane, Modale, Input-uri) care arată bine, fără să scriu sute de linii de CSS manual.
* **Metrici:** [PostHog](https://posthog.com/) - Pentru colectarea datelor despre utilizatori.

## Cum este construită aplicația

Aplicația folosește arhitectura **Next.js App Router**.

### 1. Structura Datelor
Am definit 3 modele în baza de date care sunt legate între ele:
* **Board:** Memorează numele proiectului.
* **List:** Este legată de un Board (prin `boardId`).
* **Card:** Este legat de o Listă (prin `listId`) și conține titlul și descrierea task-ului.

### 2. API-ul
Am creat rute API proprii în folderul `app/api/` care funcționează ca un server REST:
* Pot crea, citi, modifica și șterge Board-uri, Liste și Carduri
* Comunicarea dintre pagină și bază de date se face prin aceste API-uri.

### 3. Frontend
* **Pagina Principală:** Afișează toate board-urile și permite crearea unora noi.
* **Pagina de Board:** O pagină dinamică (`/boards/[id]`) care încarcă listele și cardurile specifice acelui proiect.
* Folosesc stări (`useState`) pentru a face aplicația interactivă (de exemplu, deschiderea ferestrei de editare) fără a reîncărca pagina.

---

## Colectarea Metricilor - PostHog

Am integrat **PostHog** pentru a înțelege cum folosesc utilizatorii aplicația. Am ales PostHog pentru că este un instrument puternic bazat pe evenimente (nu doar vizualizări de pagină), se integrează foarte ușor cu Next.js și oferă un plan gratuit excelent pentru dezvoltatori.

### Ce metrici colectez și de ce?

Am configurat aplicația să trimită automat următoarele evenimente:

#### 1. `board_created` (Creare Proiect)
* **Ce măsoară:** De fiecare dată când un utilizator creează un board nou.
* **Importanță:** Aceasta măsoară **Rata de Activare**. Dacă utilizatorii intră pe site dar nu creează niciun board, înseamnă că nu văd valoarea aplicației sau butonul este greu de găsit.

#### 2. `card_created` (Creare Task)
* **Ce măsoară:** Când un utilizator adaugă un card într-o listă.
* **Importanță:** Aceasta este metrica principală ("North Star Metric"). Un utilizator activ este definit de faptul că își notează task-uri.
* **Decizie de Business:** Dacă vedem că avem multe board-uri create, dar puține carduri, înseamnă că există o **problemă de UX** (utilizatorii se blochează după ce fac proiectul). În acest caz, aș decide să simplific procesul de adăugare a cardurilor.

#### 3. `list_created` (Creare Listă)
* **Ce măsoară:** Complexitatea proiectelor utilizatorilor.
* **Importanță:** Ne ajută să înțelegem dacă utilizatorii folosesc aplicația pentru proiecte simple (1-2 liste) sau complexe.

