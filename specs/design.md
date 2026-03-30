# Technical Design Document

## Introduction

This document describes the technical architecture for the Product Specifications API. The system exposes a REST API via Amazon API Gateway, backed by AWS Lambda functions written in Node.js, with Amazon DynamoDB as the data store. Infrastructure is managed with AWS CDK.

## Architecture Overview

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│  API Client  │──────▶│  API Gateway     │──────▶│  Lambda      │──────▶│  DynamoDB    │
│              │◀──────│  (REST API)      │◀──────│  (Node.js)   │◀──────│  Table       │
└──────────────┘       └──────────────────┘       └──────────────┘       └──────────────┘
```

## Components

### 1. Amazon API Gateway (REST API)

- Exposes the public REST API endpoints.
- Routes:
  - `GET /products` → List all products
  - `GET /products/{productId}` → Get product by ID
  - `POST /products` → Create a new product
- Provides request validation and throttling.
- CORS enabled for local frontend development.

### 2. AWS Lambda (Node.js Runtime)

A single Lambda function handles all API routes using event-based routing on the HTTP method and path.

- **Runtime:** Node.js 20.x
- **Handler logic:**
  - `GET /products` — Scans the DynamoDB table and returns all items.
  - `GET /products/{productId}` — Queries DynamoDB by partition key and returns the item or 404.
  - `POST /products` — Validates required fields, generates a UUID for `productId`, writes to DynamoDB, and returns the created item.
- **Environment Variables:**
  - `TABLE_NAME` — Name of the DynamoDB table (injected by CDK).

### 3. Amazon DynamoDB

- **Table Name:** `ProductSpecifications`
- **Partition Key:** `productId` (String) — UUID generated on creation.
- **Billing Mode:** PAY_PER_REQUEST (on-demand) for simplicity.
- **Schema:** Flexible — each item stores the full JSON document. Required attributes are `productId`, `productName`, `category`, and `brand`. Additional attributes are stored as-is.

#### Sample Item Structure

```json
{
  "productId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "productName": "Wireless Mouse",
  "category": "Electronics",
  "brand": "TechBrand",
  "color": "Black",
  "weight": "85g",
  "connectivity": "Bluetooth 5.0"
}
```

### 4. Sample Data Seeder (CDK Custom Resource)

- A CDK `AwsCustomResource` triggers a DynamoDB `BatchWriteItem` call at deploy time.
- Seeds at least 5 sample product records with diverse categories and flexible attributes.
- Runs only on stack creation/update (not on delete).

### 5. AWS CDK (Infrastructure as Code)

- Single CDK stack containing:
  - DynamoDB table
  - Lambda function
  - API Gateway REST API with resource and method definitions
  - IAM roles/policies granting Lambda read/write access to DynamoDB
  - Custom resource for sample data seeding
- **Language:** TypeScript

## Sequence Diagrams

### List All Products

```
Client          API Gateway        Lambda           DynamoDB
  │                 │                 │                 │
  │  GET /products  │                 │                 │
  │────────────────▶│                 │                 │
  │                 │  Invoke Lambda  │                 │
  │                 │────────────────▶│                 │
  │                 │                 │   Scan Table    │
  │                 │                 │────────────────▶│
  │                 │                 │   Items[]       │
  │                 │                 │◀────────────────│
  │                 │  200 + JSON     │                 │
  │                 │◀────────────────│                 │
  │  200 + JSON     │                 │                 │
  │◀────────────────│                 │                 │
```

### Get Product by ID

```
Client              API Gateway        Lambda           DynamoDB
  │                     │                 │                 │
  │ GET /products/{id}  │                 │                 │
  │────────────────────▶│                 │                 │
  │                     │  Invoke Lambda  │                 │
  │                     │────────────────▶│                 │
  │                     │                 │  GetItem(id)    │
  │                     │                 │────────────────▶│
  │                     │                 │  Item / null    │
  │                     │                 │◀────────────────│
  │                     │  200/404 + JSON │                 │
  │                     │◀────────────────│                 │
  │  200/404 + JSON     │                 │                 │
  │◀────────────────────│                 │                 │
```

### Create Product

```
Client              API Gateway        Lambda           DynamoDB
  │                     │                 │                 │
  │ POST /products      │                 │                 │
  │ {body}              │                 │                 │
  │────────────────────▶│                 │                 │
  │                     │  Invoke Lambda  │                 │
  │                     │────────────────▶│                 │
  │                     │                 │  Validate body  │
  │                     │                 │  Generate UUID  │
  │                     │                 │  PutItem(item)  │
  │                     │                 │────────────────▶│
  │                     │                 │  Success        │
  │                     │                 │◀────────────────│
  │                     │  201 + JSON     │                 │
  │                     │◀────────────────│                 │
  │  201 + JSON         │                 │                 │
  │◀────────────────────│                 │                 │
```

## Technology Stack

| Component        | Technology                  |
|------------------|-----------------------------|
| API Layer        | Amazon API Gateway (REST)   |
| Compute          | AWS Lambda (Node.js 20.x)  |
| Database         | Amazon DynamoDB             |
| IaC              | AWS CDK (TypeScript)        |
| Runtime          | Node.js                     |

## Project Structure

```
product-specifications-api-033020261627/
├── specs/
│   ├── requirements.md
│   ├── design.md
│   └── tasks.md
├── src/
│   └── lambda/
│       └── index.mjs
├── cdk-app/
│   ├── bin/
│   │   └── app.ts
│   ├── lib/
│   │   └── product-specifications-stack.ts
│   ├── cdk.json
│   ├── tsconfig.json
│   └── package.json
└── README.md
```

## Key Design Decisions

1. **Single Lambda function** — Keeps the architecture simple; routes are handled via event path/method parsing inside the handler.
2. **DynamoDB on-demand billing** — No capacity planning needed for a prototype; scales automatically.
3. **Flexible schema** — DynamoDB's schemaless nature naturally supports varying product attributes without migrations.
4. **CDK Custom Resource for seeding** — Ensures sample data is available immediately after deployment without a separate script.
5. **No authentication** — This is a prototype; authentication is out of scope.
