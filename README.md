# Playlist Sorter

Sorts a Spotify playlist by album cover colour, artist, BPM, key, mood, best transitions or Aux (a full listening arc that eases in, peaks and winds down).
It runs entirely in your browser. There is no server and no client secret.

Use it at <https://biilow.github.io/playlist-sorter/>, or add `?demo` to try a sample playlist without logging in.

If you reorder a playlist and Spotify still shows the old order, close and reopen the Spotify app.

## Adding new songs to a sorted playlist

Songs added since the playlist was last sorted are marked **New**. Tick **Only new songs**, choose a sort and press **Reorder playlist**: everything else stays exactly where it is, and only the new songs move.

- With Best transitions, Aux or Colour journey, each new song goes in the gap between two songs where it joins best. The first and last songs stay put.
- With the other sorts, each new song goes where that sort would place it.

New songs are found from their date added, which Spotify keeps through every reorder: they're the songs at the end added after everything before them. Songs dragged into the middle of the playlist by hand aren't found.

## Making a mix

Spotify's API can't turn on Mix or set transitions, and Spotify's developer rules don't let apps blend songs themselves, so the two work together:

1. Sort by **Best transitions** for the smoothest joins, or **Aux** for a set that builds and winds down, then press **Reorder playlist**.
2. In Spotify (Premium), press **Mix** on that playlist to add DJ-style transitions.
3. Skip Spotify's **Smart Reorder**. It would replace the order with one based on BPM and key alone, while these sorts also use energy and mood.

## One-click sign-in

Once you're signed in, the address bar shows the page with your app in the link (`?app=…`). Bookmark it, and it opens the one-click **Connect Spotify** button in any browser, even one that has never connected here.

## Invite friends

Add a friend's Spotify email under User Management in your Spotify app, then send them the same link, from **Invite a friend** in the sidebar. They connect with one click and don't need their own app. Spotify allows 5 people per app in Development Mode. The link contains your Client ID, which is a public identifier and not a secret.

## Privacy

- There is no server, database, account system, analytics or tracking.
- Each person connects their own Spotify developer app, so nobody else's app or login is involved.
- The Spotify login is kept in `sessionStorage`, so it ends when the tab closes. To remove the app's access completely, use [Manage apps](https://www.spotify.com/account/apps/) on Spotify.
- It only asks for permission to read and change your playlists. It never asks for your email.
- Your search text stays on the page.
- Only three outside services are contacted: Spotify, ReccoBeats (song IDs only, no login), and Google Fonts (which sees your IP address when it serves the typeface).
- A Content Security Policy blocks the page from talking to any other site.

## Run it locally

```bash
npm start
```

Then open <http://127.0.0.1:5199/>. The page walks through connecting Spotify.
Add `?demo` to the address to try a sample playlist without logging in.

## Spotify's rules

- The account that owns the developer app needs Premium.
- An app in Development Mode can be used by up to 5 people, who must be added under User Management.
- Spotify only returns songs for playlists you own or collaborate on, so other playlists are not listed.
- New playlists can come out public even though the app asks for private. The page tells you when that happens, and you can change it in the Spotify app.

## Where the data comes from

Colour comes from the album covers. BPM, key and mood come from [ReccoBeats](https://reccobeats.com), because Spotify no longer shares them with new apps. Only song IDs are sent to it. Songs it doesn't know go at the end of those sorts.

## Tests

```bash
npm test
```
