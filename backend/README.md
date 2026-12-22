# Vertex Studios

A premium photography and cinematic films studio website with a Node.js + Express backend and vanilla frontend.

## Project Overview

Vertex Studios is a production-ready photography portfolio website with:
- Homepage, About, Services, Portfolio, Packages, Testimonials, Booking, Contact
- Admin login and dashboard for bookings, contact messages, and testimonials
- REST API with MongoDB/Mongoose models
- Premium black and gold UI design
- Responsive layout and SEO features

## Features

- Stylish homepage hero and content sections
- Portfolio filtering and lightbox
- Booking and contact form submissions to backend API
- Admin dashboard for managing bookings, contact messages, testimonials
- SEO metadata, canonical URLs, Open Graph and Twitter cards
- Floating WhatsApp button
- Client-side validation and server-side API validation

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express, MongoDB, Mongoose
- Other: dotenv, cors, Font Awesome, Google Fonts

## Folder Structure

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
│   ├── js/
│   │   ├── admin.js
│   │   ├── config.js
│   │   └── main.js
│   ├── about.html
│   ├── contact.html
│   ├── index.html
│   ├── packages.html
│   ├── portfolio.html
│   ├── services.html
│   └── testimonials.html
├── .gitignore
└── README.md

## Installation

1. Clone the repository or copy files into your workspace.
2. Install dependencies:
   cd backend
   npm install

## Environment Variables

Create a `.env` file in `backend/` with:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vertex_studios
ADMIN_USERNAME=admin
ADMIN_PASSWORD=changeMe123
ADMIN_TOKEN=dev-demo-token
CLIENT_URL=http://localhost:5000
```

## Running Locally

Start MongoDB, then run:

cd backend
npm run dev

Visit `http://localhost:5000`.

## Customization

- Update `frontend/js/config.js` with real contact details, social links, and canonical URL.
- Replace placeholder images in `frontend/images/`.
- Change package pricing and testimonial text directly in HTML.
- Update `ADMIN_USERNAME` and `ADMIN_PASSWORD` in backend `.env`.

## How to Add Photos

Add image files to `frontend/images/` and update image sources in HTML pages.

## How to Change Contact Details

Update `frontend/js/config.js` and the placeholder text in HTML.

## How to Change WhatsApp

Update `whatsappNumber` in `frontend/js/config.js` and any hardcoded links if needed.

## API Documentation

### Bookings
- POST `/api/bookings`
- GET `/api/bookings` (admin)
- GET `/api/bookings/:id` (admin)
- PATCH `/api/bookings/:id` (admin)
- DELETE `/api/bookings/:id` (admin)

### Contact
- POST `/api/contact`
- GET `/api/contact` (admin)
- DELETE `/api/contact/:id` (admin)

### Testimonials
- GET `/api/testimonials`
- POST `/api/testimonials` (admin)
- DELETE `/api/testimonials/:id` (admin)

## Admin Dashboard

Visit `/admin/login.html` and use the admin credentials from your `.env`.

## Deployment

- Set `NODE_ENV=production`.
- Use a secure MongoDB connection string.
- Configure HTTPS behind a proxy.
- Store credentials in environment variables.

## Security Recommendations

For production, add:
- Password hashing
- JWT or secure session handling
- HTTP-only cookies
- CSRF protection
- Rate limiting
- Role-based authorization
- HTTPS
- Input sanitization and output encoding
