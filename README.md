# bertonink.com

The front page of www.bertonink.com. Plain HTML, CSS and JavaScript: nothing to install or build.
Inkscriptions and Bertdropper live in their own repos and are only linked from here.
Yeet the Chicken runs on Cloudflare's free plan, because its leaderboard needs a server. It is linked from here at play.bertonink.com.
Its pictures here are `images/yeet-wide.webp` (computers) and `images/yeet-tall.webp` (phones and tablets).

## Hosting (GitHub Pages)

1. The repo must be public on a free GitHub account.
2. Settings > Pages: source "Deploy from a branch", branch `main`, folder `/ (root)`.
3. On the same screen, check that the custom domain says `www.bertonink.com`. Do this before touching DNS.
4. At your DNS provider (GoDaddy runs the nameservers), change only these records:
   - `www` CNAME: from `pointing.wixdns.net` to `bertonink.github.io`
   - `@` A records: replace the Wix ones with `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
   - Leave the `inkscriptions` and `dropper` records exactly as they are.
5. Back in Settings > Pages, tick "Enforce HTTPS" once GitHub offers it. This can take up to 24 hours.

## Before you cancel Wix

Nothing on this site loads from Wix any more. Wait until www.bertonink.com is showing this version, then cancel.

## The meme wall

- `images/memes/` holds the small pictures for the wall. `images/memes/full/` holds the full-size ones people save.
- Each meme is one `<button>` line in `index.html`. To add one, copy a line and change the two file names and the `alt` text.
- `class="wide"` makes a tile three by two, and `class="big"` makes it two by two.
- The first 12 show straight away and the rest appear with "Show all". Those 12 are arranged to fill the grid with no gaps, so if you swap one, keep the same shape.
- See-through art gets the same purple behind it everywhere.

## Things you may want to edit

- All wording is in `index.html`.
- Colors are at the top of `css/style.css`.
- After changing `css/style.css` or `js/site.js`, also change the code after `?v=` where `index.html` links to that file (any new letters will do). Otherwise visitors can keep the old version for about 10 minutes.
- The token and pair addresses are at the top of `js/site.js`.
- To swap the video, replace `video/showstopper.mp4` and `video/showstopper-poster.webp`. Keep the video under 25 MB if you upload through the GitHub website.

Fonts: Jost and Fredoka, both under the SIL Open Font License (see `fonts/`).
