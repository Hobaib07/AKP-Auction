# Accord Kazemi Palace: Football Player Auction

React, Vite, Tailwind CSS and Firebase (Auth, Firestore). Runs on the free Spark plan; no card needed.

## Structure
    src/logic.js      auction rules (rounds, bids, budgets)
    src/store.js      Firestore transactions and photo resizing
    src/firebase.js   Firebase setup
    src/*.jsx         App, Home, Admin, Auction, Results, PlayerCard
    public/logo.png   crest cropped from your banner
    tests/            rule tests
    firestore.rules   database security rules

## 1. Install (Node.js 20.19+ or 22.12+)
    npm install

## 2. Configure Firebase
1. Create a project at https://console.firebase.google.com and add a **Web app**.
2. Enable **Authentication > Email/Password** and add your admin user. Copy its UID.
3. Create a **Firestore** database. Add collection `admins`, document ID = that UID, with any field.
4. Storage is not used. Photos are resized and saved in Firestore.
5. Copy `.env.example` to `.env` and paste the web app config values.
6. Publish the security rules:

       npm install -g firebase-tools
       firebase login
       firebase use --add
       firebase deploy --only firestore:rules

## 3. Run
    npm run dev
Open the URL shown, go to **Admin** and sign in.

## 4. Test and build
    npm test
    npm run build
    npm run preview

## 5. Deploy
    npm run build
    firebase deploy
Alternatively use Vercel or Netlify (build `npm run build`, output `dist`, add the `VITE_` variables), and add the site domain under Authentication > Settings > Authorized domains.

## Running the auction
- Register all players, set team names, budget and squad size, then **Start auction**. These lock at start.
- Players come up in jersey-number order. The first bid is the base price; each later bid adds 50,000.
- SOLD needs a bid. UNSOLD works only with no bids. Both ask for confirmation and cannot be undone.
- Unsold players return once in round 2. The auction then ends.
- Operate from the admin screen; others can watch the Auction and Results tabs live.
- To reset, open Admin and use **Reset auction, keep players** (everyone returns to unsold, budgets cleared) or **Delete everything** (players removed too). Type RESET to confirm.
