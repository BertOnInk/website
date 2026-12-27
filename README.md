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

These images still load from your Wix account, so they would disappear with it.
Save each one under the name shown, then change its `src` (and `data-full` on the memes) in `index.html` to that name.

| File | Picture |
| --- | --- |
| `images/bert.webp` | Bert portrait with a transparent background (the site icon) |
| `images/bert-bot.webp` | Flying Bert with both fists out, transparent background |
| `images/inkscription-1.webp` | Inkscription #1 card |
| `images/i-present-bert.webp` | Telegram photo of the rubber chicken |
| `images/koller-message.webp` | Telegram message about Budapest |
| `images/memes/street-bert.webp` | Bert in a beanie, shades and a purple track jacket on a city street |
| `images/memes/usual-berts.webp` | Five Berts in suits lined up against a police height chart |
| `images/memes/mirror-bert.webp` | Bert gazing at himself in a heart-shaped mirror beside the Ink logo |
| `images/memes/laws-of-the-universe.webp` | Bert in a purple hoodie: Don't stress dude, just learn the laws of the Universe |
| `images/memes/if-these-coins-dont-bounce.webp` | Berta wonders if he's thinking about her while Bert worries about his coins |
| `images/memes/behind-the-chair.webp` | Bert hiding behind his trading chair while Berta cries |
| `images/memes/green-candles.webp` | A pile of muscular Berts celebrating in front of green candles |
| `images/memes/keyboard-bert.webp` | Bert typing behind a monitor, surrounded by Ink logos |
| `images/memes/big-brain.webp` | Bert with an enormous brain, smoking a pipe in a chair |
| `images/memes/jet-bert.webp` | Bert blasting off fists first on a green jet |
| `images/memes/prison-break.webp` | A muscular Bert in his underpants bending prison bars apart |
| `images/memes/convertible.webp` | Bert standing up in a convertible, flipping off the world while Berta drives |
| `images/memes/matrix-bert.webp` | Bert in shades and a black coat offering two stacks of cash, green code behind him |
| `images/memes/gm.webp` | GM: Bert drinking from an Ink mug on a balcony at sunrise |
| `images/memes/wake-up.webp` | Wake up: someone asleep in bed cuddling a Bert plush |
| `images/memes/plot-twist.webp` | Bert outside a diner holding a sign: Plot twist, it all goes well and life keeps getting better |
| `images/memes/down-but-not-out.webp` | Down but not out: Bert in boxing gloves held up by a crowd of green Berts |
| `images/memes/bert-shert.webp` | A woman wearing the Bert Shert T-shirt |
| `images/memes/jester.webp` | Bert in a red jester hood |
| `images/memes/war-is-life.webp` | Bert in a combat helmet and camouflage |
| `images/memes/one-big-arm.webp` | Bert in a white vest with one gigantic arm |

## Things you may want to edit

- All wording is in `index.html`.
- Colors are at the top of `css/style.css`.
- The token, pair and burn addresses are at the top of `js/site.js`.
- To swap the video, replace `video/showstopper.mp4` and `video/showstopper-poster.webp`. Keep the video under 25 MB if you upload through the GitHub website.

Fonts: Jost and Fredoka, both under the SIL Open Font License (see `fonts/`).
