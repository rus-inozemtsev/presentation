# Presentation

Presentations of Plotno for partners and investors, available at <https://presentation.plotno.by>. Each presentation has its own address.

| Address     | Contents                                                                     |
| ----------- | ---------------------------------------------------------------------------- |
| `/template` | Template on the example of Sontsa. The formats, terms and prices are samples |

## Structure

- `site/<name>/index.html` is a presentation, one `section` per slide. To make a new one, copy `site/template`.
- `site/styles.css` has the fonts and the size of a slide: `rem` depends on the window, so a slide keeps its proportions on any screen.
- `site/deck.js` turns the slides with the keys and the buttons. A swipe is the scrolling of the browser.
- In the portrait orientation the page asks to rotate the device.

## Commands

- `bun run build` writes the site to `dist`
- `bun run check` runs the linter and checks the formatting

A push to `main` deploys the site through Dokploy.

## License

[PolyForm Strict 1.0.0](LICENSE) with [additional permissions](ADDITIONAL-PERMISSIONS.md). The font Commissioner is under the [SIL Open Font License](site/fonts/OFL.txt).
