import { getLanguage, translate } from "./i18n.js"
import { LAST_UPDATE } from "./version.js"

// Dates the site was published (deployed), newest first. Add one at each deploy.
// The live build date (version.js) counts too, so a missing newest date still shows.
const PUBLISHED = ["2026-12-22", "2026-12-04", "2026-11-25", "2026-11-22", "2026-11-12", "2026-11-09"]

// Hand-written changelog, newest first. Each entry needs en and sv; kinds: add, fix, remove.
const CHANGES = [
  {
    date: "2026-12-22",
    en: {
      add: [
        "Live view, zoomed in: Next (button, Space, Enter, ← → or A / D) first moves the view along the row, keeping part of what you saw; at the end of the row it goes to the next row. A yellow line with a short shade shows where the view will move to. The frame around the row has a thicker edge on the side the next step goes, and the arrow under the chart shows the next step (↑ or ↓ when it changes row). Turn it off under View settings (Follow the row when zoomed in).",
        "Live view: Tap to knit (View settings) turns the chart into a big Next area with a green edge and a smaller grey Back area with a red edge, each with a large arrow. Along the row they lie side by side; zoomed in, right after a row change, they lie across with Back towards the row just knitted. It switches on with Screen on, and can be turned off again. Choose whether Next is the side you knit towards or always right; when the whole row is in view, right is always Next, so you can keep tapping the same spot.",
        "A note in live view and beside the Live view button: saving the pattern as a file on your own device is a future feature, in development.",
      ],
    },
    sv: {
      add: [
        "Liveläge, inzoomat: Nästa (knappen, mellanslag, Enter, ← → eller A / D) flyttar först vyn längs varvet och behåller en del av det du såg; vid varvets slut går den till nästa varv. En gul linje med en kort skugga visar vart vyn flyttar. Ramen runt varvet har en tjockare kant på den sida nästa steg går, och pilen under diagrammet visar nästa steg (↑ eller ↓ när varvet byts). Stäng av under Visning (Följ varvet när du zoomat in).",
        "Liveläge: Tryck för att sticka (Visning) gör diagrammet till en stor yta för Nästa med grön kant och en mindre grå yta för Tillbaka med röd kant, båda med en stor pil. Längs varvet ligger de bredvid varandra; inzoomat, direkt efter ett varvbyte, ligger de på tvären med Tillbaka mot varvet du just stickat. Den slås på med Skärm på och kan stängas av igen. Välj om Nästa är sidan du stickar mot eller alltid höger; när hela varvet syns är höger alltid Nästa, så du kan fortsätta trycka på samma ställe.",
        "En notis i liveläget och bredvid knappen Liveläge: att spara mönstret som en fil på din egen enhet är en framtida funktion, under utveckling.",
      ],
    },
  },
  {
    date: "2026-12-21",
    en: {
      add: [
        "Live view: zoom with two fingers, Ctrl + scroll or the − and + buttons. The current row stays in view.",
        "Save a pattern on this device: choose Save in live view, and find it under Live view in the menu, also after closing the page. There you can open and delete patterns, see how much is stored and delete all stored data.",
        "Stitch view can be switched on and off in live view, under View settings. It is saved with the pattern; for a pattern already saved, the change is saved at once.",
        "Live view: the instruction text keeps room for a few lines, also on tall charts. The zoom buttons sit at the top.",
      ],
    },
    sv: {
      add: [
        "Liveläge: zooma med två fingrar, Ctrl + skroll eller knapparna − och +. Det aktuella varvet syns hela tiden.",
        "Spara ett mönster på den här enheten: välj Spara i liveläget och hitta det under Liveläge i menyn, även efter att sidan stängts. Där kan du öppna och ta bort mönster, se hur mycket som är lagrat och ta bort all lagrad data.",
        "Maskvy kan slås på och av i liveläget, under Visning. Det sparas med mönstret; för ett mönster som redan är sparat sparas ändringen direkt.",
        "Liveläge: instruktionstexten har plats för några rader, även med höga diagram. Zoomknapparna sitter högst upp.",
      ],
    },
  },
  {
    date: "2026-12-18",
    en: {
      add: [
        "Live view (button beside Print): knit row by row. The current row has a frame and the other rows fade the further away they are; you choose under View settings (one always stays on). The instruction is shown in large text, each stitch count in a box in its yarn colour, and an arrow under the chart shows which way to knit (tap it for the next row). A list shows each yarn with its colour and number of stitches. Space or Enter goes to the next row, Backspace goes back. Your place is remembered in this browser, and you can turn on Screen on to keep the screen from going dark.",
      ],
    },
    sv: {
      add: [
        "Liveläge (knapp bredvid Skriv ut): sticka varv för varv. Det aktuella varvet har en ram och de andra varven tonas ut ju längre bort de är; du väljer under Visning (en är alltid på). Instruktionen visas i stor text med varje maskantal i en ruta i garnets färg, och en pil under diagrammet visar åt vilket håll du stickar (tryck på den för nästa varv). En lista visar varje garn med färg och antal maskor. Mellanslag eller Enter går till nästa varv, Backsteg går tillbaka. Var du är sparas i den här webbläsaren, och du kan slå på Skärm på så att skärmen inte släcks.",
      ],
    },
  },
  {
    date: "2026-12-04",
    en: {
      add: [
        "New order in the result: yarn buttons first, then the yarn colours, then the chart, with painting right under it. Knitting options and printing come after. The size is also shown under the chart.",
        "Print leaves out the instructions unless you tick “Include instructions in print”.",
        "Painting: brush size 1, 3 or 5 stitches, Fill for a whole patch of one colour, and ↺ to put back the calculated stitches.",
        "New defaults: 4 yarns and knitting top down.",
        "Saved PNG and PDF files are named after the image or text, with date and time, so they no longer replace each other.",
      ],
      fix: [
        "The estimated size is shown in inches when you work in inches.",
        "Auto improve no longer switches back and forth between two yarn counts, and it no longer suggests yarns that no stitch would use.",
        "Auto improve now does everything in one click: it turns on fine-tuning when one yarn is only a blend of two others, and changes the number of yarns. One Undo goes back.",
        "Auto improve keeps small colours such as black text under a logo: it no longer drops their yarn when the number of yarns starts out right, also at small sizes.",
      ],
      remove: [
        "The note “No difference for this image” under fine-tuning: it could be wrong and did not add value anyway.",
      ],
    },
    sv: {
      add: [
        "Ny ordning i resultatet: garnknapparna först, sedan garnfärgerna, sedan diagrammet med målning direkt under. Stickalternativ och utskrift kommer efter. Storleken visas också under diagrammet.",
        "Utskriften tar inte med instruktionerna om du inte kryssar i ”Ta med instruktioner i utskrift”.",
        "Målning: penselstorlek 1, 3 eller 5 maskor, Fyll för en hel yta av en färg, och ↺ för att sätta tillbaka de beräknade maskorna.",
        "Nya standardval: 4 garner och stickning uppifrån och ned.",
        "Sparade PNG- och PDF-filer får namn efter bilden eller texten, med datum och tid, så de inte längre ersätter varandra.",
      ],
      fix: [
        "Den beräknade storleken visas i tum när du arbetar i tum.",
        "Förbättra automatiskt växlar inte längre fram och tillbaka mellan två antal garner, och föreslår inte längre garner som ingen maska skulle använda.",
        "Förbättra automatiskt gör allt med ett klick: den slår på finjustering när ett garn bara är en blandning av två andra, och ändrar antalet garner. Ett Ångra går tillbaka.",
        "Förbättra automatiskt behåller små färger som svart text under en logga: den tar inte längre bort deras garn när antalet garner redan från början är rätt, även i små storlekar.",
      ],
      remove: [
        "Texten ”Ingen skillnad för den här bilden” under finjustering: den kunde vara fel och gav inget extra värde.",
      ],
    },
  },
  {
    date: "2026-12-03",
    en: {
      add: [
        "Help text: tap the small ⓘ next to a setting or tool for a plain explanation. Long tips are now hidden behind it, so the page is calmer.",
      ],
      fix: [
        "The list of yarns to leave out now shows the yarn colour you chose and the stitches you painted. Leaving out a yarn with no stitches keeps your painted stitches.",
        "Yarn colours picked with Change are kept when the pattern is recalculated, e.g. after changing the size.",
      ],
    },
    sv: {
      add: [
        "Hjälptext: tryck på det lilla ⓘ vid en inställning eller ett verktyg för en enkel förklaring. Långa tips ligger nu bakom den, så sidan blir lugnare.",
      ],
      fix: [
        "Listan över garner att ta bort visar nu garnfärgen du valt och maskorna du målat. Tar du bort ett garn utan maskor behålls dina målade maskor.",
        "Garnfärger du valt med Byt behålls när mönstret räknas om, t.ex. när du ändrar storleken.",
      ],
    },
  },
  {
    date: "2026-11-29",
    en: {
      add: [
        "With a motif marked, − yarn, + yarn and Auto improve change only the motif's yarns, and the list of yarns that may not be needed shows only motif yarns. The background keeps its yarns.",
      ],
    },
    sv: {
      add: [
        "Med ett markerat motiv ändrar − garn, + garn och Förbättra automatiskt bara motivets garner, och listan över garner som kanske inte behövs visar bara motivets garner. Bakgrunden behåller sina garner.",
      ],
    },
  },
  {
    date: "2026-11-27",
    en: {
      add: [
        'Advanced: "Mark motif". Mark the main part of the picture (quick select, brush or eraser) and it gets yarns of its own, so a small flower on grass keeps its colours. A slider splits the yarns between background and motif. Choose whether each part keeps its own yarns (so one background yarn gives a plain background), the motif may borrow background yarns, or every stitch may use any yarn.',
      ],
      fix: [
        "Fine-tune colours: thin text no longer gets stray stitches in another colour, also after leaving out a yarn.",
      ],
    },
    sv: {
      add: [
        'Avancerat: "Markera motiv". Markera huvuddelen av bilden (snabbval, pensel eller suddgummi) så får den egna garner, och en liten blomma på gräs behåller sina färger. Ett reglage delar garnerna mellan bakgrund och motiv. Välj om varje del har egna garner (så att ett bakgrundsgarn ger en enfärgad bakgrund), om motivet får låna bakgrundens garner, eller om varje maska får använda vilket garn som helst.',
      ],
      fix: [
        "Finjustera färger: tunn text får inte längre lösa maskor i en annan färg, inte heller när ett garn tas bort.",
      ],
    },
  },
  {
    date: "2026-11-25",
    en: {
      add: [
        '"Auto improve" beside the yarn buttons goes straight to the best number of yarns, fewer or more; "Undo yarn change" goes back. It replaces the tip box.',
        '"Advanced settings" opens a box with the clean-up tools, so the page is less crowded.',
        'Advanced: "Fine-tune colours", so small colours such as thin text keep their yarn instead of a soft edge colour.',
      ],
      fix: ["Leaving out a yarn in the list showed an error instead of changing the pattern."],
    },
    sv: {
      add: [
        "”Förbättra automatiskt” bredvid garnknapparna går direkt till bästa antalet garner, färre eller fler; ”Ångra garnändring” går tillbaka. Ersätter tipsrutan.",
        "”Avancerade inställningar” öppnar en ruta med verktygen, så att sidan blir mindre rörig.",
        "Avancerat: ”Finjustera färger”, så att små färger, t.ex. tunn text, behåller sitt garn i stället för en mjuk kantfärg.",
      ],
      fix: ["Att ta bort ett garn i listan visade ett fel i stället för att ändra mönstret."],
    },
  },
  {
    date: "2026-11-14",
    en: {
      add: [
        'Up to 20 yarns: choose "More…" for 5 to 8, or "Max" for up to 20.',
        "Buttons under the yarns: − yarn, + yarn and undo.",
        'Tip when an image needs fewer yarns than chosen (unused yarns, near-identical ones, soft edges): "Use N yarns" jumps to the best fit.',
        "Changes page shows when each update was published.",
        "Advanced: a list of the yarns the tip found (unused, near-identical, soft edges); untick one to leave it out, tick to bring it back.",
      ],
      fix: ["Painting help now says keys 1–9 and A–T pick a yarn (it said 1–4 and A–D)."],
    },
    sv: {
      add: [
        "Upp till 20 garner: välj ”Fler…” för 5 till 8, eller ”Max” för upp till 20.",
        "Knappar under garnerna: − garn, + garn och ångra.",
        "Tips när en bild behöver färre garner än valt (oanvända, nästan likadana, mjuka kanter): ”Använd N garner” går direkt till bästa antalet.",
        "Sidan Ändringar visar när varje uppdatering publicerades.",
        "Avancerat: en lista över garnerna som tipset hittade (oanvända, nästan likadana, mjuka kanter); bocka ur för att ta bort, bocka i för att ta tillbaka.",
      ],
      fix: [
        "Hjälptexten för målning säger nu att tangenterna 1–9 och A–T väljer garn (det stod 1–4 och A–D).",
      ],
    },
  },
  {
    date: "2026-11-13",
    en: {
      add: [
        "Menu with About and Changes pages.",
        "Icon in the browser tab.",
        "Error page (404) for addresses that do not exist.",
        "Info button explaining stitch view.",
        "Note that images are processed on your device and never uploaded; the file name shows beside the image button.",
        "Default swatch is now 22 stitches × 28 rows.",
      ],
      fix: [
        "Sharper chart in print.",
        "Print in scale: the page map on page 1 shows portrait pages as portrait.",
      ],
    },
    sv: {
      add: [
        "Meny med sidorna Om och Ändringar.",
        "Ikon i webbläsarfliken.",
        "Felsida (404) för adresser som inte finns.",
        "Infoknapp som förklarar maskvyn.",
        "Information om att bilder behandlas på din enhet och aldrig laddas upp; filnamnet visas bredvid bildknappen.",
        "Provlappen är nu 22 maskor × 28 varv från början.",
      ],
      fix: [
        "Skarpare diagram vid utskrift.",
        "Utskrift i skala: sidkartan på sida 1 visar stående sidor som stående.",
      ],
    },
  },
  {
    date: "2026-11-12",
    en: {
      add: [
        "First test version online.",
        "Print in scale: the chart in real knitted size, split over several pages to tape together.",
        "Upside-down option for a turned-up brim or folded-down cuff.",
        "Prototype banner with feedback address.",
      ],
    },
    sv: {
      add: [
        "Första testversionen på nätet.",
        "Utskrift i skala: diagrammet i verklig stickad storlek, uppdelat på flera sidor att tejpa ihop.",
        "Upp och ner, för en uppvikt mudd eller nedvikt kant.",
        "Prototypbanner med adress för synpunkter.",
      ],
    },
  },
  {
    date: "2026-10-29",
    en: {
      add: [
        "First prototype: chart from an image, logo or text, sized to your gauge.",
        "Colours reduced to 2-4 yarns, optionally matched to your own yarn colours.",
        "Paint single stitches, undo, stitch view, row help.",
        "Row-by-row instructions, flat or in the round, bottom up or top down; sideways knitting.",
        "Print, PDF and PNG; English and Swedish.",
      ],
    },
    sv: {
      add: [
        "Första prototypen: diagram från bild, logga eller text, anpassat efter din stickfasthet.",
        "Färgerna minskas till 2-4 garner, kan matchas mot dina egna garnfärger.",
        "Måla enskilda maskor, ångra, maskvy, varvhjälp.",
        "Instruktioner varv för varv, fram och tillbaka eller runt, nerifrån eller uppifrån; sidledes stickning.",
        "Utskrift, PDF och PNG; engelska och svenska.",
      ],
    },
  },
]

const KINDS = { add: "changeAdd", fix: "changeFix", remove: "changeRemove" }

export function initChanges() {
  renderChanges()
  document.addEventListener("languageswitch", renderChanges)
}

function renderChanges() {
  const groups = groupByRelease(CHANGES, releases())
  const nodes = groups.flatMap(({ release, changes }) => [
    releaseHeading(release),
    ...changes.map(renderChange),
  ])
  document.getElementById("changes-list").replaceChildren(...nodes)
}

// Newest first; the live build date is the newest release when it is not listed yet
function releases() {
  return LAST_UPDATE > PUBLISHED[0] ? [LAST_UPDATE, ...PUBLISHED] : PUBLISHED
}

// Each change belongs to the first release on or after its date; later ones are unpublished (release null)
function groupByRelease(changes, dates) {
  const groups = []
  for (const change of changes) {
    const release = dates.filter((date) => date >= change.date).at(-1) ?? null
    if (groups.at(-1)?.release !== release) groups.push({ release, changes: [] })
    groups.at(-1).changes.push(change)
  }
  return groups
}

function releaseHeading(release) {
  const heading = document.createElement("h3")
  heading.className = "release"
  if (release === null) {
    heading.textContent = translate("releaseNone")
    return heading
  }
  const latest = release === releases()[0]
  const time = document.createElement("time")
  time.dateTime = release
  time.textContent = release
  heading.append(`${translate(latest ? "releaseLatest" : "releaseOlder")} `, time)
  return heading
}

function renderChange(change) {
  const article = document.createElement("article")
  article.className = "change"
  const heading = document.createElement("h4")
  const time = document.createElement("time")
  time.dateTime = change.date
  time.textContent = change.date
  heading.append(time)
  const list = document.createElement("ul")
  const text = change[getLanguage()] ?? change.en
  for (const [kind, key] of Object.entries(KINDS)) {
    for (const line of text[kind] ?? []) {
      const item = document.createElement("li")
      const label = document.createElement("span")
      label.className = "change-kind"
      label.textContent = `${translate(key)}: `
      item.append(label, line)
      list.append(item)
    }
  }
  article.append(heading, list)
  return article
}
