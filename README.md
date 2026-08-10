# devKit

<p align="center">
  <strong>Build your Linux environment in one click.</strong><br />
  Filter by area · search · pick stacks · generate a Bash script for Ubuntu.
</p>

<p align="center">
  <a href="https://lcs-marinho.github.io/devKit_/"><img src="https://img.shields.io/badge/demo-GitHub%20Pages-e91e8c?style=flat-square" alt="Demo" /></a>
  <a href="https://github.com/lcs-marinho/devKit_"><img src="https://img.shields.io/badge/GitHub-devKit__-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://angular.dev/"><img src="https://img.shields.io/badge/Angular-20-dd0031?style=flat-square&logo=angular&logoColor=white" alt="Angular" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <img src="https://img.shields.io/badge/Ubuntu-Bash-E95420?style=flat-square&logo=ubuntu&logoColor=white" alt="Ubuntu" />
</p>

<p align="center">
  <img src="docs/preview.png" alt="devKit — area filters, search, and stack catalog" width="100%" />
</p>

---

## What it is

**devKit** is a Bash script generator for Ubuntu. Filter by area (Frontend, Backend, DevOps, Tools), search by name, pick what you need, and the app builds a single `script.sh` — ready to copy, download, and run.

Everything runs in the browser: no backend, no login.

## How to use

1. Open [devKit](https://lcs-marinho.github.io/devKit_/) · source on [GitHub](https://github.com/lcs-marinho/devKit_)
2. Use the **tabs** only to filter the catalog (they do not select stacks)
3. **Search** by name to find stacks quickly
4. Check the stacks on the cards
5. **Copy** or **download** `script.sh`
6. On Ubuntu:

```bash
chmod +x script.sh
./script.sh
```

## Catalog

| Area | Examples |
| --- | --- |
| **Shared** | Node.js (includes npm; appears in Frontend and Backend) |
| **Frontend** | Angular CLI, React (Vite), Ionic |
| **Backend** | SDKMAN (Temurin JDK 17/21/25, default 21), PHP + Composer (native/Docker), PostgreSQL (native/Docker) |
| **DevOps** | Docker, Kubernetes (minikube or kind/Docker), AWS CLI (native/Docker), LocalStack (CLI or container) |
| **Tools** | VS Code, Cursor, IntelliJ, Sublime, Claude Code, GitHub Copilot, OpenCode, DBeaver, pgAdmin 4 (desktop/Docker), Insomnia, Postman, Bruno, Logseq (MD 0.10.15 or DB), Obsidian (native/Via Docker), Capacities, Zsh (+ Oh My Zsh/plugins), Fish (+ Fisher/plugins) |

Catalog files live in `src/app/data/stacks/` — one per area plus `shared` for common stacks.

Card extras (after selecting):
- **Plugins / frameworks** — e.g. Oh My Zsh and plugins for Zsh; Fisher and plugins for Fish
- **Install mode** — on machine or Via Docker (when the stack provides `scriptDocker`)
- **Versions** — e.g. JDK 17/21/25 via SDKMAN; Logseq MD vs DB

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

### Useful scripts

| Command | Description |
| --- | --- |
| `npm start` | Dev server |
| `npm run build` | Production build |
| `npm run build:gh` | GitHub Pages build (`baseHref` `/devKit_/`) |
| `npm test` | Unit tests |

## Tech stack

- Angular 20 + TypeScript
- Client-side script generation (`script-generator`)
- Modular catalog by area (`data/stacks/*`)
- Track filter + name search
- Pixel / typewriter UI (Press Start 2P + IBM Plex Sans)

## License

Personal / educational use. Generated scripts are the responsibility of whoever runs them — review before using `sudo`.
