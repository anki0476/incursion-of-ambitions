# Incursion of Ambitions · Aftershock

**Open play.html** in a modern WebGL 2 browser. Each HTML file runs offline. A reload starts a fresh week. Use index.html for an orbitable view of all seven campuses.

## The Observer

The live game uses a same-origin Node server. Run `node preview.mjs` with Node 22.12 or newer, then open [the live game](http://127.0.0.1:4185/). The preview reads OPENAI_API_KEY on startup from the server environment or the local .env beside preview.mjs. The offline HTML uses a local decision model. Keep the credential file private.

Choose Start game and tap **The Observer** or press **O** before taking on a task. Each day the game presents a dilemma and offers eight extra seconds if you start a task on one particular planet. You can always choose the other route. The first task locks the offer, and the eight-second teleport window stays the same on either route.

* director.js updates a Bradley–Terry preference model using the order in which you actually rescue worlds. Its forecast and planet pairing are local to your run. Saving neither does not count as a preference.
* observer.js sends the current pair, planet stability, energy, stress, first-rescue counts and up to seven recent days of gameplay events to /api/observer. The server sends structured game facts to GPT-6 Luna through OpenAI Chat Completions with storage disabled. No player name, user-entered text or API credential travels from the browser. One request plans the dilemma, target and warning, and a second summarizes the day or final run. The game verifies the selected target, determines the exact bonus, supplies factual hints and controls scoring.
* An unavailable API or a slow response leaves the local model in control. The panel identifies the source. The clocks and control inputs never wait for the network. Completed tasks stay completed when a response arrives.
* Tap the gold arrow above the player to follow the recommended route. It points at the next walkable bend. Tap any building or station label to walk there. Edge labels have a directional arrow. Use L to temporarily switch to lantern tracking.

### Demo checklist

1. Open The Observer, point out the prediction and show which route earns the eight seconds.
2. Choose Planet map and teleport to the cyan-highlighted planet. Click the gold arrow and follow the labels into the first task. Show the extra time on the clock.
3. Choose End day to demonstrate a missed deadline, the personalized broadcast and the resulting debrief. Continue and open The Observer again. A rescue updates the preference estimate, while a miss changes stability.
4. To show the embedded ML separately, visit Labs and train the rover using the three examples.

### Hosting

The Vercel upload folder contains index.html (game), explore.html (viewer), and api/observer.mjs. Use the folder as the project root. Add OPENAI_API_KEY in the hosting project's server environment and deploy with the Node runtime. Without a configured server key, the game still works in local mode. Never upload .env. The server limits calls per warm instance and coalesces repeated game states. These limits reset on cold starts and do not enforce a global spend cap across instances. Set account-side spending alerts and deployment rate limits before promoting a public link.

For checks with no network or credentials, run `node observer-test.mjs`, `node navigationtest.mjs` and `node menutest.mjs`. The optional `node observer-live.mjs` needs the keyed preview on port 4185 and makes a short live test run. Browser tests require Playwright Core and an available Chrome or Edge installation.

## Title screen and controls

Open [the title screen](http://127.0.0.1:4185/) or launch play.html directly. Choose **Start game** for the Monday to Sunday run, or **Endless mode** to play in waves. Use a pointer, touch, W/S or the arrow keys, with Enter or Space to select. Settings let you change sound, camera and campus lighting. During exploration, **Pause → Title screen → Continue** keeps your current run in this tab. Reloading clears it. The direct link `?play` skips the opening menu.

vista.js uses the traveler, Library, clock tower, vegetation and the two opening planets from the game. The menu renders this scene live and holds a still view when reduced motion is on. incursion.svg contains the vector logo. menu.js handles navigation. display.css provides the screen styling shared by the menu, controls, map and challenges. Energy and stress turn orange-red at 20% energy or below and 80% stress or above. Green marks correctly timed actions.

To rebuild the offline files, run `node build.mjs`. Start the optional preview with `node preview.mjs`. For browser checks, use `node menutest.mjs` with Playwright Core and Chrome or Edge.

## Lightning teleportation

[Choose a destination](http://127.0.0.1:4185/?teleport) or press T while exploring. A blue charge builds around the traveler and a branching strike lifts them from the ground. The same arc marks their arrival. Only transfers between different planets trigger this 1.54-second effect. Entering and leaving rooms keeps its short transition.

A jump through the timed rift counts as soon as you press J or choose the correct destination. The clock holds while traveling and resumes when controls return. Mute with M before traveling. System reduced motion skips the effect.

The timing takes inspiration from the [lightning passage around 14 seconds in Noah but boatless’s animation exercise](https://www.youtube.com/watch?v=UG-8Qoi55D4&t=14s). The 3D effects and audio are generated in the game.

## Planet collisions

Open [the 3D viewer](http://127.0.0.1:4185/explore) or open index.html offline for a repeating collision. The opening pair is Studio and Sports Arena. Each of the six deadline planets has its own terrain, atmosphere and tracking label. The Dorm remains a rest stop. Campus buildings stay on the playable maps.

The approach takes 2.45 seconds. The first contact sends a shock wave around the worlds. Each missed world splits into 80 independently moving pieces over the next 4.35 seconds. A completed world keeps its crust under a turquoise shield. The model uses a seeded fracture pattern and timed motion. Gameplay still deducts one stability diamond for each missed deadline.

Use P to freeze a moment and drag to inspect it. The next five views show first contact, a Library and Labs rupture, the Arena surviving a Food Court collision, the Studio coastline and the far side of the system. Press 1 to visit the Dorm. The game includes the sound and moving camera. During the collision, Escape or Space goes straight to the outcome. With reduced motion, the game holds a single frame of the fracture and the viewer starts paused.

## Incursion warning

[Preview the broadcast](http://127.0.0.1:4185/?warning) and select **Play warning**. Offline, open play.html, pause during free exploration and choose **Preview incursion**. Both previews play the broadcast and the 3D impact. They return you to the same location without changing the day, progress or stability.

* With ten playable seconds left, including lantern reserves, the timer and the active task show an amber warning and the radio sounds. Keep playing to save the planet. The eight-second transfer has its own warning with four seconds left. Press **J** to jump in time.
* A missed deadline or a confirmed early end that leaves a planet unsaved starts a 5.36-second emergency broadcast. The display identifies the day's two planets and marks any planet you already stabilized. Once the full broadcast begins, the outcome is final. **Space**, **Escape** or **Skip** jumps to the impact. **M** toggles sound. Reduced motion removes the camera shake, electrical branches and display tearing.
* signal.js connects the deadline and the broadcast. scope.js projects procedurally generated globes, course lines and interference. radio.js processes original synthetic announcements and adds noise, electronic tones and echoes. The bundled radio/ samples were created with Microsoft Zira. No network service is needed. On a compatible Windows machine, voice.ps1 regenerates the phrases before a rebuild.

## Exploring Crossroads

You start on the Dorm campus between Maple Hall and the stone bridge. Tap the objective at the bottom left to compare today's two deadlines. The map shows what each will cost in energy and stress. Once you start the second commitment its stress cost increases by ten. The director uses your previous decisions to predict which ambition you will choose first. The model and the progress for this run stay in memory.

* **C** switches between the follow camera and the full overhead map. Drag to orbit, scroll to zoom and use **N** for daylight or night. The camera and light buttons do the same on touchscreens. Append `?overview` to the game URL to start overhead.
* Move with **WASD** or the arrows. Hold **Shift** to sprint outdoors. Click the ground to route around solid objects, or use a destination button. The gold dotted trail marks the route. Manual movement cancels it. **Space** and **E** interact. Use **T** to teleport.
* **L** or the lantern button reveals a clue, direction and distance. Walk close to the light to collect it, or tap the clue to route there. Each of the seven campuses has one lantern per run. Unused lanterns last across days. At zero on a work timer, one lantern automatically adds eight seconds. It cannot prevent burnout, undo an early end or extend the teleport window.
* Complete all three steps of a deadline without a miss to win back up to six energy. Practice costs nothing and earns no refund. The report shows how much energy you recovered.

## Dorm Planet

The preview begins by the lantern bridge with no clock running. Press T or choose Teleport to travel to Studio or Sports Arena for Monday's deadlines. Return to the Dorm whenever you need it.

Choose one way to rest each day. Enter Maple Hall and select the bed, cross the boardwalk to the pavilion, or visit the campfire. Each place opens a close view. The panel shows your actual energy gain and stress reduction. Confirm with Rest or Space. Leave or press Escape to look around without using today's rest.

A rest restores up to 38 energy and reduces stress by up to 24. Energy caps at 100 and stress at zero. When you start with full energy, resting will only lower stress. Resting never pauses an active deadline. You can still visit all three places after using the day's rest. The allowance resets the next morning.

A landscape you paint on Studio Planet appears above the desk in the dorm room until the next morning. The greenhouse, telescope, other residential buildings and stone garden are scenery.

## Monday

Your gallery opens just as team trials begin. Save both your Artist and Athlete lives before the planets collide.

* **Studio Planet** starts on the path west of the fountain. Follow the gold marker into the glass building.
  * At the central easel, pick Apricot, Lagoon or Twilight with the buttons or keys 1–3. Tap the gold button or press Space once to place the sun and again to anchor the sailboat.
  * Exit the studio and go to the Art Gallery. Tap each tile or use keys 1–6 to rotate the six sections of your print. They lock into place when upright.
  * Follow the river to the exhibition. Tap Save art for a local 900 × 600 PNG of your landscape. Press Space or Shoot when the marker crosses the green band. The photo completes the exhibition.
  * Press J to jump to the Sports Arena. The artwork stays on display for the rest of this game day. A new day begins with a new canvas.

* **Sports Arena** starts near the medal plaza. Choose the hurdles or swim first. The camera moves to each sport. Follow the athlete in gold.
  * Start the sprint with Space. Tap Space again when your feet reach each green strip. A clipped hurdle sends you back to retry that jump.
  * Start in the gold cap and alternate A and D eight times to beat the blue cap. Each arm has an on-screen button.
  * After qualifying in both events, head to the stadium and score twice with A, W or D for left, center or right. The goalkeeper uses a recency-weighted count of your previous shots during the week to decide which lane to cover. Watch the keeper’s stance before each kick.
* Each event has clickable controls. Choose Leave to return to the campus. The tennis and basketball courts, boxing ring, climbing park, gym and awards plaza are scenery.

## Other destinations

* **Labs** starts south of the illuminated fountain. Follow the gold marker into AI Research. At the console, choose the cyan diamond’s lane three times with A, W and D or the on-screen buttons. Exit the room, walk to the Robotics yard and press Space or Brake when each diamond reaches the green band. Go to Quantum Labs and time two taps in the green zone to power up the gate and launch your rover.
* **Rover learning** uses the three successful examples from your own drive. Each session shuffles the three sensor channels. A nearest-neighbor classifier compares new sensor readings with your examples to steer during the outdoor test. The rover learns locally and resets at the start of the next game day. No API key or network connection is required.

* **Arena** starts at the fountain. The gold marker takes you into Hackathon Hall. Select the Team 01 desk, then rotate circuit tiles by tapping or pressing 1–9. Connect IN to OUT and press Space to run the demo. Leave the hall and attach the three items the judges need at the conference center. Complete your three-part presentation at the pitch stage by pressing Space in the green zone. All three activities take place inside the game. The submission step never uploads anything.
* **Library** opens into the reading room. Find the two books in catalogue order, hit the green timing interval twice for your notes and follow the arrows to submit your paper. Do the stations in any order.
* **Lunch for two** starts by the fountain. Click the main hall and collect the two dishes on your ticket in order. Leave by the green runner, brew two coffees at the café with the rooftop cup and follow your friend’s conversation at the wooden pavilion by the river.

Click a clear spot to walk. Clicking a marked destination routes you to its entrance. WASD or the arrow keys move, E or Space interacts and the mouse wheel zooms. Tap the lower left objective to walk to the next objective. The first task starts the clock. Your first attempt on each planet costs energy and changes stress once per day. Mistakes add six stress. Switching planets preserves your task progress that day. Practice on worlds with no deadline is free.

After one rescue, **press J or choose the gold jump button within eight seconds** to warp to your other commitment. There is a separate completion timer after arrival, with 48 seconds for Studio, Sports Arena, Labs or Arena and 36 for the Library or Food Court. Saving both commitments earns 250 points. End day early or let time expire to see an incursion. Each neglected ambition loses one of its two diamonds. Keep three of six lives through Sunday and avoid burnout. The Dorm restores 38 energy and removes 24 stress once a day. Esc pauses, M toggles audio, H opens help and T opens the planet map. Endless is available in the pause menu. Refreshing starts a fresh week.

## Worlds and movement

The reference pictures guide the arrangement and materials. The Glass Studio, AI Research, Hackathon Hall, the dining hall and the reading room have playable cutaway interiors. The café and riverside pavilion host outdoor tasks. The bakery, greenhouse and other campus buildings are scenery. The Conference Center and Pitch Arena host outdoor activities. The Debate Forum, maker lab and awards podium are scenery. Robotics and Quantum Labs host outdoor activities. The Data Science, Materials, Bio-Research, Neural and Autonomous labs are scenery. The Artist shares the layout of Arena, with its own Art Gallery, Glass Studio, color palette and river show. The gallery and exhibition host outdoor tasks. The pottery workshop, concert hall, sculpture garden and film stage are scenery. Maple Hall opens into a furnished dorm room. The local preference model learns which commitment you prioritize and selects future conflicts. The incursion sequence is choreographed.

The character, foot ring and trail share the environment’s 3D depth buffer. A ray checks the visible surface under the cursor. Pathfinding and keyboard movement use ground-level collision boundaries around buildings and large obstacles, with scripted approaches to the six entrances. Decorative people, flowers and small street props can overlap the player. The follow camera cuts a small opening through occluding foreground geometry. The overhead map keeps the roofs visible.

## Scene viewer

Use 1–9 for Dorm Planet, Maple Hall, the pavilion, the campfire, the stone bridge, the rooftop telescope, your room, the bed and the greenhouse. Use the arrow keys for the other planets. Drag to orbit, right-drag to pan and scroll to zoom. N switches lighting, R resets, P pauses motion and H hides the toolbar.

## Rebuild

Use Node.js 20 or newer. Both HTML files include the JS modules, Three.js, UI and CSS.

```sh
node build.mjs
node preview.mjs
```

The preview serves the [game](http://127.0.0.1:4185/) and [scene viewer](http://127.0.0.1:4185/explore) on this machine. Try [the Studio opening](http://127.0.0.1:4185/?studio), [the Sports opening](http://127.0.0.1:4185/?sports), [the Labs opening](http://127.0.0.1:4185/?labs), [the Arena opening](http://127.0.0.1:4185/?arena), [the Food Court opening](http://127.0.0.1:4185/?food) or [the Library and Labs opening](http://127.0.0.1:4185/?library) for comparison. Offline rendering and gameplay checks use Playwright Core with Chrome or Edge.

```sh
node review.mjs controls
node trailtest.mjs --all
node teleporttest.mjs
node signaltest.mjs
node signaltest.mjs --timed
node review.mjs 3 4 5 6 7 8 9
node dormtest.mjs
node dormtest.mjs --timed
node studiotest.mjs
node studiotest.mjs --both
node sporttest.mjs
node labtest.mjs
node arenatest.mjs
node foodtest.mjs
node playtest.mjs
```

The seven images in postcards/ are local camera renders built into the standalone pages. To refresh them after changing the geometry, run `node build.mjs`, then `node postcards.mjs`, then `node build.mjs` again.

* chase.js controls the tracking camera and foreground visibility. trails.js places collectibles, flowers and ivy. stroll.js animates passing students.
* groves.js, forms.js and fir.js adapt the local Mosslight Crossing planting, wind and cedar geometry. current.js animates the water. The lighting, flora palettes and campuses are specific to Crossroads.
* dorm.js lays out paths, gardens and rest stations. residences.js models the brick halls and terraces. moonwater.js defines the shared pond, bridge and boardwalk surfaces. bedroom.js builds Maple Hall’s interior.
* atelier.js adapts the Arena architecture and models the painting room. prints.js draws the artwork. creation.js implements the three Artist tasks.
* stadium.js, venues.js and sports.js model the sports campus and its paths. athletes.js animates the competitors and competition.js handles scoring, controls and keeper predictions.
* labs.js, labsite.js and photon.js model the research district and its neon buildings.
* training.js and driving.js implement the cutaway room, steering lessons and rover trial.
* arena.js, grounds.js, forum.js and hackroom.js model the hackathon campus, waterways and hall.
* sprint.js handles circuit generation, live signal tracing and the project submission challenge.
* market.js, plaza.js and canteen.js model the new buildings, square and interior.
* scene.js, stone.js, quad.js and reading.js define scene loading, shared geometry and the Library campus.
* traveler.js and walk.js handle the 3D avatar, movement and collisions. lightning.js animates world-space lightning, dust, sparks and the camera. zap.js synthesizes the charge and the two strikes. The viewer and game run offline. To render the short game preview again, run `node teleporttest.mjs --film` with Chrome or Edge, Playwright Core and FFmpeg installed.
* orbit.js defines the camera and the shared contact time. collision.js handles the active pair, impact direction, shield state and plate motion. tags.js projects names into screen space.
* crust.js generates the terrain and cut faces. orbitsky.js draws the distant sky, cloud cover, atmosphere and mantle. eruption.js creates the impact light, shock fronts and ejecta. sound.js synthesizes the impact and secondary breaks.
* planets.js and architecture.js contain the legacy outpost geometry.
* game.js, game.css, missions.js and director.js control play, travel and scoring.
* viewer.js, shell.html and lens.js supply orbit controls, lighting and rendering.
* engine/three.js retains the bundled license notices.

Built on the local Sunstone engine with the Mosslight 3D workflow. The atmospheric rim, clouds and distant sun take visual inspiration from [Space’s the Limit](https://github.com/anki0476/spaces-the-limit). The orbital geometry and effects are generated locally.

## First play

The six-step Flight Briefing opens before the first run. Choose How to play on the title screen to replay it. Use Next, Back or the left and right arrow keys. Skip goes straight to the Dorm. Press H during play for detailed controls. The annotated images are built into the offline game from the briefing folder.

Rendering adapts to sustained slow frames while walking. The HUD stays at native resolution. During the briefing the title scene stops rendering until the menu returns.
