# SAN Dental design preview

The current Render deployment is a free static preview for reviewing the website design. It serves `site-template/index.html` and the local images from `public/img`.

## Render Static Site

- Build command: `npm run build:preview`
- Publish directory: `render-preview`

The static preview does not run forms, click analytics, Google Sheets, or the admin panel. These features remain in the full application source and are not needed to view the design.

## Local preview build

Use Node.js 22.13 or newer.

```sh
npm run build:preview
```

The generated `render-preview` folder is ignored by Git and can be served locally with any static file server.
