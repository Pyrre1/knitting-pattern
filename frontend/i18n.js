// UI strings per language. Static text uses data-i18n attributes; dynamic text calls translate().
const STRINGS = {
  en: {
    title: "Knitting Pattern",
    language: "Language",
    image: "Image",
    chooseImage: "Choose image",
    imageLocal: "All processing happens on your device; no image is uploaded.",
    text: "Text",
    textPlaceholder: "Type text",
    font: "Font",
    bold: "Bold",
    swatch: "Swatch (gauge)",
    unit: "Unit",
    width: "Width",
    height: "Height",
    stitches: "Stitches",
    rows: "Rows",
    unitStitches: "stitches",
    unitInch: "inch",
    textSize: "Text size",
    textFix: "Set",
    fixHeight: "height + spacing",
    fixWidth: "width + spacing",
    fixFill: "height + width (fill)",
    letterRows: "Letter height (rows)",
    letterSpacing: "Spacing (stitches)",
    letterSpacingRows: "Spacing (rows)",
    letterStitches: "Letter height (stitches)",
    rotate: "Rotate",
    rotateNone: "no",
    rotateRight: "90° right",
    rotateLeft: "90° left",
    rotateFlip: "upside down (180°)",
    flipHint:
      "Upside down: for a turned-up brim or folded-down cuff. Knit this part with the motif's right side facing the inside (e.g. turn the work inside out), so it reads right once folded.",
    rotateHint:
      "Rotated: the chart is shown as knitted, e.g. text along a scarf. Width is across the knitting.",
    textLayout: "Letters",
    layoutRow: "side by side",
    layoutColumn: "on top of each other",
    linkSize: "Same width and height. Click to set them separately.",
    unlinkSize: "Separate width and height. Click to link them.",
    letterCm: "≈ {cm} cm per letter",
    letterReduced: " (reduced to fit width)",
    finalSize: "Goal size",
    yarns: "Yarns",
    yarnCount: "Number of yarns",
    useYarns: "I know my yarn colours",
    yarnN: "Yarn {n}",
    yarnMore: "More…",
    yarnCountMore: "More yarns",
    yarnMax: "Max (up to 20)…",
    yarnMoreTitle: "More than 4 yarns?",
    yarnMoreWarn:
      "More yarns make each recalculation slower (a second or more on phones). Many colours per row are also hard to knit.",
    yarnMaxTitle: "Up to 20 yarns?",
    yarnMaxWarn: "This unlocks 9 to 20 yarns.",
    yarnMaxSure: "Are you sure? Recalculating may take several seconds on slower devices.",
    yarnMaxHint:
      "Best suited for embroidery, e.g. duplicate stitch (Swiss darning) on finished knitting, rather than knitting all colours in.",
    yarnAuto: "Auto improve",
    yarnAutoFewer: "Use {best} yarns: the rest look unnecessary for this image",
    yarnAutoMore: "Use {best} yarns and fine-tune: the image seems to have more colours than now",
    yarnAutoNone: "No better number of yarns found for this image",
    yarnAutoFineTune: "Fine-tune the colours: a yarn may be a blend of two others and not needed",
    advancedTitle: "Advanced settings",
    advancedHide: "Hide advanced settings",
    fineTune: "Fine-tune colours",
    fineTuneHelp: "Use it when a small part, such as thin text or an outline, got the wrong colour.",
    motifMark: "Mark motif",
    motifMarkStop: "Stop marking",
    motifUndo: "Undo",
    motifRedo: "Redo",
    motifClear: "Clear motif",
    motifToolQuick: "Quick select",
    motifToolBrush: "Brush",
    motifToolEraser: "Eraser",
    motifBrushSize: "Size",
    motifMarkHelp:
      "Quick select: click a part to add it, together with every touching stitch of the same colour; right-click (on a touch screen: hold) removes it. Brush and Eraser: drag over stitches to add or remove them. Ctrl+Z undoes, Ctrl+Y redoes. The rest of the chart is dimmed while you mark. The colours are picked again when you stop marking.",
    motifSplitTitle: "Yarns for the background and the motif",
    motifMapSeparate: "Motif separate",
    motifMapSeparateHelp:
      "Motif separate: the motif and the background each keep their own yarns, so you can change the background yarns without changing the motif.",
    motifMapFocus: "Motif focus",
    motifMapFocusHelp:
      "Motif focus: the motif may also use the background yarns, for more detail in the motif.",
    motifMapAll: "Max detail",
    motifMapAllHelp: "Max detail: every stitch may use any yarn, so the background gets texture.",
    motifSplitMotif: "Motif",
    motifSplitBackground: "Background",
    yarnFlagsTitle: "Choose which yarns to leave out",
    yarnFlagsHelp:
      "This picture may not need these yarns: they are almost the same as another yarn, or show up only where two colours meet. Untick one to leave it out; its stitches get the closest yarn that is left.",
    flagEmpty: "has no stitches",
    flagNear: "looks almost the same as",
    flagBlend: "is only a soft edge between",
    flagAnd: "and",
    yarnLess: "− yarn",
    yarnLessMotif:
      "The motif has only 1 yarn left. Move the slider in Advanced settings to take one from the background.",
    yarnMoreButton: "+ yarn",
    yarnUndo: "Undo yarn change",
    yarnButtonsHint: "Add or remove yarns with − / +, or try Auto improve and go on from there.",
    confirmTitle: "Recalculate the pattern?",
    removeImage: "The image will be removed.",
    removeText: "The text will be removed.",
    losePainted: "Your painted stitches will be lost.",
    cancel: "Cancel",
    continue: "Continue",
    close: "Close",
    aboutTitle: "Prototype under test",
    aboutTest:
      "This is a first prototype under test. If something does not work, anything is unclear or you miss a function, please mail me and I will see if I can solve it.",
    aboutMail: "Feedback:",
    aboutDev: "The site is under development and will later be replaced by the real one at another address.",
    aboutFuture: "New address:",
    bannerText: "This is a prototype.",
    bannerMail: "Please email feedback or suggestions to",
    bannerUpdate: "Last update:",
    menuLabel: "Menu",
    menuPattern: "Pattern",
    menuAbout: "About",
    menuChanges: "Changes",
    menuLiveView: "Live view",
    aboutPageTitle: "About",
    aboutDataTitle: "Your data",
    aboutNoAccount:
      "There is no account and nothing is stored on a server. All calculations happen on your device, and images are never uploaded.",
    aboutNoSave:
      "The pattern page is not saved: if you reload it, the pattern is lost. Print it, save a PDF or PNG, or save it for live view to keep it.",
    saveFileSoon: "Future feature, in development: save the pattern as a file on your own device.",
    aboutStorageTitle: "Saving in the browser",
    aboutStorage:
      "Saving a pattern for live view, or using live view, stores data in this browser (local storage). It may be lost if you clear your browser data.",
    aboutStorageMore: "The data stays on your device and is never sent to us.",
    aboutStorageClear:
      "It uses a little disk space, not memory, so it does not slow down other tabs. You can delete all of it on the Live view page.",
    aboutFiles: "PDF and PNG files are also created on your device; they never pass through a server.",
    aboutPrototypeTitle: "Under development",
    aboutExamplesTitle: "Examples",
    changesTitle: "Changes",
    changesIntro: "What has changed, newest first.",
    releaseLatest: "Last update:",
    releaseOlder: "Update:",
    releaseNone: "Not published yet",
    changeAdd: "Added",
    changeFix: "Fixed",
    changeRemove: "Removed",
    sizeInfo:
      "Estimated size of finished fabric: {stitches} stitches × {rows} rows · {width} × {height} {unit}",
    paletteHint:
      "These are the colours that best match your design. Click Change to pick another yarn colour, or click the colour next to it to restore the matched colour.",
    paintHint: "To paint in missed stitches, pick a letter above and paint on the chart.",
    swapHint: "⇄ (or S) flips stitches to the other yarn.",
    changeColour: "Change",
    paintWith: "Paint with this yarn",
    swapBrush: "Flip stitches to the other yarn (S)",
    restoreBrushTitle: "Restore: puts back the calculated stitches (eraser)",
    paintSize: "Brush size",
    paintFill: "Fill",
    paintFillTitle:
      "Fills the touching stitches of the same colour with the selected letter, or restores them with ↺",
    yarnColour: "Yarn colour",
    imageColour: "Matched colour. Click to restore it",
    selectToPaint: "Select a letter to paint, or ↺ to restore:",
    stitchCount: "{n} stitches",
    knit: "Knit",
    flat: "back and forth",
    round: "in the round",
    startFrom: "Start from",
    bottomUp: "bottom up",
    topDown: "top down",
    rowHelp: "Row help",
    rowHelpTitle: "Shade wrong-side rows",
    stitchView: "Stitch view (preview)",
    stitchViewTitle: "Draws each stitch as a V. Paused while you paint or change a colour.",
    stitchViewTooLarge:
      "This chart is too wide to show stitches clearly, so stitch view is turned off. It works on charts up to about 140 stitches wide.",
    print: "Print / Save PDF",
    savePng: "Save PNG",
    liveView: "Live view",
    livePositionRow: "Row {row} of {rows}",
    livePositionRound: "Round {row} of {rows}",
    liveBack: "Back",
    liveNext: "Next row",
    liveNextPan: "Next",
    liveFollow: "Follow the row when zoomed in",
    liveTap: "Tap to knit",
    liveTapHint: "Tap the big part of the chart for next, the small part for back.",
    liveNextIs: "Next is",
    liveNextIsKnitting: "the side I knit towards",
    liveNextIsRight: "always right",
    liveSetPosition: "Set position",
    liveSetHint: "Tap a row on the chart, or type a row number.",
    liveGoTo: "Go to row",
    liveGo: "Go",
    liveGoToInvalid: "That row is not on the chart.",
    liveRestart: "Start from row 1",
    liveScreenOn: "Screen on",
    liveAwakeTitle: "Keep the screen on?",
    liveAwakeWarn:
      "A screen that stays on uses more battery and, on some screens, can leave a burn-in mark. Turn it off when you take a break.",
    liveViewSettings: "View settings",
    liveOneMarker: "One of them always stays on.",
    liveFrame: "Frame",
    liveFade: "Fade other rows",
    liveStitches: "Stitch view",
    liveStitchesSmall: "The stitches are too small to show. Zoom in to see them.",
    liveZoom: "Zoom",
    liveZoomIn: "Zoom in",
    liveZoomOut: "Zoom out",
    liveZoomFit: "Fit the width",
    liveSave: "Save",
    liveSaveName: "Name",
    liveSaveDevice: "Save on this device",
    liveSaved: "Saved. You find it under Live view in the menu.",
    liveSaveNoName: "Give the pattern a name first.",
    liveSaveFailed:
      "The pattern could not be saved in this browser (storage blocked or full). You can free space by deleting saved patterns under Live view in the menu.",
    savedTitle: "Saved patterns",
    savedIntro:
      "Patterns you saved from live view on this device. They open in live view for knitting and cannot be edited.",
    savedEmpty: "Nothing saved yet. Make a pattern, press Live view below it and choose Save.",
    savedFailed: "The saved patterns could not be read (storage blocked or damaged).",
    savedOpen: "Open",
    savedDelete: "Delete",
    savedBroken: "This saved pattern is damaged and cannot be opened.",
    savedDeleteTitle: "Delete the pattern?",
    savedDeleteAsk: "“{name}” is deleted from this device, along with your place in it.",
    savedDeleteFailed: "It could not be deleted (storage blocked or damaged).",
    savedSize: "This site has stored about {size} kB in this browser.",
    savedClear: "Delete all stored data",
    savedClearTitle: "Delete all stored data?",
    savedClearAsk:
      "Everything this site has stored in this browser is deleted: saved patterns, your place in every pattern, live view settings and the language choice. This cannot be undone.",
    liveAwakeUnsupported:
      "This browser cannot keep the screen on from here. Change the screen timeout in your device settings instead.",
    liveAwakeFailed: "The screen could not be kept on (for example in battery saver mode).",
    liveProgressNote:
      "Your place is kept in this browser and may be lost when the browser or app is closed, its data is cleared or the device is reset. Write down the row number when you take a break.",
    liveStorageFailed:
      "Your place could not be saved in this browser (storage blocked or full). Write down the row number.",
    liveKeys:
      "Keys: Space or Enter = next, Backspace = back, ← → or A / D = along the row (zoomed in), ↑ ↓ or W / S = row up / down.",
    paper: "Paper",
    portrait: "portrait",
    landscape: "landscape",
    pngInfo: "Include info in PNG",
    infoGauge: "Gauge",
    infoGaugeValue: "{stitches} stitches × {rows} rows on {width} × {height} {unit}",
    infoSize: "Size",
    infoSizeValue: "{stitches} stitches × {rows} rows · {width} × {height} {unit}",
    infoLetter: "Letter height",
    infoLetterRows: "{n} rows · ≈ {length} {unit}",
    infoLetterStitches: "{n} stitches · ≈ {length} {unit}",
    infoUpsideDown: "Upside down (hem)",
    infoRotated: "Rotated",
    infoSetup: "Knitting",
    yes: "yes",
    prototype: "(currently just a prototype)",
    createdAt: "This pattern was created at {site}",
    printInstructions: "Include instructions in print",
    printInScale: "Print in scale",
    paperSize: "Paper size",
    pngHint:
      "To print, use Print / Save PDF: it prints faster and sharper, since printers do not treat it as a photo. PNG suits viewing on a phone or iPad.",
    printScale: "Scale %",
    printScaleTitle:
      "100 % = each square is the size of a real stitch. Larger charts are split over several pages to tape together.",
    printScaleCaption: "Chart at {scale} %",
    tileCaption: "{name} · rows {rows} · stitches {stitches} · {scale} %",
    tileOverview:
      "The chart is split over {count} pages. Cut along the chart edge and tape them together like this:",
    printPagesTitle: "Print many pages?",
    printPages: "This print needs about {pages} pages.",
    duplexTip:
      "Tip: without two-sided printing, print the odd pages, turn the stack over and print the even pages. In the print dialog, keep scale at 100 % (Default) so stitches print at the right size.",
    undo: "Undo",
    instructions: "Instructions",
    helpMore: "More info",
    swatchHelp:
      "Knit a test square (swatch) with your yarn and needles, then count its stitches and rows. Knitted stitches are usually wider than they are tall, so this keeps the picture from getting stretched.",
    swatchHelpSize:
      "Do not make the square too small: the bigger it is, the more accurate. Most common is to count the stitches and rows inside 10 × 10 cm (4 × 4 inch). You can also enter any size, e.g. measure how many cm 30 stitches make, which is even more accurate.",
    yarnsHelp:
      "How many colours you knit with. Fewer is easier to knit; more keeps more detail. You can change it later under the chart.",
    yarnsHelpOwn:
      "Tick “I know my yarn colours” to match the colours with yarns you already have or plan to buy.",
    textHelp:
      "Only fonts that most computers and phones already have are listed. No fonts are downloaded, to keep the app light. Want another font? Write the text in that font in another program, take a screenshot and upload it as an image.",
    imageHelp:
      "Logos and drawings with a few clear colours work best. Photos work too, but need more yarns and lose detail.",
    textSizeHelp:
      "Letter height: how many rows tall each letter is. Spacing: empty stitches between letters. Fill: the letters are spread over the whole width.",
    finalSizeHelp:
      "How wide the finished piece should be. The height follows from the picture. Rotate: for knitting sideways, e.g. text along a scarf, or upside down for a folded brim or cuff.",
    fineTuneShort: "May take a few seconds.",
    motifMarkShort:
      "Give the main part of the picture its own yarns, e.g. a pet or a flower when the background has a lot going on. May take a few seconds.",
    motifSplitHelp: "The slider moves yarns between the background and the motif.",
    paintHelp:
      "Keys 1–9 or A–T pick a yarn, Esc stops painting. Brush size paints a square of 1, 3 or 5 stitches. Fill paints all stitches of the same colour that touch at the sides (not only at a corner). ↺, or right-click (on touch: press and hold), puts back the calculated stitches. Ctrl+Z undoes.",
    knitHelp:
      "Knit back and forth: you turn the work after each row. In the round: you knit in a circle without turning.",
    startFromHelp: "Start from: the direction you knit, from where you cast on to where you finish.",
    rowHelpHelp:
      "Row help: shades the rows you knit from the back (wrong side), so you can see where to read the chart the other way.",
    stitchViewHelp:
      "Stitch view: draws each stitch as a V, like real knitting. With it on, print preview and changes take longer.",
  },
  sv: {
    title: "Stickmönster",
    language: "Språk",
    image: "Bild",
    chooseImage: "Välj bild",
    imageLocal: "All bearbetning sker på din enhet; ingen bild laddas upp.",
    text: "Text",
    textPlaceholder: "Skriv text",
    font: "Typsnitt",
    bold: "Fet",
    swatch: "Provlapp (stickfasthet)",
    unit: "Enhet",
    width: "Bredd",
    height: "Höjd",
    stitches: "Maskor",
    rows: "Varv",
    unitStitches: "maskor",
    unitInch: "tum",
    textSize: "Textstorlek",
    textFix: "Ange",
    fixHeight: "höjd + mellanrum",
    fixWidth: "bredd + mellanrum",
    fixFill: "höjd + bredd (fyll ut)",
    letterRows: "Bokstavshöjd (varv)",
    letterSpacing: "Mellanrum (maskor)",
    letterSpacingRows: "Mellanrum (varv)",
    letterStitches: "Bokstavshöjd (maskor)",
    rotate: "Rotera",
    rotateNone: "nej",
    rotateRight: "90° höger",
    rotateLeft: "90° vänster",
    rotateFlip: "upp och ner (180°)",
    flipHint:
      "Upp och ner: för en uppvikt mudd eller nedvikt kant. Sticka den delen med mönstrets rätsida inåt (t.ex. vänd arbetet ut och in), så blir mönstret rättvänt när kanten viks.",
    rotateHint:
      "Roterat: diagrammet visas som det stickas, t.ex. text längs en halsduk. Bredd är tvärs över stickningen.",
    textLayout: "Bokstäver",
    layoutRow: "bredvid varandra",
    layoutColumn: "ovanpå varandra",
    linkSize: "Samma bredd och höjd. Klicka för att ange dem var för sig.",
    unlinkSize: "Bredd och höjd var för sig. Klicka för att koppla ihop dem.",
    letterCm: "≈ {cm} cm per bokstav",
    letterReduced: " (minskad för att få plats i bredden)",
    finalSize: "Önskad storlek",
    yarns: "Garn",
    yarnCount: "Antal garner",
    useYarns: "Jag vet mina garnfärger",
    yarnN: "Garn {n}",
    yarnMore: "Fler…",
    yarnCountMore: "Fler garner",
    yarnMax: "Max (upp till 20)…",
    yarnMoreTitle: "Fler än 4 garner?",
    yarnMoreWarn:
      "Fler garner gör varje omräkning långsammare (en sekund eller mer på mobilen). Många färger per varv är också svårt att sticka.",
    yarnMaxTitle: "Upp till 20 garner?",
    yarnMaxWarn: "Det här låser upp 9 till 20 garner.",
    yarnMaxSure: "Är du säker? Omräkningen kan ta flera sekunder på långsammare enheter.",
    yarnMaxHint:
      "Passar bäst för broderi, t.ex. maskstygn på färdig stickning, snarare än att sticka in alla färger.",
    yarnAuto: "Förbättra automatiskt",
    yarnAutoFewer: "Använd {best} garner: resten verkar onödiga för den här bilden",
    yarnAutoMore: "Använd {best} garner och finjustera: bilden verkar ha fler färger än nu",
    yarnAutoNone: "Inget bättre antal garner hittades för den här bilden",
    yarnAutoFineTune: "Finjustera färgerna: ett garn kan vara en blandning av två andra och inte behövas",
    advancedTitle: "Avancerade inställningar",
    advancedHide: "Dölj avancerade inställningar",
    fineTune: "Finjustera färger",
    fineTuneHelp: "Använd det när en liten del, t.ex. tunn text eller en kontur, fick fel färg.",
    motifMark: "Markera motiv",
    motifMarkStop: "Sluta markera",
    motifUndo: "Ångra",
    motifRedo: "Gör om",
    motifClear: "Rensa motiv",
    motifToolQuick: "Snabbval",
    motifToolBrush: "Pensel",
    motifToolEraser: "Suddgummi",
    motifBrushSize: "Storlek",
    motifMarkHelp:
      "Snabbval: klicka på en del för att lägga till den, tillsammans med alla maskor i samma färg som rör vid den; högerklicka (pekskärm: håll kvar) för att ta bort den. Pensel och suddgummi: dra över maskor för att lägga till eller ta bort dem. Ctrl+Z ångrar, Ctrl+Y gör om. Resten av diagrammet tonas ner medan du markerar. Färgerna väljs om när du slutar markera.",
    motifSplitTitle: "Garner till bakgrunden och motivet",
    motifMapSeparate: "Separat motiv",
    motifMapSeparateHelp:
      "Separat motiv: motivet och bakgrunden har var sina garner, så du kan byta bakgrundens garner utan att motivet ändras.",
    motifMapFocus: "Fokus på motivet",
    motifMapFocusHelp:
      "Fokus på motivet: motivet får också använda bakgrundens garner, för fler detaljer i motivet.",
    motifMapAll: "Max detaljer",
    motifMapAllHelp:
      "Max detaljer: varje maska får använda vilket garn som helst, så bakgrunden får struktur.",
    motifSplitMotif: "Motiv",
    motifSplitBackground: "Bakgrund",
    yarnFlagsTitle: "Välj vilka garner som ska bort",
    yarnFlagsHelp:
      "Bilden behöver kanske inte de här garnerna: de är nästan likadana som ett annat garn, eller syns bara där två färger möts. Bocka ur ett för att ta bort det; dess maskor får det närmaste garnet som är kvar.",
    flagEmpty: "har inga maskor",
    flagNear: "ser nästan likadant ut som",
    flagBlend: "är bara en mjuk kant mellan",
    flagAnd: "och",
    yarnLess: "− garn",
    yarnLessMotif:
      "Motivet har bara 1 garn kvar. Flytta reglaget i Avancerade inställningar för att ta ett från bakgrunden.",
    yarnMoreButton: "+ garn",
    yarnUndo: "Ångra garnändring",
    yarnButtonsHint:
      "Lägg till eller ta bort garner med − / +, eller prova Förbättra automatiskt och gå vidare därifrån.",
    confirmTitle: "Räkna om mönstret?",
    removeImage: "Bilden tas bort.",
    removeText: "Texten tas bort.",
    losePainted: "Dina målade maskor försvinner.",
    cancel: "Avbryt",
    continue: "Fortsätt",
    close: "Stäng",
    aboutTitle: "Prototyp under test",
    aboutTest:
      "Det här är en första prototyp under test. Om något inte fungerar, är otydligt eller om du saknar en funktion - mejla mig så ser jag om jag kan lösa det.",
    aboutMail: "Synpunkter:",
    aboutDev: "Sidan är under utveckling och ersätts senare av den riktiga sidan på en annan adress.",
    aboutFuture: "Ny adress:",
    bannerText: "Detta är en prototyp.",
    bannerMail: "Mejla gärna synpunkter eller förslag till",
    bannerUpdate: "Senast uppdaterad:",
    menuLabel: "Meny",
    menuPattern: "Mönster",
    menuAbout: "Om",
    menuChanges: "Ändringar",
    menuLiveView: "Liveläge",
    aboutPageTitle: "Om",
    aboutDataTitle: "Dina uppgifter",
    aboutNoAccount:
      "Det finns inget konto och inget sparas på någon server. Alla beräkningar görs på din enhet och bilder laddas aldrig upp.",
    aboutNoSave:
      "Mönstersidan sparas inte: laddar du om den försvinner mönstret. Skriv ut det, spara som PDF eller PNG, eller spara det för liveläget för att behålla det.",
    saveFileSoon: "Framtida funktion, under utveckling: spara mönstret som en fil på din egen enhet.",
    aboutStorageTitle: "Spara i webbläsaren",
    aboutStorage:
      "När du sparar ett mönster för liveläget, eller använder liveläget, lagras data i den här webbläsaren (local storage). Den kan försvinna om du rensar webbläsarens data.",
    aboutStorageMore: "Datan stannar på din enhet och skickas aldrig till oss.",
    aboutStorageClear:
      "Den tar lite diskutrymme, inte arbetsminne, så den gör inte andra flikar långsammare. Du kan ta bort allt på sidan Liveläge.",
    aboutFiles: "PDF- och PNG-filer skapas också på din enhet; de går aldrig via någon server.",
    aboutPrototypeTitle: "Under utveckling",
    aboutExamplesTitle: "Exempel",
    changesTitle: "Ändringar",
    changesIntro: "Vad som har ändrats, nyast först.",
    releaseLatest: "Senast uppdaterad:",
    releaseOlder: "Uppdatering:",
    releaseNone: "Inte publicerat än",
    changeAdd: "Nytt",
    changeFix: "Rättat",
    changeRemove: "Borttaget",
    sizeInfo:
      "Beräknad storlek på färdigt projekt: {stitches} maskor × {rows} varv · {width} × {height} {unit}",
    paletteHint:
      "Det här är färgerna som bäst matchar din design. Klicka på Byt för att välja en annan garnfärg, eller på färgen bredvid för att återställa den matchade färgen.",
    paintHint: "Fyll i missade maskor: välj en bokstav ovan och måla i diagrammet.",
    swapHint: "⇄ (eller S) byter maskor till det andra garnet.",
    changeColour: "Byt",
    paintWith: "Måla med det här garnet",
    swapBrush: "Byt maskor till det andra garnet (S)",
    restoreBrushTitle: "Återställ: sätter tillbaka de beräknade maskorna (suddgummi)",
    paintSize: "Penselstorlek",
    paintFill: "Fyll",
    paintFillTitle:
      "Fyller maskorna av samma färg som ligger intill med vald bokstav, eller återställer dem med ↺",
    yarnColour: "Garnfärg",
    imageColour: "Matchad färg. Klicka för att återställa den",
    selectToPaint: "Välj en bokstav att måla med, eller ↺ för att återställa:",
    stitchCount: "{n} maskor",
    knit: "Sticka",
    flat: "fram och tillbaka",
    round: "runt",
    startFrom: "Börja",
    bottomUp: "nerifrån och upp",
    topDown: "uppifrån och ner",
    rowHelp: "Varvhjälp",
    rowHelpTitle: "Skugga avigvarven",
    stitchView: "Maskvy (förhandsvisning)",
    stitchViewTitle: "Ritar varje maska som ett V. Pausas medan du målar eller byter färg.",
    stitchViewTooLarge:
      "Diagrammet är för brett för att visa maskor tydligt, så maskvyn är avstängd. Den fungerar på diagram upp till cirka 140 maskor breda.",
    print: "Skriv ut / Spara PDF",
    savePng: "Spara PNG",
    liveView: "Liveläge",
    livePositionRow: "Varv {row} av {rows}",
    livePositionRound: "Varv {row} av {rows}",
    liveBack: "Tillbaka",
    liveNext: "Nästa varv",
    liveNextPan: "Nästa",
    liveFollow: "Följ varvet när du zoomat in",
    liveTap: "Tryck för att sticka",
    liveTapHint: "Tryck på den stora delen av diagrammet för nästa, den lilla för tillbaka.",
    liveNextIs: "Nästa är",
    liveNextIsKnitting: "sidan jag stickar mot",
    liveNextIsRight: "alltid höger",
    liveSetPosition: "Ändra position",
    liveSetHint: "Tryck på ett varv i diagrammet, eller skriv ett varvnummer.",
    liveGoTo: "Gå till varv",
    liveGo: "Gå",
    liveGoToInvalid: "Det varvet finns inte i diagrammet.",
    liveRestart: "Börja om från varv 1",
    liveScreenOn: "Skärm på",
    liveAwakeTitle: "Hålla skärmen tänd?",
    liveAwakeWarn:
      "En skärm som är tänd drar mer batteri och kan på vissa skärmar ge inbränning. Stäng av när du tar en paus.",
    liveViewSettings: "Visning",
    liveOneMarker: "En av dem är alltid på.",
    liveFrame: "Ram",
    liveFade: "Tona ut andra varv",
    liveStitches: "Maskvy",
    liveStitchesSmall: "Maskorna är för små för att visas. Zooma in för att se dem.",
    liveZoom: "Zoom",
    liveZoomIn: "Zooma in",
    liveZoomOut: "Zooma ut",
    liveZoomFit: "Anpassa till bredden",
    liveSave: "Spara",
    liveSaveName: "Namn",
    liveSaveDevice: "Spara på den här enheten",
    liveSaved: "Sparat. Du hittar det under Liveläge i menyn.",
    liveSaveNoName: "Ge mönstret ett namn först.",
    liveSaveFailed:
      "Mönstret kunde inte sparas i den här webbläsaren (lagring blockerad eller full). Du kan frigöra plats genom att ta bort sparade mönster under Liveläge i menyn.",
    savedTitle: "Sparade mönster",
    savedIntro:
      "Mönster du har sparat från liveläget på den här enheten. De öppnas i liveläget för stickning och kan inte redigeras.",
    savedEmpty: "Inget sparat än. Gör ett mönster, tryck på Liveläge under det och välj Spara.",
    savedFailed: "De sparade mönstren kunde inte läsas (lagring blockerad eller skadad).",
    savedOpen: "Öppna",
    savedDelete: "Ta bort",
    savedBroken: "Det här sparade mönstret är skadat och kan inte öppnas.",
    savedDeleteTitle: "Ta bort mönstret?",
    savedDeleteAsk: "”{name}” tas bort från den här enheten, tillsammans med var du är i det.",
    savedDeleteFailed: "Det gick inte att ta bort (lagring blockerad eller skadad).",
    savedSize: "Den här sidan har lagrat ungefär {size} kB i den här webbläsaren.",
    savedClear: "Ta bort all lagrad data",
    savedClearTitle: "Ta bort all lagrad data?",
    savedClearAsk:
      "Allt som den här sidan har lagrat i webbläsaren tas bort: sparade mönster, var du är i varje mönster, livelägets inställningar och språkvalet. Det går inte att ångra.",
    liveAwakeUnsupported:
      "Den här webbläsaren kan inte hålla skärmen tänd härifrån. Ändra skärmens tidsgräns i enhetens inställningar i stället.",
    liveAwakeFailed: "Skärmen kunde inte hållas tänd (till exempel i batterisparläge).",
    liveProgressNote:
      "Var du är sparas i den här webbläsaren och kan försvinna när webbläsaren eller appen stängs, dess data rensas eller enheten återställs. Skriv upp varvnumret när du tar en paus.",
    liveStorageFailed:
      "Var du är kunde inte sparas i den här webbläsaren (lagring blockerad eller full). Skriv upp varvnumret.",
    liveKeys:
      "Tangenter: mellanslag eller Enter = nästa, Backsteg = tillbaka, ← → eller A / D = längs varvet (inzoomat), ↑ ↓ eller W / S = varv upp / ner.",
    paper: "Papper",
    portrait: "stående",
    landscape: "liggande",
    pngInfo: "Ta med info i PNG",
    infoGauge: "Stickfasthet",
    infoGaugeValue: "{stitches} maskor × {rows} varv på {width} × {height} {unit}",
    infoSize: "Storlek",
    infoSizeValue: "{stitches} maskor × {rows} varv · {width} × {height} {unit}",
    infoLetter: "Bokstavshöjd",
    infoLetterRows: "{n} varv · ≈ {length} {unit}",
    infoLetterStitches: "{n} maskor · ≈ {length} {unit}",
    infoUpsideDown: "Upp och ner (kant)",
    infoRotated: "Roterad",
    infoSetup: "Stickning",
    yes: "ja",
    prototype: "(för närvarande bara en prototyp)",
    createdAt: "Mönstret är skapat på {site}",
    printInstructions: "Ta med instruktioner i utskrift",
    printInScale: "Skriv ut i skala",
    paperSize: "Pappersstorlek",
    pngHint:
      "För utskrift, använd Skriv ut / Spara PDF: det skrivs ut snabbare och skarpare, eftersom skrivare inte behandlar det som ett foto. PNG passar för att titta på i mobil eller iPad.",
    printScale: "Skala %",
    printScaleTitle:
      "100 % = varje ruta är lika stor som en riktig maska. Större diagram delas upp på flera sidor att tejpa ihop.",
    printScaleCaption: "Diagram i {scale} %",
    tileCaption: "{name} · varv {rows} · maskor {stitches} · {scale} %",
    tileOverview:
      "Diagrammet är uppdelat på {count} sidor. Klipp längs diagramkanten och tejpa ihop dem så här:",
    printPagesTitle: "Skriva ut många sidor?",
    printPages: "Utskriften blir ungefär {pages} sidor.",
    duplexTip:
      "Tips: utan dubbelsidig utskrift, skriv ut udda sidor, vänd bunten och skriv ut jämna sidor. Behåll skala 100 % (Standard) i utskriftsdialogen så att maskorna blir rätt storlek.",
    undo: "Ångra",
    instructions: "Instruktioner",
    helpMore: "Mer info",
    swatchHelp:
      "Sticka en provlapp med ditt garn och dina stickor och räkna dess maskor och varv. Stickade maskor är oftast bredare än de är höga, så det här gör att bilden inte blir utdragen.",
    swatchHelpSize:
      "Gör inte provlappen för liten: ju större den är, desto noggrannare. Vanligast är att räkna maskor och varv inom 10 × 10 cm (4 × 4 tum). Du kan också ange vilken storlek som helst, t.ex. mäta hur många cm 30 maskor blir, vilket är ännu noggrannare.",
    yarnsHelp:
      "Hur många färger du stickar med. Färre är lättare att sticka; fler behåller mer detaljer. Du kan ändra det senare under diagrammet.",
    yarnsHelpOwn:
      "Kryssa i ”Jag vet mina garnfärger” för att matcha färgerna med garner du redan har eller tänker köpa.",
    textHelp:
      "Bara typsnitt som de flesta datorer och telefoner redan har finns i listan. Inga typsnitt laddas ner, så att appen är lätt. Vill du ha ett annat typsnitt? Skriv texten i det typsnittet i ett annat program, ta en skärmbild och ladda upp den som bild.",
    imageHelp:
      "Logotyper och teckningar med några få tydliga färger fungerar bäst. Foton fungerar också, men behöver fler garner och tappar detaljer.",
    textSizeHelp:
      "Bokstavshöjd: hur många varv hög varje bokstav är. Mellanrum: tomma maskor mellan bokstäverna. Fyll ut: bokstäverna sprids ut över hela bredden.",
    finalSizeHelp:
      "Hur bred den färdiga delen ska vara. Höjden följer av bilden. Rotera: för att sticka på tvären, t.ex. text längs en halsduk, eller upp och ner för en uppvikt mudd eller krage.",
    fineTuneShort: "Kan ta några sekunder.",
    motifMarkShort:
      "Ge huvuddelen av bilden egna garner, t.ex. ett husdjur eller en blomma när bakgrunden har mycket som händer. Kan ta några sekunder.",
    motifSplitHelp: "Reglaget flyttar garner mellan bakgrunden och motivet.",
    paintHelp:
      "Tangenterna 1–9 eller A–T väljer garn, Esc slutar måla. Penselstorlek målar en kvadrat på 1, 3 eller 5 maskor. Fyll målar alla maskor av samma färg som ligger kant i kant (inte bara hörn mot hörn). ↺, eller högerklick (pekskärm: håll kvar), sätter tillbaka de beräknade maskorna. Ctrl+Z ångrar.",
    knitHelp:
      "Sticka fram och tillbaka: du vänder arbetet efter varje varv. Runt: du stickar i en cirkel utan att vända.",
    startFromHelp: "Börja: åt vilket håll du stickar, från där du lägger upp till där du avslutar.",
    rowHelpHelp:
      "Varvhjälp: skuggar varven du stickar från baksidan (avigsidan), så du ser var diagrammet ska läsas åt andra hållet.",
    stitchViewHelp:
      "Maskvy: ritar varje maska som ett V, som riktig stickning. När den är på tar förhandsvisning för utskrift och ändringar längre tid.",
  },
}

// formatInstruction terms; English is also core's default
const INSTRUCTION_TERMS = {
  en: {
    row: "Row",
    round: "Round",
    sides: { RS: "RS", WS: "WS" },
    shortSides: { RS: "RS", WS: "WS" },
    arrows: { rtl: "read chart right → left", ltr: "read chart left → right" },
  },
  sv: {
    row: "Varv",
    round: "Varv",
    sides: { RS: "rät", WS: "avig" },
    shortSides: { RS: "r", WS: "a" },
    arrows: { rtl: "läs diagrammet höger → vänster", ltr: "läs diagrammet vänster → höger" },
  },
}

// Known core errors; anything else is shown as thrown
const ERRORS = {
  en: [
    [/^background area is empty$/, "the whole picture is marked as motif: leave some background unmarked"],
  ],
  sv: [
    [/^background area is empty$/, "hela bilden är markerad som motiv: lämna en del av bakgrunden omarkerad"],
    [/^text has no visible letters$/, "texten har inga synliga bokstäver"],
    [/^text is (\d+) stitches wide, more than (\d+)$/, "texten är $1 maskor bred, mer än $2"],
    [/^text does not fit (\d+) stitches$/, "texten får inte plats på $1 maskor"],
    [
      /^Grid \((\d+)x(\d+)\) is larger than image \((\d+)x(\d+)\)$/,
      "mönstret ($1×$2) är större än bilden ($3×$4)",
    ],
    [/^width and height must be positive numbers$/, "bredd och höjd måste vara positiva tal"],
    [/^stitches and rows must be greater than 0$/, "maskor och varv måste vara större än 0"],
    [/^Width must be greater than 0$/, "bredden måste vara större än 0"],
    [/^need at least as many yarns as source colours$/, "det behövs minst lika många garner som färger"],
  ],
}

const STORAGE_KEY = "language"
export const LANGUAGES = Object.keys(STRINGS)

let language = initialLanguage()

// Saved choice first, then the browser language, then English
function initialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (STRINGS[saved]) return saved
  } catch {
    // storage blocked (e.g. private mode): use the browser language
  }
  const preferred = (navigator.languages ?? [navigator.language])
    .map((tag) => tag.slice(0, 2).toLowerCase())
    .find((code) => STRINGS[code])
  return preferred ?? "en"
}

export function getLanguage() {
  return language
}

export function setLanguage(code) {
  language = code
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    // storage blocked (e.g. private mode): the choice lasts this visit only
  }
  translatePage()
  // For text built in code (e.g. the changes list)
  document.dispatchEvent(new Event("languageswitch"))
}

export function translate(key, values = {}) {
  const text = STRINGS[language][key] ?? STRINGS.en[key]
  return text.replace(/\{(\w+)\}/g, (_, name) => values[name])
}

export function instructionTerms() {
  return INSTRUCTION_TERMS[language]
}

export function translateError(message) {
  for (const [pattern, translation] of ERRORS[language] ?? []) {
    if (pattern.test(message)) return message.replace(pattern, translation)
  }
  return message
}

export function formatNumber(value, decimals) {
  return value.toLocaleString(language, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

export function translatePage() {
  document.documentElement.lang = language
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translate(element.dataset.i18n)
  })
  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    element.title = translate(element.dataset.i18nTitle)
  })
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel))
  })
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = translate(element.dataset.i18nPlaceholder)
  })
}
