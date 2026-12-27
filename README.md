# bertonink.com

The front page of www.bertonink.com. Plain HTML, CSS and JavaScript: nothing to install or build.
Inkscriptions and Bertdropper live in their own repos and are only linked from here.

## Put it online (GitHub Pages, BertOnInk account)

1. Create a new public repo on the BertOnInk account, for example `website`.
2. Choose "uploading an existing file" and drag in everything from this folder.
3. Go to Settings > Pages. Set the source to the `main` branch, `/ (root)`.
4. On the same screen, check that the custom domain says `www.bertonink.com`. Do this before touching DNS.
5. At your DNS provider (GoDaddy runs the nameservers), change only these records:
   - `www` CNAME: from `pointing.wixdns.net` to `bertonink.github.io`
   - `@` A records: replace the Wix ones with `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
   - Leave the `inkscriptions` and `dropper` records exactly as they are.
6. Back in Settings > Pages, tick "Enforce HTTPS" once GitHub offers it. This can take up to 24 hours.

## Before you cancel Wix

Two images still load from your Wix account, so they would disappear with it.
Save each one under the name shown, then change its `src` in `index.html` to that name.

| File | Picture |
| --- | --- |
| `images/inkscription-1.webp` | Inkscription #1 card |
| `images/memes/plot-twist.webp` | Bert outside the diner with the "Plot twist" sign (also change its `data-full`) |

## The meme wall

- `images/memes/` holds the small pictures for the wall. `images/memes/full/` holds the full-size ones people save.
- Each meme is one `<button>` line in `index.html`. Copy a line and change the two file names and the `alt` text to add one.
- `class="wide"` makes a tile three by two, `class="big"` makes it two by two. `on-pink`, `on-green`, `on-orange`, `on-blue` or `on-ink` sets the color behind see-through art.

## Things you may want to edit

- All wording is in `index.html`.
- Colors are at the top of `css/style.css`.
- The token, pair and burn addresses are at the top of `js/site.js`.
- To swap the video, replace `video/showstopper.mp4` and `video/showstopper-poster.webp`. Keep the video under 25 MB if you upload through the GitHub website.

Fonts: Jost and Fredoka, both under the SIL Open Font License (see `fonts/`).
