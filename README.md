# AAROHAN_2K26 🚀
### National Level Technical & Cultural Fest
**Mother Theresa Institute of Engineering and Technology (MTIET), Palamaner**  
**Dates:** 14th & 15th December, 2026 (Tentative)

---

## 🌟 Overview
**AAROHAN_2K26** is the official registration portal for the national symposium organized by Mother Theresa Institute of Engineering and Technology. The platform delivers an engaging cyber/neon festival UI, interactive event breakdowns, live countdown, dynamic fee calculator, integrated UPI payment flow, printable digital E-Ticket generation, and a **hidden, connected Admin Console (`/admin`)** to track participants, verify payments, and export registration records to Excel/CSV.

---

## 🎯 Events & Pricing Structure

### 💻 Technical Events
| Event Name | Type / Team Size | Fee | Description & Key Instructions |
|---|---|---|---|
| **Web Designing** | Solo or Duo (1-2) | ₹50 (Solo) / ₹100 (Team) | 120-min live frontend sprint based on surprise prompt. HTML5, Tailwind, React allowed. |
| **Tech Quiz** | Team of 2 | ₹100 / team | Multi-round technical faceoff: Prelims, Audio-Visual bug identification, Rapid buzzer round. |
| **Paper Presentation** | Solo or Duo (1-2) | ₹50 (Solo) / ₹100 (Team) | IEEE format research presentation in AI, IoT, VLSI, Robotics, Green Energy. 7 min + 3 min Q&A. |
| **Logo Designing** | Solo (1) | ₹50 / head | Vector graphics combat using Illustrator, Figma, Canva, or Photoshop based on live brand brief. |
| **Ideathon** | Team of 2-4 | ₹100 / team | Pitch disruptive tech startup solutions to angel investor & academic jury. Working prototype bonus. |
| **AI Visual Generation** | Solo (1) | ₹50 / head | Prompt engineering battle on Midjourney / DALL-E / Stable Diffusion with parameter defense. |

### 🎭 Non-Technical & Esports Events
| Event Name | Type / Team Size | Fee | Description & Key Instructions |
|---|---|---|---|
| **Photography** | Solo (1) | ₹50 / head | Capture candid fest moments, silhouettes & architecture inside MTIET campus. RAW + JPEG submission. |
| **Treasure Hunt** | Team of 3-4 | ₹100 / team | Campus-wide riddle cracking and checkpoint race across 6 challenge zones. |
| **Act and Guess (Dumb Charades)** | Team of 2-3 | ₹100 / team | Silent acting & gesture guessing for movies, technical concepts, and viral memes. 60s per word. |
| **Logo Identification** | Solo or Duo (1-2) | ₹50 (Solo) / ₹100 (Team) | Crack cropped, silhouette, and micro-fragmented global corporate emblems and taglines. |
| **Cinema Quiz** | Team of 2 | ₹100 / team | Tollywood, Bollywood & Hollywood cinema trivia, 3-sec reverse audio BGM rounds, director cameos. |
| **Free Fire** | Squad of 4 | ₹100 / squad | Battle royale mobile esports showdown across Bermuda, Purgatory & Kalahari in custom rooms. |
| **BGMI** | Squad of 4 | ₹100 / squad | Battlegrounds Mobile India squad clash in Erangel, Miramar, and Sanhok for the championship. |

---

## 🔒 Dedicated Admin Portal (`/admin`)
As requested, the Admin portal is **completely hidden from the participant interface**:
- **No visible link** exists in the Navbar, Hero, or Footer of the website.
- Accessible directly at: `http://localhost:3000/admin` (or `https://your-vercel-domain.vercel.app/admin`).
- **Default Admin Login Credentials:**
  - **Username:** `admin`
  - **Password:** `aarohan2026` *(or PIN `2026`)*

### Admin Features:
1. **Real-time Metric Counters:**
   - Total Registered Entries
   - Total Participant Headcount (counts captain + every team member)
   - Total Verified Revenue Collected (₹)
   - Verified vs. Pending Review status count
   - Technical vs. Non-Technical distribution
2. **Event-Wise Breakdown:**
   - Instant count of registered students and revenue for each of the 13 events.
3. **Registration Management Table:**
   - Real-time search across Name, College, Roll No, Phone, and UTR number.
   - Filter by Category, Event, or Payment Status.
   - Quick Status Switcher (`Pending` ➔ `Verified` ➔ `Rejected`).
   - Detailed Participant Modal (full profile, team member phones and roll nos).
   - Permanent Delete action with confirmation.
4. **Export to CSV / Excel:**
   - One-click export button (`/api/admin/export`) that streams a complete CSV formatted report ready for college authorities.
5. **On-Spot / Walk-in Registration Desk:**
   - Allows fest volunteers at MTIET registration desks to quickly enter walk-in cash participants without leaving the admin panel.

---

## 🚀 How to Run Locally

```bash
# Navigate to project
cd C:\Users\HP\.gemini\antigravity\scratch\AAROHAN_2K26

# Start development server
npm run dev
```

Visit:
- Participant Fest Site: [http://localhost:3000](http://localhost:3000)
- Hidden Admin Console: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## ☁️ Deploying to Vercel (1-Click Deployment)

The website is engineered for zero-config Vercel deployment:

### Option A: Using GitHub & Vercel Dashboard (Recommended)
1. Push this folder to a GitHub repository (e.g. `github.com/your-username/AAROHAN_2K26`).
2. Log into [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Import your `AAROHAN_2K26` repository.
4. Next.js will be auto-detected (`npm run build`). Click **"Deploy"**.
5. Your live site will be ready at `https://aarohan-2k26.vercel.app`!

### Option B: Using Vercel CLI
```bash
# In the project directory
npx vercel
```

---

## 🏢 Host Institution Details
- **College:** Mother Theresa Institute of Engineering and Technology (MTIET)
- **Affiliation:** AICTE Approved, Affiliated to JNTUA, Anantapuramu
- **Campus Address:** Melumoi Post, Palamaner, Chittoor Dist., Andhra Pradesh - 517408
- **Official Helpline:** +91 98765 43210
- **College Web:** [mtiet.edu.in](https://mtiet.edu.in)
