# Developer Task

## Project
- Project Name: product-specifications-api
- Project Path: /home/pandson/echo-architect-artifacts/product-specifications-api-033020261627

## User Requirements
You need to expose an API for accessing product specifications such as product name, category, brand etc. from the database. The data will be in JSON format and will have a flexible schema. Additionally, create sample data and save it in the dynamodb database. Trigger API endpoint to retrieve sample data.

## Specifications
Read the following specification files for full details:
- Requirements: /home/pandson/echo-architect-artifacts/product-specifications-api-033020261627/specs/requirements.md
- Design: /home/pandson/echo-architect-artifacts/product-specifications-api-033020261627/specs/design.md
- Tasks: /home/pandson/echo-architect-artifacts/product-specifications-api-033020261627/specs/tasks.md

## Task
Build the complete AWS solution using CDK (TypeScript) with:
1. DynamoDB table for product specifications with flexible JSON schema
2. Lambda function (Node.js) handling GET /products, GET /products/{productId}, POST /products
3. API Gateway REST API
4. Sample data seeding via CDK custom resource (at least 5 products)
5. Deploy the stack and trigger the API endpoint to retrieve sample data
6. Create PROJECT_SUMMARY.md in the project root folder when complete
