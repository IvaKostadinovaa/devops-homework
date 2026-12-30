# Visit Counter - Docker & Docker Compose

## Project Description

A simple web application developed using Node.js, Express and
PostgreSQL. The application counts page visits and stores the
total number of visits in the database. It also displays the
application status, database connection status and current version.

The application and database run in separate Docker containers
managed by Docker Compose.

## Running the Application

### Prerequisites

Docker and Docker Compose must be installed.

### 1. Configure environment variables

Create a `.env` file in the project root using `.env.example`
as a template and set the database credentials.

### 2. Build and start the containers

```bash
docker compose up --build -d
```

### 3. Check the container status

```bash
docker compose ps
```

### 4. Open the application

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Stop the application

```bash
docker compose down
```

## Docker Image Size

The size of the application image is checked using:

```bash
docker images visit-counter --format table
```

Output:

```text
REPOSITORY      TAG       IMAGE ID       CREATED          SIZE
visit-counter   1.0.0     ef00533d2b24   16 minutes ago   175MB
```

![Docker image size](assets/image-size.png)

The application image size is 175 MB, which is below
the required limit of 200 MB.

## Application Screenshot

![Visit Counter Application](assets/application.png)

## Data Persistence

The following recording shows that the visit count is kept after
`docker compose down` and `docker compose up`.

![Data persistence demo](assets/demo.gif)

Before the containers are removed the count is 14. After they are
started again the count is 15, because opening the page adds one visit.
The data is preserved because it is stored in the named volume `pgdata`.

## GitHub Container Registry

The application image is published in
[GitHub Container Registry](https://github.com/IvaKostadinovaa/devops-homework/pkgs/container/visit-counter)
with the version tag `1.0.0`:

```bash
docker pull ghcr.io/ivakostadinovaa/visit-counter:1.0.0
```
