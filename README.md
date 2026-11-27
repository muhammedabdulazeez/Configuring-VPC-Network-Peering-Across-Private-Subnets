# GCP VPC Network Peering — Interactive Lab & Architecture Showcase

An interactive technical portfolio project documenting and simulating **Google Cloud VPC Network Peering** between `mynetwork` (`10.128.0.0/9`) and `privatenet` (`172.16.0.0/24`, `172.20.0.0/24`).

## What Is Included

- **Interactive VPC Peering & Routing Sandbox**: Toggle `peering-1-2` and `peering-2-1` independently, watch GCP peering state transition (`Inactive` -> `Active`), inspect live dynamic route propagation (`peering-route-*`), and test private RFC 1918 vs External IP vs internal Compute Engine DNS pings.
- **CIDR Overlap Validator**: Test subnet IP ranges across networks to verify non-overlapping RFC 1918 address space before peering.
- **4-Stage Lab Walkthrough & Evidence Gallery**: Descriptive summaries, key architectural rules, `gcloud` CLI equivalents, and captured Google Cloud Console & SSH terminal screenshots from the completed lab.

## Run Locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects Vite (`npm run build`, output directory `dist`) via `vercel.json`.
