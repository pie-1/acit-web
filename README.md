# ACIT Club Website

The official website of **ACME Club of IT (ACIT)** — *Together for IT*.

A full-stack MERN application for managing and showcasing club activities, events, projects, team members, meetings, and gallery.

## Features

- Public pages: Home, Team, Events, Projects, Gallery, Meetings, and Fun Zone.
- Admin dashboard with role-based access control.
- CRUD management for club content.
- Cloudinary image uploads.
- Interactive event calendar.
- Team hierarchy with custom display ordering.
- Dark and light themes with animations.
- Interactive UI and cinematic loading effects.
- Dockerized deployment with Nginx reverse proxy.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 |
| Animations | Framer Motion, Canvas, tsparticles |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Image Storage | Cloudinary |
| Deployment | Docker, Docker Compose, Nginx |

## Project Structure

```text
acit-web/
├── client/
│   ├── public/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml
└── README.md
```

## Getting Started

### 1. Clone Repository

```bash
git clone https://github.com/pie-1/acit-web.git
cd acit-web
```

### 2. Install Dependencies

```bash
npm install
npm install --prefix client
npm install --prefix server
```

### 3. Configure Environment Variables

Create `server/.env`:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/acit_club
JWT_SECRET=your_jwt_secret
ADMIN_SECRET=your_admin_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

For local frontend development, create `client/.env` if needed:

```env
VITE_API_URL=http://localhost:5001/api
```

### 4. Start MongoDB

```bash
sudo systemctl start mongod
```

Alternatively, use MongoDB Atlas.

### 5. Run Application

**Local Development**

Terminal 1:

```bash
cd server && npm run dev
```

Terminal 2:

```bash
cd client && npm run dev
```

**Docker**

```bash
docker compose up -d --build
```

Access the application:

- Frontend (local): http://localhost:5173
- Backend (local): http://localhost:5001
- Docker: http://localhost

## User Roles

| Role | Permissions |
|---|---|
| Member | View content, post memes, upvote, create events and projects |
| President | Manage team and club activities |
| Research Lead | Manage research projects and meeting notes |
| Event Lead | Manage events |
| Webmaster | Manage website content |
| Finance Lead | Manage financial records |
| Admin | Full access and invite key management |

## Team Hierarchy

Members are displayed in the following order:

1. President
2. Vice-President
3. Secretary
4. Joint Secretary
5. Treasurer
6. Club Chairs
7. Executive Members
8. Chair Members
9. General Members

Custom ordering is available through the **Display Order** field.

## First Admin Setup

1. Open `/register`.
2. Register using the configured `ADMIN_SECRET`.
3. Log in.
4. Access `/admin`.
5. Generate invite keys for other members.

## Docker Commands

| Action | Command |
|---|---|
| Build and run | `docker compose up -d --build` |
| View logs | `docker compose logs -f` |
| Stop containers | `docker compose down` |
| Remove containers, images and volumes | `docker compose down --rmi all --volumes` |

### Docker Architecture

- **acit-backend:** Node.js and Express API on port 5001.
- **acit-frontend:** Nginx serving the React production build.
- **Nginx:** Proxies `/api` requests to the backend.
- **Port:** Application accessible through port 80.

## Cloud Deployment

### Frontend — Vercel

Build command:

```bash
npm run build
```

Environment variable:

```env
VITE_API_URL=https://your-backend.onrender.com/api
```

### Backend — Render

- Build command: `npm install`
- Start command: `node server.js`
- Configure all backend environment variables in Render.

## Testing

Use Postman to test the API.

**Register**

```http
POST /api/auth/register
```

**Login**

```http
POST /api/auth/login
```

Use the returned JWT token for authenticated requests.

## Contributing

Contributions from ACIT members are welcome.

```bash
git checkout -b feat/your-feature
git add .
git commit -m "feat: add your feature"
git push origin feat/your-feature
```

Open a Pull Request to contribute.

## License

MIT License © ACME Club of IT (ACIT).

---

**Built with ❤️ by the ACIT Community.**