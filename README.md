# Aravind Tanneri — Portfolio

https://github.com/user-attachments/assets/1e3ce120-b42e-4476-88b6-8d72777d3af8

A small corner of the internet to document what I'm learning, building, and experimenting with.
Built with **React** and **Tailwind CSS**, with a terminal-inspired interface.

### What's inside

* Projects I've built
* Competitive programming
* Skills and technologies I'm exploring
* Education and experience
* A few things I'm currently working on

I'm still learning, so this portfolio will probably change quite a bit over time.

### Tech

* React
* Tailwind CSS
* JavaScript
* Vite

### Architecture

```mermaid
flowchart LR
  Main[main.jsx] --> App[App.jsx]
  App --> Navbar & Hero & Projects & Experience & About & Contact
  Data["src/data/*.json"] --> Hero & Projects & Experience & About
  Assets["src/assets/*"] --> Hero & Projects & About
```

### Run locally

```bash
git clone https://github.com/Aravind-tanneri/portfolio-website.git
cd portfolio-website
npm install
npm run dev
```

Built while learning, one commit at a time.
