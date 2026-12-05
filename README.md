# PocketPortal
A small pixel world you share with friends, plus a portal page and iPhone widget.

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
Anyone who has the link and guesses the world code can read and write that world, chat included.
Use a long code instead of 000 and don't send anything private.
