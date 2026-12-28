# Costa Rica Guest Tools

[Open the collection](https://jojoswrld.github.io/costa-rica-guest-tools/) · [Ver en español](https://jojoswrld.github.io/costa-rica-guest-tools/?lang=es)

I work in hospitality in La Fortuna, Costa Rica. These tools grew out of questions that come up at the concierge desk. Can we eat before the shuttle gets here? What can we see if the volcano is covered in cloud? Which receipts still need attention?

Each tool works in English and Spanish. Guests can open a link on their phone without an account.

## A day in La Fortuna

| When | Tool | Try it |
| --- | --- | --- |
| Before arrival | [Primera Noche](https://jojoswrld.github.io/costa-rica-guest-tools/primera/) | Set the breakfast times in **Host**, then copy a guest link. Try a [Spanish arrival card with two breakfast options](https://jojoswrld.github.io/costa-rica-guest-tools/primera/?slots=0700-0800&lang=es) and enter a 7:45 am pickup. |
| Planning a visit | [Volcán](https://jojoswrld.github.io/costa-rica-guest-tools/volcan/) | Switch to the north side to see why Arenal looks like two cones. Share the [forest walk for a cloudy day](https://jojoswrld.github.io/costa-rica-guest-tools/volcan/?view=north&year=1992&trail=forest). |
| Coordinating the trip | [Mañana](https://jojoswrld.github.io/costa-rica-guest-tools/manana/) | Turn a pasted itinerary into a printable plan or a single day for WhatsApp. |
| Checking out | [The Departure Desk](https://jojoswrld.github.io/costa-rica-guest-tools/departure/) | Work backwards from a pickup and checkout deadline. Open a [sample guest ticket](https://jojoswrld.github.io/costa-rica-guest-tools/departure/?lang=en#guest=1&out=660&ride=630&min=30,0,20,10,10) with a 10:30 am ride and an 11 am checkout. |
| Heading home | [Postales](https://jojoswrld.github.io/costa-rica-guest-tools/postales/) | Send home a piece of the trip as an illustrated postcard. |

## Behind the desk

[**Caja · Try the petty cash workflow**](https://jojoswrld.github.io/costa-rica-guest-tools/caja/)

I use a form and a spreadsheet to keep small property purchases organized. Caja recreates that process with fictional records. Each submission goes into a property ledger. Expenses already reimbursed are set aside, and missing receipts stay visible.

Try adding the missing receipt for pool towels. The amount ready to request changes from ₡18,650 to ₡27,450. Open the draft to see the two property subtotals. Reset the example to try another scenario. The demo has no connection to a live spreadsheet or email account.

## [Mañana · Costa Rica Itinerary Builder](https://jojoswrld.github.io/costa-rica-guest-tools/manana/)

Paste a schedule, add pickup points and turn the whole trip into a PDF. For a quick evening update, download a single day as an image or copy the plan into WhatsApp.

Try this in **Paste the plan** and select **Build itinerary**.

```text
Day 1 – La Fortuna
7:30 AM – Breakfast on the terrace
9:00 AM – Rainforest walk
Meeting point: Villa entrance
Bring: Water and a light rain jacket

Day 2 – Arenal
8:00 AM – Lake lookout
Afternoon – Free time
```

## [Postales · Costa Rica Postcard Maker](https://jojoswrld.github.io/costa-rica-guest-tools/postales/)

Pick Arenal, Guanacaste, Monteverde or Manuel Antonio. Choose daylight, golden hour or night, write a greeting and save a 2400 × 1600 PNG. Use **Shuffle** to see another composition.

## En español

- [Primera Noche](https://jojoswrld.github.io/costa-rica-guest-tools/primera/?lang=es) reúne los datos de llegada y el pedido de desayuno en un mensaje para el anfitrión.
- [Volcán](https://jojoswrld.github.io/costa-rica-guest-tools/volcan/?lang=es) permite comparar dos vistas del Arenal y elegir un sendero según los intereses de cada persona.
- [Antes de salir](https://jojoswrld.github.io/costa-rica-guest-tools/departure/?lang=es) calcula a qué hora empezar a prepararse para el traslado o la salida.
- [Caja](https://jojoswrld.github.io/costa-rica-guest-tools/caja/?lang=es) muestra cómo un gasto pasa del formulario a la solicitud de reembolso. Todos los datos del ejemplo son ficticios.
- [Mañana · Creador de itinerarios](https://jojoswrld.github.io/costa-rica-guest-tools/manana/?lang=es) organiza las actividades, los horarios y los puntos de encuentro. Descarga el viaje completo en PDF o comparte un día por WhatsApp.
- [Postales · Creador de postales](https://jojoswrld.github.io/costa-rica-guest-tools/postales/?lang=es) te permite elegir un paisaje, escribir un saludo y guardar la ilustración en PNG.

## How it works

Each tool is a self-contained `index.html` with embedded styles, scripts and artwork. Download the raw file from its directory and open it in a browser. No build step, API key or package installation is needed. Shared links open the GitHub Pages edition, so following one requires internet access.

Guest answers stay in the tab. A Primera Noche link includes only the offered slots or the no-breakfast setting and language. A departure link contains times and durations. A Volcán link carries the selected view, year, trail and language. Anyone with a link can see those settings. Copy and review a message before sending it. No app sends messages, confirms a booking or checks live trail conditions.

The [Red Sismológica Nacional](https://rsn.ucr.ac.cr/index.php/component/content/article/arenal?catid=22), [SINAC and ICT visitor guide](https://www.sinac.go.cr/ES/turismo/Brochure%20ICT/Parque%20Nacional%20Volc%C3%A1n%20Arenal.pdf) and [Costa Rica Tourism Board](https://www.visitcostarica.com/things-to-do/volcanoes) informed the Arenal guide. It uses illustrated profiles. Check access with park staff before visiting.

## Testing

Run the tests with Node.js 22 or newer from the repository root.

```sh
node --test
```

The tests exercise the scripts inside the published pages. They cover breakfast and pickup timing, guest links, checkout across midnight, receipt eligibility, reimbursement totals and bilingual drafts.

## Typefaces

Pages with embedded fonts carry their copyright notices and the SIL Open Font License 1.1. The collection uses Figtree, Yeseva One, Shrikhand, Jost, Cabin and Limelight.
