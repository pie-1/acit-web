
# ACIT Club Website

The official website of **ACME Club of IT (ACIT)** — *Together for IT*.

A full-stack MERN application built to manage and showcase the club's team, events, projects, meeting resources, and fun zone.

## Features

- Public pages: Home, Team, Events, Projects, Meetings, and Fun Zone.
- Admin dashboard for managing users, invite keys, and finances.
- Content management for events, projects, team members, meeting notes, memes, and games.
- Cloudinary integration for image uploads.
- Interactive event calendar with daily event previews.
- Role-based access control for admins and members.
- Dark and light mode with animated transitions.
- Interactive UI with animations, particle effects, and magnetic buttons.
- Terminal-style boot loader with skip support.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 |
| Animations | Framer Motion, Canvas |
| HTTP Client | Axios |
| Icons | React Icons |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Image Storage | Cloudinary |
| Notifications | React Hot Toast |

## Project Structure

```text
acit-web/
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── config/
│       ├── context/
│       ├── pages/
│       ├── routes/
│       └── utils/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/acme-acit/acit-web.git
cd acit-web
```

### 2. Install Dependencies

```bash
npm install
npm install --prefix client
npm install --prefix server
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

**server/.env**

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/acit_club
JWT_SECRET=your_super_secret_jwt_key
ADMIN_SECRET=your_admin_secret_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Optionally, create a `.env` file inside the `client` directory.

**client/.env**

```env
VITE_API_URL=http://localhost:5001/api
```

### 4. Start MongoDB

Make sure MongoDB is installed and running locally.

```bash
sudo systemctl start mongod
```

### 5. Run the Application

```bash
npm run dev
```

The application will be available at:

- Frontend: http://localhost:5173
- Backend: http://localhost:5001

## First Admin Setup

1. Open `/register`.
2. Register using the `ADMIN_SECRET` configured in your server environment.
3. Log in with your account.
4. Access the admin dashboard at `/admin`.

## Database

**Local Development**

The application uses a local MongoDB database.

```text
mongodb://127.0.0.1:27017/acit_club
```

**Production**

For production, you can use [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas).

Create a cluster, configure a database user, and update `MONGO_URI` with your Atlas connection string.

## Design System

| Element | Value |
|---|---|
| Brand Teal | `#0F8A85` |
| Brand Orange | `#D35400` |
| Brand Navy | `#0A192F` |
| Dark Background | `#0A0E14` |
| Light Background | `#F8F9FB` |

**Typography**

- Headings: Space Grotesk
- Body: Inter
- Monospace: JetBrains Mono

## User Roles & Permissions

| Role | Permissions |
|---|---|
| Member | View content, post memes, upvote, create events and projects |
| President | Manage team and club activities |
| Research Lead | Manage research projects and meeting notes |
| Event Lead | Manage events |
| Webmaster | Manage website content |
| Finance Lead | Manage finance records |
| Admin | Full access and invite key management |

## Testing

You can test the backend using Postman.

**Register**

```http
POST /api/auth/register
```

Example body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "inviteCode": "your_admin_secret_key"
}
```

**Login**

```http
POST /api/auth/login
```

Save the returned JWT token for authenticated requests.

## Deployment

**Frontend**

Deploy using Vercel or Netlify.

```bash
cd client
npm run build
```

Set the production environment variable:

```env
VITE_API_URL=https://your-backend-url/api
```

**Backend**

Deploy using Render or Railway.

- Build command: `npm install`
- Start command: `node server.js`
- Configure all environment variables from `server/.env`.
- Update the frontend API URL with your deployed backend URL.

## Contributing

Contributions from ACIT members are welcome.

1. Create a feature branch.
2. Commit your changes.
3. Push your branch.
4. Open a Pull Request.

```bash
git checkout -b feat/your-feature
git add .
git commit -m "feat: add your feature"
git push origin feat/your-feature
```

## License

MIT License © ACME Club of IT (ACIT).

---

**Built with ❤️ by the ACIT Community.**
