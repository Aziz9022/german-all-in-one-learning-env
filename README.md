# German All-in-One — Personal Learning Environment

A distraction-free, local-first German learning web application built around *German All-in-One For Dummies* (~880 pages, Books I–V and Appendices A–E).

> **Private Repository Notice:** Keep this repository **private**. It contains your local source book files (`5fzmlxy5.html`, `5fzmlxy5_files/`) and pre-extracted `local-book-data/` for seamless personal use across your own computers and mobile devices.

---

## Setup on Another Computer

**Prerequisites:** Node.js `>= 20` (`node -v`) and npm. *(Optional: Python 3.11+ only if you re-run extraction/audit scripts.)*

```bash
git clone https://github.com/Aziz9022/german-all-in-one-learning-env.git
cd german-all-in-one-learning-env
npm install
npm run dev
```

Because `local-book-data/` and `5fzmlxy5_files/` are already included in this private repository, all 42 chapters, 2,209 images, lexicon entries, verb tables, and OCR-indexed tables work immediately after `npm install` + `npm run dev`.

---

## Learning on Mobile (Same Wi-Fi Network)

`npm run dev` binds to LAN (`vite --host`) and prints a `Network:` URL such as:

```text
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

1. Open the **`Network:` URL** in Chrome or Safari on your mobile phone (connected to the same Wi-Fi network as your computer).
2. *(Optional)* Use your mobile browser's **Add to Home Screen** menu for an app-like full-screen reading view.
3. On `< 768px` screens, **Contextual Breakdown**, **Vocabulary & Revision**, and **Notes & Bookmarks** open cleanly as full-screen sheets.
4. *(Windows Firewall note)* If Windows asks to allow Node.js on Private networks the first time you run `npm run dev`, allow access so your phone can reach port `5173`.

---

## Moving Study Progress Between Computer & Mobile

Your bookmarks, notes, read sections, saved vocabulary, SRS review intervals, and exercise history are stored locally in the browser (`IndexedDB` + `localStorage`).

To sync progress between computers or to your phone:

1. Click the **Database icon (`Local Storage & Backup`)** in the top bar -> **Export Backup (.json)**.
2. Send/open that `.json` file on the other device -> open **Local Storage & Backup** -> **Choose Backup JSON File** -> **Merge** (or **Replace**) -> **Apply Restore**.

---

## Useful Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local + LAN-accessible dev server (`:5173`) |
| `npm run build` | TypeScript check (`tsc -b`) + Vite production build |
| `npm run preview` | Preview built production bundle over LAN (`:4173`) |
| `npm run audit` | Verify all 42 chapters, 492 links, and 2,209 images |
