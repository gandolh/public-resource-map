import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LocalStorage } from "./LocalStorage";

/**
 * Romanian leads because the audience is residents; English exists so the POC
 * can be demoed to someone who does not read Romanian.
 *
 * No translation framework. The two things a framework would actually be
 * needed for — Romanian's three plural forms (including the "de" form above
 * nineteen: *20 de evenimente*) and date formatting in Europe/Bucharest — are
 * already in the platform as `Intl.PluralRules` and `Intl.DateTimeFormat`.
 * Adding i18next to reach them would be a dependency for a lookup table.
 */
export type Lang = "ro" | "en";

export const LANGS: Lang[] = ["ro", "en"];
const STORAGE_KEY = "civicmap-lang";

/** Every user-facing date is a Bucharest date, whatever the visitor's clock says. */
export const APP_TZ = "Europe/Bucharest";

type Dict = Record<string, string>;

const ro: Dict = {
  brand: "CivicMap",
  "nav.map": "Hartă",
  "nav.whatsOn": "Ce se întâmplă",
  "nav.account": "Cont",
  "nav.login": "Autentificare",
  "nav.register": "Cont nou",
  "nav.settings": "Setări cont",
  "nav.signOut": "Ieșire",
  "nav.menu": "Meniu",

  "auth.loginTitle": "Autentificare",
  "auth.loginLead": "Intră în contul tău CivicMap.",
  "auth.username": "Nume de utilizator",
  "auth.password": "Parolă",
  "auth.passwordHint": "Cel puțin {n} caractere.",
  "auth.submitLogin": "Intră",
  "auth.or": "sau",
  "auth.withWard": "Intră cu Ward",
  "auth.noAccount": "Nu ai cont?",
  "auth.registerLink": "Creează unul",
  "auth.registerTitle": "Cont nou",
  "auth.registerLead": "Un nume și o parolă. Fără e-mail. CivicMap nu îți cere adresa.",
  "auth.submitRegister": "Creează contul",
  "auth.haveAccount": "Ai deja cont?",
  "auth.loginLink": "Intră",
  "auth.mailNote":
    "E-mailurile de notificare vin doar prin Ward. Poți lega un cont Ward din setări; altfel notificările apar doar la clopoțel.",

  "authError.invalid_credentials": "Nume sau parolă greșite.",
  "authError.too_many_attempts": "Prea multe încercări. Mai încearcă peste {seconds} s.",
  "authError.invalid_username": "Numele nu poate fi gol și nu poate avea spații neobișnuite sau caractere invizibile.",
  "authError.password_too_short": "Parola are nevoie de cel puțin 8 caractere.",
  "authError.password_too_long": "Parola e prea lungă.",
  "authError.username_taken": "Numele e deja luat.",
  "authError.network": "CivicMap nu răspunde. Verifică conexiunea și încearcă din nou.",
  "authError.access_denied": "Ward nu te-a lăsat să intri aici. Cere acces administratorului.",
  "authError.ward_unavailable": "Ward nu răspunde. Intră cu parola ta CivicMap.",
  "authError.ward_misconfigured": "Intrarea cu Ward nu merge acum. Intră cu parola ta CivicMap.",
  "authError.ward_session_ended": "Sesiunea ta Ward s-a încheiat. Intră din nou.",
  "authError.invalid_callback": "Intrarea prin Ward nu s-a încheiat. Încearcă din nou.",
  "authError.already_linked": "Contul tău are deja un cont Ward legat.",
  "authError.ward_account_in_use": "Acel cont Ward e legat de alt cont CivicMap.",
  "authError.ward_account_mismatch": "Ward a confirmat alt cont decât cel legat.",
  "authError.not_linked": "Nu e niciun cont Ward legat.",
  "authError.no_local_password": "Pune întâi o parolă CivicMap, altfel n-ai mai putea intra.",
  "authError.reauthentication_required": "Ca să pui o parolă, confirmă întâi cu Ward.",
  "authError.unauthorized": "Sesiunea s-a încheiat. Intră din nou.",
  "authError.unknown": "Ceva n-a mers. Încearcă din nou.",

  "settings.title": "Setări cont",
  "settings.signedInAs": "Conectat ca {name}",
  "settings.signInTitle": "Intră ca să îți vezi setările",
  "settings.signInBody": "Parola, contul Ward legat și e-mailurile se schimbă de aici.",
  "settings.usernameTitle": "Nume de utilizator",
  "settings.usernameLead": "Numele cu care intri. Favoritele și notificările rămân la tine, și după ce îl schimbi.",
  "settings.usernameLabel": "Nume",
  "settings.usernameSave": "Schimbă numele",
  "settings.usernameChanged": "Numele a fost schimbat.",
  "settings.usernameSame": "Acesta e deja numele tău.",
  "settings.wrongPassword": "Parola nu e cea bună.",
  "settings.linkPasswordHint": "Scrie parola CivicMap ca să legi un cont Ward.",
  "settings.unlinkPasswordHint": "Scrie parola CivicMap ca să dezlegi contul Ward.",
  "settings.passwordTitle": "Parolă",
  "settings.passwordLead": "Parola cu care intri în CivicMap. Schimbând-o, celelalte sesiuni se închid.",
  "settings.noPasswordLead":
    "Contul tău nu are încă parolă CivicMap, deci intri doar cu Ward. Pune una ca să poți intra și când Ward nu răspunde.",
  "settings.currentPassword": "Parola actuală",
  "settings.newPassword": "Parola nouă",
  "settings.changePassword": "Schimbă parola",
  "settings.setPassword": "Pune parola",
  "settings.passwordChanged": "Parola a fost schimbată. Celelalte sesiuni s-au închis.",
  "settings.passwordSet": "Parola e pusă. Acum poți intra și fără Ward.",
  "settings.reauthenticate": "Confirmă cu Ward",
  "settings.reauthenticated": "Confirmat. Pune parola acum.",
  "settings.wardTitle": "Ward",
  "settings.wardOff": "Intrarea cu Ward nu e pornită aici.",
  "settings.wardLinkedLead": "Contul tău Ward e legat. Poți intra și cu „Intră cu Ward”.",
  "settings.wardUnlinkedLead": "Leagă un cont Ward ca să poți intra cu el și să primești e-mailuri de notificare.",
  "settings.link": "Leagă contul Ward",
  "settings.unlink": "Dezleagă contul Ward",
  "settings.unlinkNeedsPassword": "Pune întâi o parolă CivicMap, altfel după dezlegare n-ai mai putea intra.",
  "settings.linked": "Contul Ward a fost legat.",
  "settings.unlinked": "Contul Ward a fost dezlegat.",
  "settings.mailTitle": "E-mailuri",
  "settings.mailLinked": "Primești e-mailuri de notificare prin Ward, la adresa confirmată acolo.",
  "settings.mailLocalOnly":
    "Contul tău nu are Ward legat, așa că nu primești e-mailuri. Notificările apar doar la clopoțel. CivicMap nu păstrează adrese de e-mail.",
  "settings.signOutTitle": "Ieșire",
  "settings.signOut": "Ieși",
  "settings.signOutWard": "Ieși și din Ward",

  "city.label": "Oraș",
  "city.change": "Schimbă orașul",

  "search.placeholder": "Caută un loc",
  "search.clear": "Șterge căutarea",
  "search.noMatch": "Niciun loc nu se potrivește cu „{q}”",

  "filters.title": "Categorii",
  "filters.all": "Toate",
  "filters.clear": "Șterge filtrele",
  "filters.remove": "Scoate filtrul {filter}",
  "state.widenArea": "Fără zona desenată: {places}.",
  "state.widenSearch": "Fără căutare: {places}.",
  "lens.bannerToday": "Doar locuri cu program azi: {places}",
  "lens.bannerWeekend": "Doar locuri cu program în weekend: {places}",
  "lens.showAll": "Arată tot",
  "map.attribution": "Sursele hărții",
  "filters.more": "+{n}",
  "filters.showLess": "Mai puține",
  "filters.titleCount": "Categorii, {n} active",
  "filters.moreLabel": "Încă {n} categorii",
  "lens.chip": "Când: {lens}",
  "place.expand": "Extinde detaliile locului",
  "place.collapse": "Restrânge",
  "area.draw": "Desenează o zonă",
  "area.tool": "Cum desenezi",
  "area.freehand": "Liber",
  "area.polygon": "Poligon",
  "area.hintFreehand": "Încercuiește zona. Ține apăsat și trage.",
  "area.hintPolygon": "Atinge harta ca să pui colțurile, apoi Gata.",
  "area.undo": "Înapoi",
  "area.done": "Gata",
  "area.cancel": "Anulează",
  "area.redraw": "Redesenează",
  "area.chip": "Zona desenată",
  "area.remove": "Scoate zona desenată",
  "area.zeroTitle": "Niciun loc în zona desenată",
  "area.cleared": "Zona desenată a fost ștearsă, pentru că era în alt oraș.",
  "count.inArea_one": "{n} loc în zonă",
  "count.inArea_few": "{n} locuri în zonă",
  "count.inArea_other": "{n} de locuri în zonă",

  "lens.label": "Când",
  "lens.today": "Azi",
  "lens.weekend": "Weekend",
  "lens.all": "Oricând",

  "count.places_one": "{n} loc",
  "count.places_few": "{n} locuri",
  "count.places_other": "{n} de locuri",
  "count.events_one": "{n} eveniment",
  "count.events_few": "{n} evenimente",
  "count.events_other": "{n} de evenimente",
  "count.withEvents_one": "{n} cu program",
  "count.withEvents_few": "{n} cu program",
  "count.withEvents_other": "{n} cu program",

  "place.address": "Adresă",
  "place.hours": "Program",
  "place.phone": "Telefon",
  "place.website": "Site",
  "place.source": "Sursă",
  "place.sourceOsm": "OpenStreetMap",
  "place.sourceVenue": "Din calendarul organizatorului",
  "place.whatsOnHere": "Ce se întâmplă aici",
  "place.directions": "Indicații",
  "place.share": "Copiază linkul",
  "place.shared": "Link copiat",
  "place.shareManual": "Copiază linkul manual",
  "place.shareManualBody": "Browserul a blocat clipboardul. Linkul e selectat. Copiază-l de aici.",
  "place.close": "Închide panoul",
  "place.showAll": "Vezi toate {n}",
  "place.showLess": "Arată mai puține",
  "place.openFull": "Deschide pagina locului",
  "place.backToMap": "Înapoi la hartă",
  "place.onMap": "Vezi pe hartă",

  "place.noEvents": "Nimic programat aici",
  "place.noEventsBody": "Locul rămâne pe hartă. Evenimentele sunt rare și apar doar când le publică organizatorul.",
  "place.noEventsLens": "Nimic {lens} aici",
  "place.noEventsLensBody": "Încearcă „Oricând” ca să vezi tot ce urmează.",

  "event.free": "Intrare liberă",
  "event.tickets": "Bilete",
  "event.noTicketLink": "Fără link de bilete",
  "event.source": "Sursa:",
  "nav.aboutData": "Despre date",
  "nav.archive": "Arhivă",
  "archive.title": "Arhivă",
  "archive.subtitle": "Ce s-a întâmplat la locurile publice, și unde.",
  "archive.mine": "Evenimentele mele",
  "archive.city": "Tot din {city}",
  "archive.mineSignIn": "Intră ca să-ți vezi istoricul",
  "archive.mineSignInBody":
    "Aici apar evenimentele salvate și cele de la locurile pe care le urmărești, după ce au trecut.",
  "archive.mineEmpty": "Încă nimic în istoricul tău",
  "archive.mineEmptyBody": "Salvează evenimente sau urmărește locuri. După ce trec, apar aici.",
  "archive.cityEmpty": "Niciun eveniment trecut înregistrat în {city}",
  "archive.cityEmptyBody": "Evenimentele apar aici după ce s-au încheiat.",
  "archive.more": "Mai multe",
  "archive.link": "Evenimente trecute",
  "fav.place.add": "Urmărește {name}",
  "fav.place.remove": "Nu mai urmări {name}",
  "fav.event.add": "Amintește-mi de {name}",
  "fav.event.remove": "Fără amintire pentru {name}",
  "fav.place.why": "Urmărește locurile care îți plac",
  "fav.event.why": "Primește o amintire cu o zi înainte",
  "fav.signInBody": "Intră ca să afli când apar evenimente noi și să primești amintiri.",
  "bell.label": "Notificări",
  "bell.labelUnread": "Notificări, {n} necitite",
  "bell.empty": "Nimic nou deocamdată.",
  "bell.newEvents_one": "{n} eveniment nou la {place}",
  "bell.newEvents_few": "{n} evenimente noi la {place}",
  "bell.newEvents_other": "{n} de evenimente noi la {place}",
  "bell.reminder": "Mâine: {title}, la {place}",
  "place.unlisted": "Nu mai apare pe hartă",
  "admin.title": "Administrare",
  "admin.review": "De revizuit",
  "admin.sources": "Surse",
  "admin.exit": "Înapoi la site",
  "admin.signedInAs": "Conectat ca {name}",
  "admin.signInTitle": "Intră ca administrator",
  "admin.signInBody": "Zona de administrare e doar pentru conturile de administrator CivicMap.",
  "admin.forbiddenTitle": "Nu ai acces aici",
  "admin.forbiddenBody": "Contul tău nu e cont de administrator CivicMap.",
  "admin.reviewLead": "Evenimentele preluate așteaptă aici. Nimic nu apare pe hartă până nu e acceptat.",
  "admin.buckets": "Categorii de revizuire",
  "admin.bucket.all": "Toate",
  "admin.bucket.quarantine": "Neclare",
  "admin.bucket.attention": "Fără loc",
  "admin.bucket.ambiguous": "Loc incert",
  "admin.bucket.changed": "Modificate",
  "admin.bucket.venue": "Loc nou",
  "admin.bucket.ready": "Gata",
  "admin.selected": "{n} selectate",
  "admin.selectAll": "Selectează tot ce se vede",
  "admin.select": "Selectează „{title}”",
  "admin.acceptSelected": "Acceptă selecția",
  "admin.rejectSelected": "Respinge selecția",
  "admin.accepted": "Acceptat: {accepted}.",
  "admin.acceptedSkipped": "Acceptat: {accepted}. {skipped} nu au încă un loc.",
  "admin.rejected": "Respinse: {n}.",
  "admin.emptyTitle": "Nimic de revizuit",
  "admin.emptyBody": "Rulează o actualizare din Surse.",
  "admin.col.event": "Eveniment",
  "admin.col.when": "Când",
  "admin.col.place": "Loc",
  "admin.col.state": "Stare",
  "admin.col.source": "Sursă",
  "admin.col.health": "Stare",
  "admin.col.lastRun": "Ultima rulare",
  "admin.col.actions": "Acțiuni",
  "admin.placeChosen": "Loc ales",
  "admin.newVenue": "Loc nou: {name}",
  "admin.close": "Închide",
  "admin.issues": "Nu a putut fi citit: {issues}",
  "admin.reviewReason": "De ce a revenit: {issues}",
  "admin.cancelled": "Sursa spune că evenimentul e anulat. Acceptarea îl închide.",
  "admin.venue": "Locație",
  "admin.address": "Adresă",
  "admin.price": "Preț",
  "admin.listing": "Anunțul",
  "admin.where": "Unde",
  "admin.geocoded": "Găsit după adresă",
  "admin.noLocation": "Nicio poziție încă. Alege un loc sau pune un pin.",
  "admin.pinHint": "Clic pe hartă pune un pin manual.",
  "admin.score": "potrivire {score}%",
  "admin.chosen": "Ales",
  "admin.useThisPlace": "Folosește locul",
  "admin.useThisPlaceNamed": "Folosește locul {name}",
  "admin.useThisPin": "Folosește pinul",
  "admin.accept": "Acceptă",
  "admin.acceptChange": "Acceptă modificarea",
  "admin.reject": "Respinge",
  "admin.needsPlace": "Alege întâi un loc.",
  "admin.sourcesLead": "Ce citește fiecare sursă și cum a mers ultima rulare.",
  "admin.refreshAll": "Actualizează tot",
  "admin.refresh": "Actualizează",
  "admin.refreshOne": "Actualizează {name}",
  "admin.refreshSummary":
    "{name}: {fetched} citite, {fresh} noi, {changed} modificate, {duplicates} duplicate, {attention} neclare, {stale} dispărute.",
  "admin.refreshFailed": "{name}: eroare ({error}).",
  "admin.noSources": "Nicio sursă încă",
  "admin.noSourcesBody": "Adaugă un flux iCal verificat mai jos.",
  "admin.health.never": "Nerulată",
  "admin.noVenueName": "Fără numele locului",
  "admin.until": "până la {time}",
  "search.chip": "„{q}”",
  "admin.health.ok": "OK",
  "admin.health.suspect": "Suspectă",
  "admin.health.error": "Eroare",
  "admin.lastCount": "{n} evenimente data trecută",
  "admin.lastSuccess": "ultima reușită {when}",
  "admin.enabled": "Activă",
  "admin.addSource": "Adaugă o sursă",
  "admin.addSourceHint": "Un flux iCal public, după ce i-ai citit condițiile de utilizare.",
  "admin.field.name": "Nume",
  "admin.field.slug": "Identificator (litere mici și cratime)",
  "admin.field.url": "Adresa fluxului (.ics)",
  "admin.field.city": "Oraș",
  "admin.add": "Adaugă",
  "admin.osmTitle": "Locuri din OpenStreetMap",
  "admin.osmLead": "Reîncarcă locurile publice ale unui oraș. Locurile vin direct, fără revizuire.",
  "admin.osmSync": "Sincronizează {city}",
  "admin.osmResult": "{city}: {upserted} locuri actualizate, dintre care {inserted} noi.",
  "admin.osmRetired":
    "{retired} locuri retrase (nu mai sunt în OSM), {unretired} readuse, {review} evenimente trimise la revizuire.",
  "admin.osmHeld":
    "Răspunsul ar fi retras {held} locuri, peste 10% din oraș, așa că nu a fost retras niciunul. Încearcă din nou mai târziu.",
  "about.title": "Despre date",
  "about.lead":
    "De unde vin locurile și evenimentele de pe hartă, sub ce licențe le folosim și cum ne poate cere o sursă să o scoatem.",
  "about.placesTitle": "Locurile",
  "about.places":
    "Parcurile, bibliotecile, muzeele și instituțiile publice vin din OpenStreetMap, o hartă făcută de voluntari și publicată sub Open Database License (ODbL). Le sincronizăm periodic, așa că o corectură făcută în OpenStreetMap ajunge și aici.",
  "about.mapTitle": "Harta",
  "about.mapCarto": "Imaginile hărții sunt de la CARTO, desenate din datele OpenStreetMap.",
  "about.mapOsm": "Imaginile hărții sunt servite de OpenStreetMap, din aceleași date.",
  "about.eventsTitle": "Evenimentele",
  "about.events":
    "Evenimentele vin doar de la publicatori publici primari: calendare municipale sau finanțate public și locurile însele. Fiecare e verificat de un om înainte să apară, își numește sursa și duce la anunțul original.",
  "about.publishers": "Publicatori aprobați:",
  "about.eventsSample":
    "Importul de evenimente e încă în lucru. Evenimentele afișate acum sunt exemple create pentru testarea aplicației, nu anunțuri reale.",
  "about.notTitle": "Ce nu facem",
  "about.notTickets":
    "Nu vindem bilete. Când sursa dă un link de bilete, îl afișăm și te trimitem acolo; altfel scrie „Fără link de bilete”.",
  "about.notAggregators":
    "Nu preluăm evenimente de la agregatoare comerciale ale căror condiții interzic reutilizarea.",
  "about.iabilet":
    "O integrare de probă cu iaBilet poate exista în versiunile de dezvoltare. Așteaptă permisiunea lor și e oprită în producție.",
  "about.removeTitle": "Scoaterea unei surse",
  "about.remove":
    "Dacă publici evenimente pe care le preluăm și nu vrei să apară aici, scrie-ne și le scoatem, fără întrebări.",
  "about.removeNoContact": "Adresa de contact pentru cereri de eliminare e în curs de stabilire.",
  "event.at": "la",
  "event.until": "până pe {date}",

  "group.today": "Azi",
  "group.tomorrow": "Mâine",
  "group.weekend": "În weekend",
  "group.later": "Mai târziu",

  "whatsOn.title": "Ce se întâmplă în {city}",
  "whatsOn.subtitle": "Tot ce urmează, la locurile din oraș.",
  "whatsOn.empty": "Nimic programat momentan",
  "whatsOn.emptyBody":
    "Evenimentele vin din calendarele publice ale organizatorilor și sunt rare. Harta rămâne utilă oricum.",

  "state.loading": "Se încarcă",
  "state.error": "Nu am putut încărca datele",
  "state.errorBody": "Verifică conexiunea și încearcă din nou.",
  "state.retry": "Încearcă din nou",
  "state.zeroTitle": "Niciun loc nu trece de filtre",
  "state.zeroBody": "Scoate un filtru ca să vezi mai multe.",
  "state.zeroLens": "Nimic {lens} în {city}",

  "map.recenter": "Centrează pe mine",
  "map.zoomIn": "Apropie",
  "map.zoomOut": "Depărtează",
  "map.locating": "Te caut…",
  "map.locationDenied": "Locația nu e disponibilă. Harta merge și fără ea.",
  "map.cluster": "{n} locuri. Apropie ca să le vezi",

  "theme.toggle": "Schimbă tema",
  "theme.light": "Luminos",
  "theme.dark": "Întunecat",
  "theme.system": "Ca sistemul",
  "lang.toggle": "Change language",

  "cat.park": "Parcuri",
  "cat.library": "Biblioteci",
  "cat.clinic": "Clinici",
  "cat.museum": "Muzee",
  "cat.townhall": "Primării",
  "cat.community_center": "Centre comunitare",
  "cat.education": "Educație",
  "cat.theater": "Teatre",
  "cat.sports": "Sport",
  "cat.cultural_center": "Centre culturale",
  "cat.other": "Altele",

  "cat.one.park": "Parc",
  "cat.one.library": "Bibliotecă",
  "cat.one.clinic": "Clinică",
  "cat.one.museum": "Muzeu",
  "cat.one.townhall": "Primărie",
  "cat.one.community_center": "Centru comunitar",
  "cat.one.education": "Educație",
  "cat.one.theater": "Teatru",
  "cat.one.sports": "Sport",
  "cat.one.cultural_center": "Centru cultural",
  "cat.one.other": "Alt loc public",

  "ev.concert": "Concert",
  "ev.theater": "Teatru",
  "ev.sport": "Sport",
  "ev.community": "Comunitate",
  "ev.festival": "Festival",
  "ev.exhibition": "Expoziție",
  "ev.workshop": "Atelier",
  "ev.other": "Eveniment",
};

const en: Dict = {
  brand: "CivicMap",
  "nav.map": "Map",
  "nav.whatsOn": "What's on",
  "nav.account": "Account",
  "nav.login": "Sign in",
  "nav.register": "Create account",
  "nav.settings": "Account settings",
  "nav.signOut": "Sign out",
  "nav.menu": "Menu",

  "auth.loginTitle": "Sign in",
  "auth.loginLead": "Sign in to your CivicMap account.",
  "auth.username": "Username",
  "auth.password": "Password",
  "auth.passwordHint": "At least {n} characters.",
  "auth.submitLogin": "Sign in",
  "auth.or": "or",
  "auth.withWard": "Sign in with Ward",
  "auth.noAccount": "No account yet?",
  "auth.registerLink": "Create one",
  "auth.registerTitle": "Create an account",
  "auth.registerLead": "A username and a password. No email. CivicMap doesn't ask for your address.",
  "auth.submitRegister": "Create account",
  "auth.haveAccount": "Already have an account?",
  "auth.loginLink": "Sign in",
  "auth.mailNote":
    "Notification emails come only through Ward. You can link a Ward account in settings; otherwise notifications show only in the bell.",

  "authError.invalid_credentials": "Wrong username or password.",
  "authError.too_many_attempts": "Too many attempts. Try again in {seconds} s.",
  "authError.invalid_username": "The username can't be empty or contain unusual spaces or invisible characters.",
  "authError.password_too_short": "The password needs at least 8 characters.",
  "authError.password_too_long": "The password is too long.",
  "authError.username_taken": "That username is taken.",
  "authError.network": "CivicMap isn't answering. Check your connection and try again.",
  "authError.access_denied": "Ward didn't let you in here. Ask the administrator for access.",
  "authError.ward_unavailable": "Ward is unreachable. Sign in with your CivicMap password.",
  "authError.ward_misconfigured": "Signing in with Ward isn't working right now. Sign in with your CivicMap password.",
  "authError.ward_session_ended": "Your Ward session ended. Sign in again.",
  "authError.invalid_callback": "Signing in through Ward didn't finish. Try again.",
  "authError.already_linked": "Your account already has a Ward account linked.",
  "authError.ward_account_in_use": "That Ward account is linked to another CivicMap account.",
  "authError.ward_account_mismatch": "Ward confirmed a different account from the one linked.",
  "authError.not_linked": "No Ward account is linked.",
  "authError.no_local_password": "Set a CivicMap password first, or you couldn't sign in any more.",
  "authError.reauthentication_required": "To set a password, confirm with Ward first.",
  "authError.unauthorized": "Your session ended. Sign in again.",
  "authError.unknown": "Something went wrong. Try again.",

  "settings.title": "Account settings",
  "settings.signedInAs": "Signed in as {name}",
  "settings.signInTitle": "Sign in to see your settings",
  "settings.signInBody": "Your password, your linked Ward account and your email are managed here.",
  "settings.usernameTitle": "Username",
  "settings.usernameLead":
    "The name you sign in with. Your favourites and notifications stay with you when you change it.",
  "settings.usernameLabel": "Username",
  "settings.usernameSave": "Change username",
  "settings.usernameChanged": "Username changed.",
  "settings.usernameSame": "That's already your username.",
  "settings.wrongPassword": "That isn't your password.",
  "settings.linkPasswordHint": "Type your CivicMap password to link a Ward account.",
  "settings.unlinkPasswordHint": "Type your CivicMap password to unlink the Ward account.",
  "settings.passwordTitle": "Password",
  "settings.passwordLead": "The password you sign in to CivicMap with. Changing it signs out your other sessions.",
  "settings.noPasswordLead":
    "Your account has no CivicMap password yet, so you sign in only with Ward. Set one so you can still get in when Ward isn't answering.",
  "settings.currentPassword": "Current password",
  "settings.newPassword": "New password",
  "settings.changePassword": "Change password",
  "settings.setPassword": "Set password",
  "settings.passwordChanged": "Password changed. Your other sessions were signed out.",
  "settings.passwordSet": "Password set. You can now sign in without Ward.",
  "settings.reauthenticate": "Confirm with Ward",
  "settings.reauthenticated": "Confirmed. Set your password now.",
  "settings.wardTitle": "Ward",
  "settings.wardOff": "Signing in with Ward isn't turned on here.",
  "settings.wardLinkedLead": "Your Ward account is linked. You can also use “Sign in with Ward”.",
  "settings.wardUnlinkedLead": "Link a Ward account to sign in with it and to get notification emails.",
  "settings.link": "Link Ward account",
  "settings.unlink": "Unlink Ward account",
  "settings.unlinkNeedsPassword": "Set a CivicMap password first, or you couldn't sign in after unlinking.",
  "settings.linked": "Ward account linked.",
  "settings.unlinked": "Ward account unlinked.",
  "settings.mailTitle": "Email",
  "settings.mailLinked": "You get notification emails through Ward, at the address confirmed there.",
  "settings.mailLocalOnly":
    "Your account has no Ward linked, so you get no emails. Notifications show only in the bell. CivicMap keeps no email addresses.",
  "settings.signOutTitle": "Sign out",
  "settings.signOut": "Sign out",
  "settings.signOutWard": "Sign out of Ward too",

  "city.label": "City",
  "city.change": "Change city",

  "search.placeholder": "Search for a place",
  "search.clear": "Clear search",
  "search.noMatch": "No place matches “{q}”",

  "filters.title": "Categories",
  "filters.all": "All",
  "filters.clear": "Clear filters",
  "filters.remove": "Remove the {filter} filter",
  "state.widenArea": "Without the drawn area: {places}.",
  "state.widenSearch": "Without the search: {places}.",
  "lens.bannerToday": "Only places with events today: {places}",
  "lens.bannerWeekend": "Only places with events this weekend: {places}",
  "lens.showAll": "Show all",
  "map.attribution": "Map sources",
  "filters.more": "+{n}",
  "filters.showLess": "Fewer",
  "filters.titleCount": "Categories, {n} active",
  "filters.moreLabel": "{n} more categories",
  "lens.chip": "When: {lens}",
  "place.expand": "Expand the place details",
  "place.collapse": "Collapse",
  "area.draw": "Draw an area",
  "area.tool": "How to draw",
  "area.freehand": "Freehand",
  "area.polygon": "Polygon",
  "area.hintFreehand": "Circle the area. Press and drag.",
  "area.hintPolygon": "Tap the map to place corners, then Done.",
  "area.undo": "Undo",
  "area.done": "Done",
  "area.cancel": "Cancel",
  "area.redraw": "Redraw",
  "area.chip": "Drawn area",
  "area.remove": "Remove the drawn area",
  "area.zeroTitle": "No place inside the drawn area",
  "area.cleared": "Your drawn area was cleared because it belonged to another city.",
  "count.inArea_one": "{n} place in this area",
  "count.inArea_other": "{n} places in this area",

  "lens.label": "When",
  "lens.today": "Today",
  "lens.weekend": "Weekend",
  "lens.all": "Anytime",

  "count.places_one": "{n} place",
  "count.places_other": "{n} places",
  "count.events_one": "{n} event",
  "count.events_other": "{n} events",
  "count.withEvents_one": "{n} with events",
  "count.withEvents_other": "{n} with events",

  "place.address": "Address",
  "place.hours": "Hours",
  "place.phone": "Phone",
  "place.website": "Website",
  "place.source": "Source",
  "place.sourceOsm": "OpenStreetMap",
  "place.sourceVenue": "From the organiser's calendar",
  "place.whatsOnHere": "What's on here",
  "place.directions": "Directions",
  "place.share": "Copy link",
  "place.shared": "Link copied",
  "place.shareManual": "Copy the link by hand",
  "place.shareManualBody": "Your browser blocked the clipboard. The link is selected. Copy it from here.",
  "place.close": "Close panel",
  "place.showAll": "Show all {n}",
  "place.showLess": "Show fewer",
  "place.openFull": "Open place page",
  "place.backToMap": "Back to the map",
  "place.onMap": "Show on map",

  "place.noEvents": "Nothing scheduled here",
  "place.noEventsBody":
    "The place stays on the map. Events are sparse and only appear once an organiser publishes them.",
  "place.noEventsLens": "Nothing {lens} here",
  "place.noEventsLensBody": "Try “Anytime” to see everything coming up.",

  "event.free": "Free entry",
  "event.tickets": "Tickets",
  "event.noTicketLink": "No ticket link",
  "event.source": "Source:",
  "nav.aboutData": "About the data",
  "nav.archive": "Archive",
  "archive.title": "Archive",
  "archive.subtitle": "What happened at public places, and where.",
  "archive.mine": "My past events",
  "archive.city": "All of {city}",
  "archive.mineSignIn": "Sign in to see your history",
  "archive.mineSignInBody": "Events you saved, and those at places you follow, show up here once they are over.",
  "archive.mineEmpty": "Nothing in your history yet",
  "archive.mineEmptyBody": "Save events or follow places. Once they are over, they show up here.",
  "archive.cityEmpty": "No past events recorded in {city} yet",
  "archive.cityEmptyBody": "Events show up here once they have ended.",
  "archive.more": "Show more",
  "archive.link": "Past events",
  "fav.place.add": "Follow {name}",
  "fav.place.remove": "Unfollow {name}",
  "fav.event.add": "Remind me of {name}",
  "fav.event.remove": "No reminder for {name}",
  "fav.place.why": "Follow the places you like",
  "fav.event.why": "Get a reminder the day before",
  "fav.signInBody": "Sign in to hear when new events appear, and to get reminders.",
  "bell.label": "Notifications",
  "bell.labelUnread": "Notifications, {n} unread",
  "bell.empty": "Nothing new yet.",
  "bell.newEvents_one": "{n} new event at {place}",
  "bell.newEvents_other": "{n} new events at {place}",
  "bell.reminder": "Tomorrow: {title}, at {place}",
  "place.unlisted": "No longer listed",
  "admin.title": "Admin",
  "admin.review": "Review queue",
  "admin.sources": "Sources",
  "admin.exit": "Back to the site",
  "admin.signedInAs": "Signed in as {name}",
  "admin.signInTitle": "Sign in as an admin",
  "admin.signInBody": "The admin area is for CivicMap admin accounts.",
  "admin.forbiddenTitle": "You don't have access here",
  "admin.forbiddenBody": "Your account isn't a CivicMap admin account.",
  "admin.reviewLead": "Ingested events wait here. Nothing reaches the map until it's accepted.",
  "admin.buckets": "Review buckets",
  "admin.bucket.all": "All",
  "admin.bucket.quarantine": "Unreadable",
  "admin.bucket.attention": "No place",
  "admin.bucket.ambiguous": "Unsure place",
  "admin.bucket.changed": "Changed",
  "admin.bucket.venue": "New venue",
  "admin.bucket.ready": "Ready",
  "admin.selected": "{n} selected",
  "admin.selectAll": "Select everything shown",
  "admin.select": "Select “{title}”",
  "admin.acceptSelected": "Accept selected",
  "admin.rejectSelected": "Reject selected",
  "admin.accepted": "Accepted: {accepted}.",
  "admin.acceptedSkipped": "Accepted: {accepted}. {skipped} still need a place.",
  "admin.rejected": "Rejected: {n}.",
  "admin.emptyTitle": "Nothing to review",
  "admin.emptyBody": "Run a refresh from Sources.",
  "admin.col.event": "Event",
  "admin.col.when": "When",
  "admin.col.place": "Place",
  "admin.col.state": "State",
  "admin.col.source": "Source",
  "admin.col.health": "Health",
  "admin.col.lastRun": "Last run",
  "admin.col.actions": "Actions",
  "admin.placeChosen": "Place chosen",
  "admin.newVenue": "New venue: {name}",
  "admin.close": "Close",
  "admin.issues": "Could not be read: {issues}",
  "admin.reviewReason": "Why it is back: {issues}",
  "admin.cancelled": "The source says this event is cancelled. Accepting ends it.",
  "admin.venue": "Venue",
  "admin.address": "Address",
  "admin.price": "Price",
  "admin.listing": "Listing",
  "admin.where": "Where",
  "admin.geocoded": "Found by address",
  "admin.noLocation": "No position yet. Pick a place or drop a pin.",
  "admin.pinHint": "Click the map to drop a manual pin.",
  "admin.score": "{score}% match",
  "admin.chosen": "Chosen",
  "admin.useThisPlace": "Use this place",
  "admin.useThisPlaceNamed": "Use {name}",
  "admin.useThisPin": "Use this pin",
  "admin.accept": "Accept",
  "admin.acceptChange": "Accept the change",
  "admin.reject": "Reject",
  "admin.needsPlace": "Pick a place first.",
  "admin.sourcesLead": "What each source reads, and how its last run went.",
  "admin.refreshAll": "Refresh all",
  "admin.refresh": "Refresh",
  "admin.refreshOne": "Refresh {name}",
  "admin.refreshSummary":
    "{name}: {fetched} read, {fresh} new, {changed} changed, {duplicates} duplicates, {attention} unreadable, {stale} gone.",
  "admin.refreshFailed": "{name}: failed ({error}).",
  "admin.noSources": "No sources yet",
  "admin.noSourcesBody": "Add a vetted iCal feed below.",
  "admin.health.never": "Never run",
  "admin.noVenueName": "No venue name",
  "admin.until": "until {time}",
  "search.chip": "“{q}”",
  "admin.health.ok": "OK",
  "admin.health.suspect": "Suspect",
  "admin.health.error": "Error",
  "admin.lastCount": "{n} events last time",
  "admin.lastSuccess": "last success {when}",
  "admin.enabled": "Enabled",
  "admin.addSource": "Add a source",
  "admin.addSourceHint": "A public iCal feed, once you have read its terms of use.",
  "admin.field.name": "Name",
  "admin.field.slug": "Key (lowercase and hyphens)",
  "admin.field.url": "Feed address (.ics)",
  "admin.field.city": "City",
  "admin.add": "Add",
  "admin.osmTitle": "Places from OpenStreetMap",
  "admin.osmLead": "Reload a city's public places. Places go straight in, with no review.",
  "admin.osmSync": "Sync {city}",
  "admin.osmResult": "{city}: {upserted} places updated, {inserted} of them new.",
  "admin.osmRetired": "{retired} places retired (no longer in OSM), {unretired} back, {review} events sent to review.",
  "admin.osmHeld":
    "This answer would have retired {held} places, more than 10% of the city, so none were. Try again later.",
  "about.title": "About the data",
  "about.lead":
    "Where the places and events on the map come from, the licences we use them under, and how a source can ask to be removed.",
  "about.placesTitle": "Places",
  "about.places":
    "Parks, libraries, museums and public institutions come from OpenStreetMap, a map made by volunteers and published under the Open Database License (ODbL). We sync them periodically, so a correction made in OpenStreetMap reaches this map too.",
  "about.mapTitle": "The map",
  "about.mapCarto": "Map tiles are by CARTO, drawn from OpenStreetMap data.",
  "about.mapOsm": "Map tiles are served by OpenStreetMap, from the same data.",
  "about.eventsTitle": "Events",
  "about.events":
    "Events come only from public primary publishers: municipal or publicly funded calendars and the venues themselves. Each is checked by a person before it appears, names its source and links to the original listing.",
  "about.publishers": "Approved publishers:",
  "about.eventsSample":
    "The event import is still being built. The events shown are samples made to test the app, not real listings.",
  "about.notTitle": "What we don't do",
  "about.notTickets":
    "We don't sell tickets. When a source gives a ticket link we show it and send you there; otherwise the event says “No ticket link”.",
  "about.notAggregators": "We don't take events from commercial aggregators whose terms forbid reuse.",
  "about.iabilet":
    "A proof-of-concept iaBilet integration may exist in development builds. It awaits their permission and is disabled in production.",
  "about.removeTitle": "Removing a source",
  "about.remove":
    "If you publish events we pick up and don't want them here, write to us and we take them down, no questions asked.",
  "about.removeNoContact": "The contact address for removal requests is still being set up.",
  "event.at": "at",
  "event.until": "until {date}",

  "group.today": "Today",
  "group.tomorrow": "Tomorrow",
  "group.weekend": "This weekend",
  "group.later": "Later",

  "whatsOn.title": "What's on in {city}",
  "whatsOn.subtitle": "Everything coming up, at places across the city.",
  "whatsOn.empty": "Nothing scheduled right now",
  "whatsOn.emptyBody": "Events come from organisers' public calendars and are sparse. The map is useful either way.",

  "state.loading": "Loading",
  "state.error": "Couldn't load this",
  "state.errorBody": "Check your connection and try again.",
  "state.retry": "Try again",
  "state.zeroTitle": "No place passes these filters",
  "state.zeroBody": "Remove a filter to see more.",
  "state.zeroLens": "Nothing {lens} in {city}",

  "map.recenter": "Centre on me",
  "map.zoomIn": "Zoom in",
  "map.zoomOut": "Zoom out",
  "map.locating": "Finding you…",
  "map.locationDenied": "Location unavailable. The map works without it.",
  "map.cluster": "{n} places. Zoom in to separate them",

  "theme.toggle": "Switch theme",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "theme.system": "System",
  "lang.toggle": "Schimbă limba",

  "cat.park": "Parks",
  "cat.library": "Libraries",
  "cat.clinic": "Clinics",
  "cat.museum": "Museums",
  "cat.townhall": "Town halls",
  "cat.community_center": "Community centres",
  "cat.education": "Education",
  "cat.theater": "Theatres",
  "cat.sports": "Sport",
  "cat.cultural_center": "Cultural centres",
  "cat.other": "Other",

  "cat.one.park": "Park",
  "cat.one.library": "Library",
  "cat.one.clinic": "Clinic",
  "cat.one.museum": "Museum",
  "cat.one.townhall": "Town hall",
  "cat.one.community_center": "Community centre",
  "cat.one.education": "Education",
  "cat.one.theater": "Theatre",
  "cat.one.sports": "Sport",
  "cat.one.cultural_center": "Cultural centre",
  "cat.one.other": "Public place",

  "ev.concert": "Concert",
  "ev.theater": "Theatre",
  "ev.sport": "Sport",
  "ev.community": "Community",
  "ev.festival": "Festival",
  "ev.exhibition": "Exhibition",
  "ev.workshop": "Workshop",
  "ev.other": "Event",
};

const DICTS: Record<Lang, Dict> = { ro, en };

function interpolate(template: string, vars?: Record<string, string | number>) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Look up a key. Falls back to Romanian, then to the key itself. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  /**
   * Plural form for a count. Romanian picks between one / few / other, which is
   * what produces "1 eveniment", "3 evenimente" and "24 de evenimente".
   */
  tn: (key: string, count: number, vars?: Record<string, string | number>) => string;
  /** 19:00 */
  time: (iso: string) => string;
  /** 4 sep. */
  dayMonth: (iso: string) => string;
  /** vineri, 4 septembrie */
  longDate: (iso: string) => string;
  /** Bucharest calendar day as YYYY-MM-DD, for grouping. */
  dayKey: (iso: string) => string;
}

const I18nContext = createContext<I18n | null>(null);

/**
 * Romanian is the default, unconditionally. Browser language is deliberately
 * ignored: the audience is residents of two Romanian cities, and a Romanian
 * with an English-locale phone should still land in Romanian. English is a
 * choice someone makes, and it is then remembered.
 */
function detectLang(): Lang {
  const stored = LocalStorage.get<string>(STORAGE_KEY);
  return stored === "en" ? "en" : "ro";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  // Start from the default on both the first client render and any prerender,
  // then settle to the stored/detected value — otherwise the markup React
  // builds and the markup it hydrates disagree.
  const [lang, setLangState] = useState<Lang>("ro");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the stored language is only known on the client, after the first render matches the prerender
    setLangState(detectLang());
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    LocalStorage.set(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  const value = useMemo<I18n>(() => {
    const dict = DICTS[lang];
    const plural = new Intl.PluralRules(lang);
    const timeFmt = new Intl.DateTimeFormat(lang, {
      timeZone: APP_TZ,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const dayMonthFmt = new Intl.DateTimeFormat(lang, {
      timeZone: APP_TZ,
      day: "numeric",
      month: "short",
    });
    const longFmt = new Intl.DateTimeFormat(lang, {
      timeZone: APP_TZ,
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    const keyFmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: APP_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const t = (key: string, vars?: Record<string, string | number>) => interpolate(dict[key] ?? ro[key] ?? key, vars);

    return {
      lang,
      setLang,
      t,
      tn: (key, count, vars) => {
        const form = plural.select(count);
        const raw = dict[`${key}_${form}`] ?? dict[`${key}_other`] ?? ro[`${key}_${form}`] ?? ro[`${key}_other`] ?? key;
        return interpolate(raw, { n: count, ...vars });
      },
      time: (iso) => timeFmt.format(new Date(iso)),
      dayMonth: (iso) => dayMonthFmt.format(new Date(iso)),
      longDate: (iso) => longFmt.format(new Date(iso)),
      dayKey: (iso) => keyFmt.format(new Date(iso)),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
