<div align="center">

# 🍪 The Great Cookie Quest

**A Christmas pixel game. Gather the ingredients, bake the cookies, wear the crown.**

<img src="docs/images/title.png" width="640" alt="The title screen: a snowy barn, Joe and Alex in Santa hats, a finish line">

</div>

Joe has five stops to make before he can bake: eggs and butter from the farm, flour from the Birkie, chocolate from the rooftops of Vancouver, sugar from Fargo, and milk from Wylee Woods. 

## Play

Download the githib repository to your desktop. 

Open `index.html` in a browser. 

Arrow keys (or the on-screen pad if using a mobile device) to walk, **Space** or **A** (if on a mobile device) to do things. **⛶ Full screen** under the game fills the whole display. It works on a phone too.

## The stops

| | |
|:---:|:---:|
| <img src="docs/images/map.png" width="400" alt="The main map"><br>**Home.** The kitchen, and the road to everywhere | <img src="docs/images/vancouver.png" width="400" alt="Downtown Vancouver"><br>**Vancouver.** Over the bridge, through the park, find the pho |
| <img src="docs/images/birkie.png" width="400" alt="The Birkie start line"><br>**The Birkie.** Cable to Main Street, ahead of the Vikings | <img src="docs/images/heist.png" width="400" alt="Rooftops at night under searchlights"><br>**The heist.** Three rooftops, one very large chocolate |
| <img src="docs/images/golf.png" width="400" alt="A disc golf hole"><br>**Wylee Woods.** Six holes through the woods against Jack and Margie | <img src="docs/images/kitchen.png" width="400" alt="The farmhouse kitchen"><br>**The kitchen.** Measure, crack, stir, bake |

## Stuck?

Answers, secrets and shortcuts are in **[`cheats/`](cheats/README.md)**. Spoilers, obviously.

## For tinkering

<details>
<summary>What's in each file</summary>

| File | What it holds |
|---|---|
| `js/story.js` | All the words |
| `js/world.js` | The main map |
| `js/farm.js` | The hen chase, Keelan, Brian, the cherry pie |
| `js/birkie.js` | The ski race |
| `js/vancouver.js` | The walk into Vancouver |
| `js/city.js`, `lasergrid.js`, `confectioner.js`, `anagrams.js`, `larsgames.js` | The heist |
| `js/fargo.js`, `fargoroad.js`, `scooter.js`, `lilqshop.js` | Fargo, the drive there, the scooter race, the snack shop |
| `js/golf.js` | Disc golf |
| `js/kitchen.js` | The house (kitchen, dining room, living room), baking, the party and the Cookie Dance |
| `js/people.js`, `jackc.js` | Jackie, Ethan, Maureen, Logan, Jack C |
| `js/ending.js` | Credits, stats, the photo album, the note |
| `js/extras.js` | Exits, hidden gear, Grp the rooster |
| `js/portraits.js`, `outline.js`, `title.js` | Faces, outlines, the title screen |
| `js/game.js`, `state.js`, `input.js`, `ui.js`, `sound.js` | The engine: movement, saving, controls, pop-ups, music |
| `js/hd.js`, `hdents.js`, `light.js` | Drawing at 2x: smoothing the old art, shadows, light and glows |
| `js/hd-art.js`, `hd-people.js`, `hd-world.js`, `hd-scenes.js` | The hand-drawn 2x art: trees, Joe's and Alex's faces, the map, each place |

Everything is drawn in code on a 224×168 canvas. There are no image or sound files.

</details>

<details>
<summary>Running the tests</summary>

Needs Node. Once: `npm install && npx playwright install chromium`. Then:

```
npm test
```

It checks every file for typos, then plays through every stop. The same tests run on GitHub after each push: a green check on the commit means everything passed.

</details>
