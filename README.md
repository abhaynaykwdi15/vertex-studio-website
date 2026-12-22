# Vertex Studios Website

A production-ready photography studio website for Vertex Studios featuring a premium black and gold design, responsive frontend, Node.js backend, MongoDB database, and admin dashboard.

## Project Overview

This project includes:
- Responsive marketing website with homepage, about, services, portfolio, packages, testimonials, booking, and contact pages
- Photo gallery filtering and fullscreen lightbox experience
- Booking enquiry form (`/api/bookings`) and contact form (`/api/contact`)
- Admin login and dashboard for managing bookings, contact messages, and testimonials
- SEO support with meta tags, Open Graph, Twitter card, `robots.txt`, and `sitemap.xml`
- Floating WhatsApp contact button with centralized configuration
- Vanilla JavaScript, HTML5, CSS3 frontend
- Node.js, Express.js, MongoDB, Mongoose backend

## Folder Structure

```
vertex-studios/
├── backend/
│   ├── package.json
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── admin/
│   │   ├── dashboard.html
│   │   └── login.html
│   ├── css/
│   │   ├── admin.css
│   │   └── styles.css
│   ├── images/
│   │   ├── about-photo.svg
│   │   ├── favicon.svg
│   │   ├── gallery-1.svg
│   │   ├── gallery-2.svg
│   │   ├── gallery-3.svg
│   │   ├── gallery-4.svg
│   │   ├── gallery-5.svg
│   │   ├── gallery-6.svg
│   │   ├── hero-photo.svg
│   │   ├── insta-1.svg
│   │   ├── insta-2.svg
│   │   ├── insta-3.svg
│   │   ├── insta-4.svg
│   │   ├── service-1.svg
│   │   ├── service-2.svg
│   │   ├── service-3.svg
│   │   ├── service-4.svg
│   │   ├── service-5.svg
│   │   └── service-6.svg
│   ├── js/
│   │   ├── admin.js
│   │   ├── config.js
│   │   ├── main.js
│   │   └── site.js
│   ├── about.html
│   ├── booking.html
│   ├── contact.html
│   ├── index.html
│   ├── packages.html
│   ├── portfolio.html
│   ├── services.html
│   ├── testimonials.html
│   ├── 404.html
│   ├── robots.txt
│   └── sitemap.xml
├── .gitignore
└── README.md
```

## Installation

1. Open a terminal in the project root.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

## Environment Variables

Create a `.env` file in `backend/` with these values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vertex_studios
ADMIN_USERNAME=admin
ADMIN_PASSWORD=changeMe123
ADMIN_TOKEN=dev-demo-token
CLIENT_URL=http://localhost:5000
```

## Running the Project

Start MongoDB, then run:

```bash
cd backend
npm run dev
```

Open the site at `http://localhost:5000`.

## Customization

### Contact Details
Update `frontend/js/config.js`:
- `phoneNumber`
- `emailAddress`
- `whatsappNumber`
- `instagramHandle`
- `facebookUrl`
- `youtubeUrl`
- `address`
- `googleMapsUrl`
- `canonicalUrl`

### Images
Replace SVG placeholder files in `frontend/images/` with your own images.

### Admin Credentials
Update `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_TOKEN` in `backend/.env`.

### WhatsApp Button
The WhatsApp button uses `SITE_CONFIG.whatsappNumber` in `frontend/js/config.js`.

## API Endpoints

### Bookings
- `POST /api/bookings`
- `GET /api/bookings` (admin)
- `GET /api/bookings/:id` (admin)
- `PATCH /api/bookings/:id` (admin)
- `DELETE /api/bookings/:id` (admin)

### Contact
- `POST /api/contact`
- `GET /api/contact` (admin)
- `DELETE /api/contact/:id` (admin)

### Testimonials
- `GET /api/testimonials`
- `POST /api/testimonials` (admin)
- `DELETE /api/testimonials/:id` (admin)

### Admin
- `POST /api/admin/login`

## Admin Dashboard

Visit `frontend/admin/login.html` and log in using the admin credentials from `.env`.

## Deployment

- Set `NODE_ENV=production`.
- Use a secure MongoDB connection string.
- Configure HTTPS and secure headers.
- Store secrets in environment variables.

## Security Notes

This demo project includes basic authentication for admin routes. For production, implement:
- hashed passwords
- secure sessions / JWTs
- HTTP-only cookies
- CSRF protection
- rate limiting
- role-based authorization
- HTTPS
- full input sanitization

## Notes

The site uses placeholder content, images, and pricing values. Replace placeholders with real business details before launch.
