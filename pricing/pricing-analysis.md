# AWS Pricing Estimation Report

## Product Specifications API

**Date:** March 30, 2026  
**Region:** US East (N. Virginia) — us-east-1  
**Pricing Model:** On-Demand  
**Currency:** USD

---

## 1. Architecture Summary

| Component | AWS Service | Configuration |
|-----------|-------------|---------------|
| API Layer | Amazon API Gateway (REST API) | 3 routes: GET /products, GET /products/{id}, POST /products |
| Compute | AWS Lambda (Node.js 20.x) | Single function, event-based routing |
| Database | Amazon DynamoDB | On-Demand (PAY_PER_REQUEST), partition key: productId |
| IaC | AWS CDK (TypeScript) | No runtime cost |

---

## 2. Unit Pricing (US East — N. Virginia)

### 2.1 Amazon API Gateway (REST API)

| Dimension | Unit Price | Tier |
|-----------|-----------|------|
| API Calls | $3.50 per million requests | First 333M requests/month |
| API Calls | $2.80 per million requests | Next 667M requests/month |
| API Calls | $2.38 per million requests | Next 19B requests/month |

### 2.2 AWS Lambda

| Dimension | Unit Price | Tier |
|-----------|-----------|------|
| Requests | $0.20 per million requests | All requests |
| Compute (Duration) | $0.0000166667 per GB-second | First 6B GB-seconds/month |
| Compute (Duration) | $0.0000150000 per GB-second | Next 9B GB-seconds/month |

**Free Tier (first 12 months):** 1M requests/month + 400,000 GB-seconds/month

### 2.3 Amazon DynamoDB (On-Demand Mode)

| Dimension | Unit Price | Notes |
|-----------|-----------|-------|
| Read Request Units (RRU) | $0.125 per million RRUs | 1 RRU = 1 strongly consistent read up to 4 KB |
| Write Request Units (WRU) | $0.625 per million WRUs | 1 WRU = 1 write up to 1 KB |
| Data Storage | $0.25 per GB-month | First 25 GB free (free tier) |

---

## 3. Usage Scenarios & Cost Estimates

### Assumptions

- **Lambda memory:** 128 MB (0.125 GB) — sufficient for simple CRUD operations
- **Average Lambda execution time:** 100 ms per invocation
- **Average item size:** ~500 bytes (well under 1 KB write / 4 KB read thresholds)
- **Read/Write ratio:** 80% reads (GET), 20% writes (POST) — typical for a product catalog API
- **Each API Gateway request triggers exactly 1 Lambda invocation**
- **GET /products (Scan):** Consumes 1 RRU per 4 KB of data scanned. For small datasets, ~1 RRU per call
- **GET /products/{id}:** 1 RRU per call (strongly consistent read)
- **POST /products:** 1 WRU per call
- **No API Gateway caching enabled** (not in the design)
- **No data transfer costs included** (assumed minimal for API responses)

---

### 3.1 Low Usage Scenario

**Profile:** Development/prototype — 10,000 API requests per month

| Metric | Value |
|--------|-------|
| Total API Requests | 10,000/month |
| Read Requests (80%) | 8,000 |
| Write Requests (20%) | 2,000 |
| Data Storage | ~0.01 GB |

#### Cost Breakdown

| Service | Calculation | Monthly Cost |
|---------|-------------|-------------|
| **API Gateway** | 10,000 requests × $3.50/1M = $0.035 | **$0.04** |
| **Lambda — Requests** | 10,000 × $0.20/1M = $0.002 | **$0.00** |
| **Lambda — Compute** | 10,000 × 0.1s × 0.125 GB = 125 GB-s × $0.0000166667 = $0.002 | **$0.00** |
| **DynamoDB — Reads** | 8,000 RRU × $0.125/1M = $0.001 | **$0.00** |
| **DynamoDB — Writes** | 2,000 WRU × $0.625/1M = $0.00125 | **$0.00** |
| **DynamoDB — Storage** | 0.01 GB (within 25 GB free tier) | **$0.00** |
| | | |
| **TOTAL** | | **$0.04** |

> **Note:** At this usage level, most costs fall within AWS Free Tier (first 12 months). Effective cost is essentially **$0.00/month** with Free Tier.

---

### 3.2 Medium Usage Scenario

**Profile:** Small production workload — 500,000 API requests per month

| Metric | Value |
|--------|-------|
| Total API Requests | 500,000/month |
| Read Requests (80%) | 400,000 |
| Write Requests (20%) | 100,000 |
| Data Storage | ~1 GB |

#### Cost Breakdown

| Service | Calculation | Monthly Cost |
|---------|-------------|-------------|
| **API Gateway** | 500,000 × $3.50/1M = $1.75 | **$1.75** |
| **Lambda — Requests** | 500,000 × $0.20/1M = $0.10 | **$0.10** |
| **Lambda — Compute** | 500,000 × 0.1s × 0.125 GB = 6,250 GB-s × $0.0000166667 = $0.104 | **$0.10** |
| **DynamoDB — Reads** | 400,000 RRU × $0.125/1M = $0.05 | **$0.05** |
| **DynamoDB — Writes** | 100,000 WRU × $0.625/1M = $0.0625 | **$0.06** |
| **DynamoDB — Storage** | 1 GB (within 25 GB free tier) | **$0.00** |
| | | |
| **TOTAL** | | **$2.06** |

---

### 3.3 High Usage Scenario

**Profile:** Production workload at scale — 10,000,000 API requests per month

| Metric | Value |
|--------|-------|
| Total API Requests | 10,000,000/month |
| Read Requests (80%) | 8,000,000 |
| Write Requests (20%) | 2,000,000 |
| Data Storage | ~10 GB |

#### Cost Breakdown

| Service | Calculation | Monthly Cost |
|---------|-------------|-------------|
| **API Gateway** | 10,000,000 × $3.50/1M = $35.00 | **$35.00** |
| **Lambda — Requests** | 10,000,000 × $0.20/1M = $2.00 | **$2.00** |
| **Lambda — Compute** | 10,000,000 × 0.1s × 0.125 GB = 125,000 GB-s × $0.0000166667 = $2.08 | **$2.08** |
| **DynamoDB — Reads** | 8,000,000 RRU × $0.125/1M = $1.00 | **$1.00** |
| **DynamoDB — Writes** | 2,000,000 WRU × $0.625/1M = $1.25 | **$1.25** |
| **DynamoDB — Storage** | 10 GB (within 25 GB free tier) | **$0.00** |
| | | |
| **TOTAL** | | **$41.33** |

---

## 4. Monthly Cost Summary

| Scenario | API Requests/Month | Estimated Monthly Cost | Estimated Annual Cost |
|----------|-------------------|----------------------|---------------------|
| **Low (Dev/Prototype)** | 10,000 | **$0.04** | **$0.48** |
| **Medium (Small Prod)** | 500,000 | **$2.06** | **$24.72** |
| **High (Prod at Scale)** | 10,000,000 | **$41.33** | **$495.96** |

---

## 5. Cost Distribution by Service (High Usage Scenario)

| Service | Monthly Cost | % of Total |
|---------|-------------|-----------|
| Amazon API Gateway | $35.00 | 84.7% |
| AWS Lambda | $4.08 | 9.9% |
| Amazon DynamoDB | $2.25 | 5.4% |
| **Total** | **$41.33** | **100%** |

> **Key Insight:** API Gateway is the dominant cost driver at ~85% of total spend. This is typical for serverless REST API architectures.

---

## 6. AWS Free Tier Benefits

The following free tier allowances apply (first 12 months for new accounts):

| Service | Free Tier Allowance | Monthly Savings at Medium Usage |
|---------|--------------------|---------------------------------|
| AWS Lambda | 1M requests + 400,000 GB-seconds/month | ~$0.20 |
| Amazon DynamoDB | 25 GB storage + 25 RCU + 25 WCU (provisioned) | ~$0.00 (storage only) |
| API Gateway | 1M REST API calls/month (first 12 months) | ~$1.75 |

**With Free Tier (Medium Scenario):** ~$0.11/month (vs. $2.06 without)

---

## 7. Cost Optimization Recommendations

### Immediate Actions

1. **Consider HTTP API instead of REST API** — HTTP API pricing is $1.00/million requests (vs. $3.50/million for REST API), a 71% reduction on the largest cost component. If you don't need REST API-specific features (request validation, API keys, usage plans), switch to HTTP API.

2. **Right-size Lambda memory** — Start at 128 MB and monitor with Lambda Power Tuning. For simple DynamoDB CRUD, 128 MB is typically sufficient.

3. **Enable API Gateway response caching** — For the `GET /products` endpoint (list all), caching can dramatically reduce Lambda invocations and DynamoDB reads. A 0.5 GB cache costs $0.02/hr ($14.40/month) but could eliminate 80%+ of backend calls at high usage.

### Best Practices

4. **Use DynamoDB eventually consistent reads** — If the application can tolerate slightly stale data on reads, eventually consistent reads cost half the RRUs (effectively halving read costs).

5. **Implement pagination on GET /products** — The current design uses a DynamoDB Scan, which reads the entire table. As data grows, this becomes expensive. Implement pagination with `Limit` and `LastEvaluatedKey`.

6. **Monitor with AWS Cost Explorer** — Set up billing alerts at $5, $25, and $50 thresholds to catch unexpected usage spikes.

7. **Consider DynamoDB provisioned capacity** — If traffic patterns become predictable, provisioned capacity with auto-scaling can be 50-75% cheaper than on-demand at sustained high usage.

---

## 8. Exclusions & Limitations

The following are **not included** in this estimate:

- Data transfer costs (inter-region, internet egress)
- CloudWatch Logs storage and ingestion costs from Lambda
- AWS CDK / CloudFormation execution costs (free)
- IAM costs (free)
- Route 53 or custom domain costs
- WAF or Shield costs
- Development, testing, and CI/CD pipeline costs
- Tax and applicable surcharges

---

## 9. Pricing Data Sources

| Service | Source | Effective Date |
|---------|--------|---------------|
| Amazon API Gateway | AWS Price List API (AmazonApiGateway) | November 2025 |
| AWS Lambda | AWS Price List API (AWSLambda) | March 2026 |
| Amazon DynamoDB | AWS Price List API (AmazonDynamoDB) | July 2025 |

**Disclaimer:** Pricing is based on publicly available AWS pricing data at the time of analysis. Actual costs may vary based on usage patterns, data transfer, and AWS pricing changes. Always verify current pricing on the [AWS Pricing page](https://aws.amazon.com/pricing/).
