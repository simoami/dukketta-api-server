# Dukketta API Server (first generation)

The first Dukketta API, from 2018 to 2019. It was replaced by [dukketta-data-service](https://github.com/simoami/dukketta-data-service).

Dukketta is a financial forecasting SaaS. Users build a project for a company, model revenue, costs, financing and cash flows, and get P&L, balance sheet and cash-flow statements by month, quarter and year, with Excel export. Each customer organization is a tenant with its own members, roles and subdomain.

Stack: Node, LoopBack 3, MongoDB, SendGrid, PM2, Kubernetes (`k8s/`).

## Run locally

Requirements: Node 10, MongoDB.

1. Start MongoDB on `localhost:27017` with a `dukketta` database and user. Connection settings are in `server/datasources.json`.
2. Install and start:
   ```
   npm install
   npm start
   ```
   The API listens on port 3000, with the LoopBack explorer at http://localhost:3000/explorer.

Secrets were removed from this repository's history. Values shown as `***REMOVED***` must be supplied through environment variables or local config.

## Repositories

| Repo | Role |
| --- | --- |
| [dukketta-ui](https://github.com/simoami/dukketta-ui) | React front end: projects, model editors, report views |
| [dukketta-data-service](https://github.com/simoami/dukketta-data-service) | Core API (Node, TypeScript, Fastify, Postgres): tenants, auth, projects, statements |
| [dukketta-reporting-service](https://github.com/simoami/dukketta-reporting-service) | Python calculation engine that turns models into financial statements |
| [dukketta-export-service](https://github.com/simoami/dukketta-export-service) | Python service that exports reports to Excel |
| [dukketta-api-server](https://github.com/simoami/dukketta-api-server) | First-generation API (LoopBack, MongoDB), replaced by data-service |
| [dukketta-api-testing](https://github.com/simoami/dukketta-api-testing) | Postman/Newman API test suites for the calculation engine |

```
browser -> dukketta-ui -> data-service (Postgres, Redis) -> reporting-service
                                                         -> export-service
```

## License

MIT. See [LICENSE](LICENSE).
