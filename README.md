# Shwimp’s Thinking Town

**[Play in your browser](https://baby-grand-amusements.github.io/shwimps-thinking-town/)** · [Download for offline play](https://github.com/dills122/shwimps-thinking-town/releases/latest/download/shwimps-thinking-town.html) · [Play guide](docs/play-guide.md) · [Deployment status](https://github.com/dills122/shwimps-thinking-town/actions/workflows/pages.yml)

Can you get a robot to an apple, find a lost duck behind 31 doors, and keep a flying sandwich off a seagull’s head?

[![Shwimp in Town Square, with the factory, bakery, Robot Lab and signs to the fair, park and harbor](docs/gameplay.png)](https://baby-grand-amusements.github.io/shwimps-thinking-town/)

A point-and-click game for kids in the style of a computer lab CD-ROM. Across four neighborhoods, 12 jobs and 50 challenges, kids try an idea and see what happens. There’s no timer. A wrong answer is a chance to try again.

## Your first job

Tap the bakery in Town Square. Look at the cookies on the order, tap a shape, then press **Bake!**. Later orders ask you to find the group of cookies that repeats. Finish the five orders to earn a passport stamp.

- **Show me** points to the controls on the current screen. Tap the gray cat for a clue about your next move.
- The book opens your passport. The map lists jobs. Inside a job, the back arrow takes you outside.
- The question mark opens help and separate music and effects sliders. Tap the speaker to listen if your browser has a local English voice.
- Play with a mouse, touch or keyboard. On a phone, try landscape. Progress lasts until you close or reload the page.

## Explore the town

| Neighborhood | Jobs | What kids practice |
| --- | --- | --- |
| Town Square | Widget Factory, Bakery, Robot Lab | Combining clues, repeating patterns and fixing a sequence of steps |
| Shwimp Harbor | Post Office, Lighthouse, Ferry | Queues and stacks, binary signals and routes between islands |
| Pinecone National Park | Ranger Station, Lost & Found, Beaver Mill | Decision trees, binary search and recursion |
| Shwimp County Fair | Balloons, Tickets, Big Top | Sorting, planning with limited resources and timing actions that depend on each other |

Earn all three fair stamps and ring the brass bell for an encore. There are also 20 little discoveries around town.

The [play guide](docs/play-guide.md) includes keyboard shortcuts, examples and questions for parents and teachers.

## Offline play

[Download shwimps-thinking-town.html](https://github.com/dills122/shwimps-thinking-town/releases/latest/download/shwimps-thinking-town.html) and open it in a modern desktop browser. All four neighborhoods, the soundtrack and the illustrations are in the file.

To build your own copy with Node.js 22, run this command from the repository root.

```sh
node build.cjs
```

Open `dist/index.html` in a modern browser. You can copy this one file to another computer. It includes the illustrations, fonts, music, game code and third-party notices. No package download, server or API key is needed.

## Development

- `src/game.js` runs the Canvas game, the factory, input and audio controls. `src/sounds.js` creates Web Audio effects.
- `src/guide.js` contains the guided tours and toolbar. `src/square.js` handles the map and Town Square discoveries.
- `src/bakery.js` and `src/lab.js` contain the other Town Square jobs.
- `src/harbor.js` handles shared travel and progress plus the harbor jobs. `src/park.js` and `src/fair.js` contain the park and fair.
- `build.cjs` assembles the game from `src/index.html`, the JavaScript, local assets, the asset notice and license texts.

Run `npm run check` to build the standalone file and check its scripts and embedded assets. See the [playtest checklist](docs/playtesting.md) for interaction checks.

## Deployment

The [GitHub Pages workflow](.github/workflows/pages.yml) checks pull requests to `main`. Pushes to `main` build and publish `dist/`. To redeploy, run the workflow manually on `main`. For a fork, choose **GitHub Actions** in **Settings → Pages**.

## Credits and license

The [MIT license](LICENSE) covers the original game code and the build and check scripts. **The artwork, character designs, gameplay screenshot and music are excluded.** See the [asset notice](NOTICE.md) for details.

The illustrations were made with image generation. The instrumental loop was created with Sound.

[Matter.js 0.20.0](licenses/matter.txt) powers the confetti and flying toys. [Nunito](licenses/nunito.txt) and [Jersey 10](licenses/jersey.txt) provide the lettering. The corresponding license texts are also included in the standalone game.
