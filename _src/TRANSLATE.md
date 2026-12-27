# Translating the guides

Source: `_src/i18n/en.json`. Write `_src/i18n/<code>.json` with **exactly the same keys and
structure**, values translated. Codes: de fr es it nl pl tr ja ko id pt-br zh fa.

These pages are technical setup guides for people configuring home security cameras. Write the
way a good local tech site would: natural, precise, and in an informal register where that's
normal for tech how-tos (du in German, tu is NOT normal in French how-tos, so use vous). For
Japanese use です/ます, for Korean 합니다/해요 style consistently. Spanish is read in Spain AND
Mexico, so use neutral Spanish (no vosotros, no regional slang). pt-br is Brazilian Portuguese.

## Keep exactly as they are
- `{placeholders}` such as `{brand}`, `{platform}`, `{applies}`, `{lookup}`, `{count}`, `{home}`, `{date}`.
- HTML tags and entities: `<strong>`, `<a href="{lookup}">`, `<code>`, `&lt;u&gt;` and so on. Translate
  the text between tags, keep the tags.
- Every URL, `rtsp://…` address, stream path (`/Streaming/Channels/101`, `/h264Preview_01_main`…),
  `ffprobe …` command, port and number, IP address, file name and model number.
- Brand and product names (Reolink, Hikvision, SADP, go2rtc, MediaMTX, Home Assistant, ONVIF, RTSP,
  NVR, PoE, H.265…).
- **ProSight's own button and menu names** stay in English, because the app's screens are in
  English: `Settings → Camera Pairing`, `Pair`, `Add by RTSP URL`, `Manual setup (advanced)`. You may
  add a short translation in brackets after the English, e.g. `<strong>Settings → Camera Pairing</strong>
  (Einstellungen → Kamera-Kopplung)`.
- **Camera makers' menu paths** (e.g. `Configuration → Network → Advanced Settings → Integration
  Protocol`) stay in English as written, because they differ by firmware language; you may add a
  translation in brackets after the first mention in a step.

## Fill in
- `ui.appEnglish` is empty in English. Set it to one sentence in your language meaning
  "The app's menus are in English."
- `titles`: translate only the joining word ("HiLook and HiWatch" → "HiLook und HiWatch"); keep
  brand names. You may omit titles that don't change.
- `procs.*.ports`: translate only words like "not", "plain", "legacy firmware only".
- `cloud`: translate the descriptions, keeping the code-like parts.

## Don't
- Don't add, drop or merge steps: each `steps` array must keep the same number of items, in order.
- Don't add claims, soften warnings or drop caveats. Capitalised warnings like OFF or NOT may become
  bold-free emphasis in your language (keep them uppercase if that's natural, otherwise plain).
- Don't translate the text of `en.json` itself or touch any other file.

## Check
Run `node _src/check-i18n.js <code>` from `C:\Projects\dimitec-guides` and fix everything it reports
until it prints `OK`. Then run `node _src/build.js` and skim one page, for example `<code>/reolink/index.html`.
