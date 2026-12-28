# upi-deeplink

[![CI](https://github.com/neerajroshan6/upi-deeplink/actions/workflows/ci.yml/badge.svg)](https://github.com/neerajroshan6/upi-deeplink/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/upi-deeplink)](https://www.npmjs.com/package/upi-deeplink) [![license](https://img.shields.io/npm/l/upi-deeplink)](https://github.com/neerajroshan6/upi-deeplink/blob/main/LICENSE) [![node](https://img.shields.io/node/v/upi-deeplink)](https://www.npmjs.com/package/upi-deeplink) [![GitHub](https://img.shields.io/badge/GitHub-neerajroshan6%2Fupi--deeplink-181717?logo=github)](https://github.com/neerajroshan6/upi-deeplink)

Builds and parses `upi://pay` URIs, renders UPI QR codes, and opens UPI apps from React Native and the browser.

```sh
npm install upi-deeplink
```

| Import | Contents | Dependencies |
|---|---|---|
| `upi-deeplink` | `buildUpiUri`, `parseUpiUri`, `formatAmount`, `isValidVpa`, `withScheme`, `parseUpiAppResponse` | none |
| `upi-deeplink/qr` | `upiQrSvg`, `upiQrDataUrl` | `qrcode` |
| `upi-deeplink/web` | `isUpiCapableDevice`, `choosePresentation`, `openUpiLink` | none |
| `upi-deeplink/react-native` | `openUpiApp`, `hasUpiApp` | `react-native` (peer) |

## Build and parse

```ts
import { buildUpiUri, parseUpiUri } from "upi-deeplink";

const uri = buildUpiUri({ pa: "merchant@bank", pn: "Example Insurance", am: 499, tr: "ORD-1042", tn: "Premium ORD-1042" });
// upi://pay?pa=merchant@bank&pn=Example%20Insurance&am=499.00&cu=INR&tn=Premium%20ORD-1042&tr=ORD-1042

parseUpiUri(uri); // { pa, pn, am: "499.00", cu: "INR", tn, tr }
```

- `pa` and `pn` are required. `am` and `mam` are formatted to 2 decimals and must be positive. `mc` must be 4 digits, and `cu` must be `INR`.
- Leave out `am` to let the payer enter the amount.
- Values are percent-encoded, except `@`, because some UPI apps reject `%40`. A `+` is treated as a literal plus when parsing (RFC 3986), not as a space.
- `extra` passes other parameters such as `mode`, `orgid` or `mid` through unchanged. It cannot override the known parameters.
- Invalid input throws `UpiUriError` with a `code`: `INVALID_VPA`, `MISSING_NAME`, `INVALID_AMOUNT`, `INVALID_MCC`, `INVALID_CURRENCY` or `INVALID_URI`.

## QR codes

```ts
import { upiQrSvg, upiQrDataUrl } from "upi-deeplink/qr";

const svg = await upiQrSvg({ pa: "merchant@bank", pn: "Example Insurance", am: 499 }); // inline SVG
const png = await upiQrDataUrl(uri, { width: 320 }); // <img src> or RN <Image source={{ uri: png }} />
```

The default error correction is `M` with a 2-module quiet zone.

## Web

```ts
import { choosePresentation, openUpiLink } from "upi-deeplink/web";

const view = choosePresentation(params); // { kind: "link" } on phones, { kind: "qr" } on desktop
button.onclick = () => openUpiLink(view.uri); // call from a user gesture
```

## React Native

```ts
import { openUpiApp } from "upi-deeplink/react-native";

const result = await openUpiApp(params); // "opened" | "no_app"
```

`canOpenURL` only works once the app declares the schemes:

- **Android 11+**, in `AndroidManifest.xml`:
  ```xml
  <queries>
    <intent>
      <action android:name="android.intent.action.VIEW" />
      <data android:scheme="upi" />
    </intent>
  </queries>
  ```
- **iOS**: add `upi`, plus any app scheme you pass as `scheme`, to `LSApplicationQueriesSchemes` in `Info.plist`.

`Linking` cannot return the UPI app's result. A native module that uses `startActivityForResult` on Android gets back a `txnId=...&Status=...` string, which `parseUpiAppResponse` reads.

## Confirm payments on the server

A deep link or QR code is an unsigned request that the payer's app can edit, including the amount. `"opened"`, a page returning to focus, and the string `parseUpiAppResponse` reads are all client-controlled. Mark an order paid only after your server confirms it via your PSP or gateway status API or a signed webhook. See `payment-dedupe` for the webhook side.

Direct payee VPAs (P2P) and P2M collection without a registered merchant arrangement have NPCI and bank limits. Check your PSP agreement before using this for merchant payments.

## Releasing

Releases run from GitHub Actions with [changesets](https://github.com/changesets/changesets) and npm trusted publishing. Nobody publishes from a laptop, and there is no npm token in the repo.

1. With your change, run `npx changeset`, pick patch, minor or major, describe the change, and commit the generated file.
2. On push to `main`, the Release workflow opens or updates a "chore: version packages" PR with the version bump and CHANGELOG entry.
3. Merging that PR publishes to npm with provenance and creates a GitHub release.

## License

MIT
