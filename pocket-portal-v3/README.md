# PocketPortal
A small pixel world you share with friends, plus a portal page and iPhone widget.

## What is in it
- Moon lamp quest (north), with two co-op puzzles.
- Odlings: eleven original creatures to befriend, raise, send as gifts and duel with live. Three keepers and the Lantern Warden in the south.
- Chat: replies (swipe right), reactions, copy, edit, delete, typing, seen, search.
- Touch: tap to walk, press and drag to steer, tap a thing to use it.
- Friends: see who is online, hop to them, call them over, share an invite link.

All creatures, places, art and text are original to this project.

## Go live
1. Firebase console: create a project, add a **Realtime Database**.
2. Database > Rules: paste `database.rules.json`, publish.
3. Copy the database URL into `config.js`.
4. GitHub: Settings > Pages > Deploy from branch `main`, folder `/`.
5. Share the Pages link. Same world code = same world.

## iPhone widget
Install Scriptable, paste `widget.js`, fill in the top lines, add the widget.
iOS decides how often widgets refresh. Typing happens in the portal page the widget opens.

## Privacy
Progress (your odlings and pockets) is saved on your own phone.
Anyone who has the link and guesses the world code can read and write that world, chat included.
Use a long code instead of 000 and don't send anything private.
