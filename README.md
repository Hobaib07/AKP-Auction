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
1. Register every player (photo and age), including each team's manager and captain.
2. In Admin enter the **number of teams**, then each team's name, manager and captain (chosen from the players), the budget and squad size. **Start auction** locks everything.
3. The Auction tab shows landscape slides (viewers follow live; admin uses Back / Next): manager list, captain list, each team's manager x captain, then all teams together.
4. Managers and captains are not bid on. They join their team automatically and count toward the squad size.
5. Press **SPIN** and all players under 40 come in a random order (round 1).
6. Unsold players return in round 2 (random order, Round 2 screen) and must all be sold.
7. Last come the senior (40+) players: a special slide introduces them, then their bidding starts. They must be sold. Every team keeps a reserve (default 5 LAC) that rounds 1 and 2 cannot spend, so it is available for the senior round.
8. A "Bidding successfully ended" screen appears with buttons for Results (squads, prices, history) and **Fixtures** (league schedule, then a final; match length, break and start time can be changed on the page).
- **Undo last bid** takes back a mis-tapped bid. UNSOLD works only when there is no bid, and only in round 1.
- First bid is the base price, each later bid adds 50,000. SOLD needs a bid. Actions cannot be undone.
- To reset use Admin > Reset auction (type RESET).
