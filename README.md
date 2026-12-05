# lobby-invitation

An open-source invitation card generator for events. Fill in the details,
get a shareable link, and paste it into WhatsApp, Discord or Slack. The
link shows a preview card, and guests open an interactive invitation.

![Lobby Invitations](public/og/demo.png)

## Features


### Invitations 
seamless Invitation creation with custom envelop custom seal ,and custom invitation card
An intterractive 3d envelope scene  built with THREE js,  with mesh geometry and messh , where the flap will open and the inviutation card will come out of the 3d ebvelop and unfold and show the content of the invitation card
//guest page screenshot
![Lobby Invitations](public/og/demo-7.png)


### Community
Not just that this also has dedicated community section :
along with visibility , timeline based sorting ,pagination for load time management
//community page screenshot
![Lobby Invitations](public/og/demo-5.png)

### Control Centre
as well as dedicated invetation specific control center too :
[public/ password protected]  can bbe setup while creating the invitation
// control centre screenshot
![Lobby Invitations](public/og/demo-8.png)

### Card lab
card lab to create new invitation cards[can only be dopne when the user has the repo loaded in the system because to know the theme id one have get the repo in their sytem locally]
// card lab screenshot
![Lobby Invitations](public/og/demo-9.png)


### Opengrapgh setup
Interractive invitation sending in differnt social platforms like instagram , telegram , X , linkedin , Discord e.t.c. with opengraph setup:
![Lobby Invitations](public/og/demo-10.png)





## Usage

###  control centre : 
1. In the Detail Tab you can control - Title , Message , Date , Time , host

2. Change the envelopetheme just like you got to edit in invitation creation step [ all the controls : Prebuilt templates , Flap shapes , Flap patterns , Body patterns ,  coloyurs for body and flap too ]  

you can check out theme.ts for more detailed information
3. in closure tab you will get to edit the closure shape, emblem , as well as the color just like creation step for the invitatio

4. in cards tab you will be able to choose prebiolt cards template and if you are happy with it you can install this repo anduse the card lab [more information is mentioned in the next usage guide] 

5. choose song that will play infintely with fade in and smoothing in the bacjground as someeone goes through the conetents of the invitations card

6. in privacy tab you wil be able handle how will be the invitation public to vew or password protected to view as well as who may control it  by togglring the control center public or password protected 

7. in settings tab one will be able to delete the invitation with confirming "DELETE" typing .. 


### Card Lab 

let BASE_URL = http://localhost:3000 or https://lobby-invitation.vercel.app/
Adress : BASE_URL/dev/card-lab
to work an project go straight to  : 
```powershell
BASE_URL/dev/card-lab?t=PROJECT_NAME
```
For a project : add a folder under public/cards/ 
put its image assets there. Name the background file starting with bg; other images become decorative layers.

what controls you will have are 
how and where theose layesrt will stay and how will they animate

all those details will be saved as spec.json , which willl be used to renddeer the invitation card later and alsothat card will start showing in invitation creation and also control center cards tab

## converting svg images into usable patterns  

Put the SVG directly in art-src/â€”the script reads files in that folder, not subfoldersâ€”then run this from the repo root:

node .\scripts\convert-motifs.cjs


The converted file is written to public/patterns/motifs/ as WebP, resized to fit within 1024 Ã— 1024, and processed as a grayscale motif.

Get-ChildItem .\public\patterns\motifs


add an entry to BODY_PATTERNS or FLAP_PATTERNS in patterns.ts : 

```json
// Add inside BODY_PATTERNS
{
  id: "my-pattern",
  name: "My Pattern",
  src: "/patterns/motifs/my-pattern.webp",
  tiles: 2,
  opacity: 0.4,
  blend: "overlay",
},
```
For a flap motif, use as: "motif" and optionally set a tint:

```json
// Add inside FLAP_PATTERNS
{
  id: "my-flap-motif",
  name: "My Flap Motif",
  src: "/patterns/motifs/my-flap-motif.webp",
  tiles: 1,
  opacity: 1,
  blend: "screen",
  as: "motif",
  tint: "#c9a24a",
},
```

For a repeating flap tile, use as: "tile" instead. Body patterns use tiles, opacity, and blend to control their appearance; flap entries also need the as field. The picker reads these catalogs in [StepEnvelope.tsx](/C:/Users/Tridib Dey/Documents/programming/lobby-invitation/features/wizard/StepEnvelope.tsx).

### How to increase the envelope templates,
1. Add any artwork files under public/patterns/.   
2. Add a new object to ENVELOPE_THEMES in theme.ts. Give it a unique id and a display name, then define its paper colors and patterns, liner, flap shape, and seal.
3. The envelope picker reads from ENVELOPE_THEMES, so the new template appears there automatically: StepEnvelope.tsx.
4. To make it the default for new invitations, change theme in EMPTY_DRAFT in types.ts. It currently defaults to "wedding".

Example Catalogue enetry :

```json
{
  id: "garden",
  name: "Garden",
  paper: "#f3ead8",
  paperPattern: {
    kind: "image",
    src: "/patterns/bodyPattern/embroidery-pattern.webp",
    tiles: 2,
    opacity: 0.35,
    color: "#000",
    blend: "overlay",
  },
  liner: "#d5f5e3",
  linerPattern: {
    kind: "none",
    color: "#000",
    opacity: 0,
    tiles: 1,
  },
  flap: "Pointed",
  seal: { color: "#c9a24a", emblem: "sprig" },
},
```

The supported flap shapes are Pointed, Scalloped, and Arch; pattern options are defined in theme.ts and flapShapes.ts.

## setup 

### scripts : 

```bash

// Starts the local Next.js app.
npm run dev	 

// Builds the app for production.
npm run build

// Starts the production build.
npm run start

// Runs ESLint.
npm run lint	 

// Converts card artwork into WebP in public/cards/
node scripts/optimize-cards.mjs "<source-folder>" 

//motif WebPs /patterns/motifs/.
node scripts/convert-motifs.cjs : Converts image files inside art-src/ 
```


### liscences .
For the cutom fonts :
Trica Neon font: [OFL.txt](/C:/Users/Tridib Dey/Documents/programming/lobby-invitation/app/fonts/liscences/OFL.txt)
Fontshare fonts: [FFL.txt](/C:/Users/Tridib Dey/Documents/programming/lobby-invitation/app/fonts/liscences/FFL.txt)
Clash Display note: [Befonts-License.txt](/C:/Users/Tridib Dey/Documents/programming/lobby-invitation/app/fonts/liscences/Befonts-License.txt)

For the art work media we used free liscenced assests from magnific , unsplash
for objects like thw wooden board , bird animation sheet , mailbox , post box , envelope image ,clouds leaves e.t.c. , some forground assets , some patterns ,[even though most of theme were previously designed by me] , the assets in cards also belong from unsplash free liscenced  ....
most of the assets are designed by me or heavely worked uppon the base 

2 componenst we used from outside sources[21st.dev,uiverse] is  :
InputBox.tsx[21st.dev]
CreateInvitationButton.tsx[uiverse]

### Ai usage :

As per the AI usage  95% of the code is written without any help from any tye of ai agent or bots we used yt tutorials for figuring out THREEjs[lowkey saying shreyians coding school THREEJS is sup up for any type of web concepts and feature learning] , and in case of 5% we used AI in cases of writing cutom animations in Names anot also for all the cases where we ha to use really complex stylings and to fix tree hydration issue,
also Direct agewntic coding is not done we use ai as  an exchange of google to find out why the bug occured and to figure the best soolutions
also we had to use in envelope mesh opening scene in some mathematical cases and in the bird flying animmation , as i repart we did not copy paste any ai agwnt coded code or even didnt even use Ai coing agen ts either we use ai as n exhnage of google in only some cases where we got stuck



## personal message

Hello guys, hope you yall like my project if you like it leave a star in this repo and maybe lkeave a follow it would be really helpful for aspiring engineers like me 
also CrossRoads Reviewres leve your opinina nd comment about this project how did you like it took me 93 hours to build was it worth it guyss , i leave thatb question to be answered by yall!........... :)