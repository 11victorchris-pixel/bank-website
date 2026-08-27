# Vicboss Bank

Responsive frontend banking experience for Vicboss Bank. This project is a frontend demo and does not provide real banking authentication, account access, or data storage.

## Run Locally

Start the Vite development server and open the sign-in page at `/sign-in.html` for the intended demo flow. The form leads to the homepage after the user submits it. The homepage also redirects visitors who do not have the demo access flag.

For deployment, publish the generated `dist/` directory rather than the project source directory. The Vite configuration preserves the `public/` folder inside `dist/`, and the configured relative base supports deployment at a domain root or subdirectory.

For the Vite workflow, install Node.js and npm, then run:

```text
npm install
npm run dev
```

The production command is:

```text
npm run build
```

## Project Structure

```text
food/
|-- index.html              Homepage shell
|-- sign-in.html            Demo access and contact form
|-- public/                 Local logo, favicon, manifest, and image assets
|-- src/css/styles.css      Homepage styles
|-- src/css/sign-in.css     Sign-in styles
|-- src/js/main.js          Homepage markup and interactions
|-- src/js/sign-in.js       Sign-in form and WhatsApp action
|-- package.json             Vite scripts and dependencies
|-- vite.config.js           Vite configuration
|-- task.md                  Completed project checklist
`-- food.md                  Original project brief
```

## Contact Routing

- Phone: `+2347079057773`
- Email: `88victorchris@gmail.com`
- WhatsApp: `https://wa.me/2347079057773`

The complaint form opens WhatsApp with the customer details and complaint prefilled. The optional sign-in contact action opens a user-reviewed WhatsApp message containing the submitted contact details. The sign-in button itself goes directly to the homepage. The career form is a frontend-only demonstration and does not store data.

## Important Limitations

- `sessionStorage` is only a demo gate and is not secure authentication.
- WhatsApp opens visibly and the user must review and send the message.
- Sensitive banking information must not be collected through this frontend or sent through WhatsApp.
- The homepage uses external Unsplash images and the Lucide CDN when internet access is available.