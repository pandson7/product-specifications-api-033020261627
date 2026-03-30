# Implementation Plan

- [ ] 1. Initialize CDK project
    - Run `npx cdk init app --language typescript` in the `cdk-app/` directory
    - Install dependencies: `aws-sdk`, `uuid`
    - Configure `cdk.json` and `tsconfig.json`
    - _Requirements: 1.1, 2.1, 3.1, 4.1_

- [ ] 2. Create DynamoDB table in CDK stack
    - Define a DynamoDB table named `ProductSpecifications` with partition key `productId` (String)
    - Set billing mode to PAY_PER_REQUEST
    - Enable removal policy DESTROY for easy cleanup
    - Write unit test to verify table is created with correct key schema and billing mode
    - _Requirements: 5.1, 5.2_

- [ ] 3. Implement Lambda handler for product API
    - Create `src/lambda/index.mjs` with route handling for GET /products, GET /products/{productId}, and POST /products
    - Implement `GET /products`: scan DynamoDB table and return all items as JSON array
    - Implement `GET /products/{productId}`: get item by partition key, return 200 with item or 404 if not found
    - Implement `POST /products`: validate required fields (productName, category, brand), generate UUID for productId, put item in DynamoDB, return 201 with created item
    - Support flexible schema by passing through all additional JSON attributes
    - Return proper error responses (400 for validation errors, 500 for server errors)
    - Write unit tests for each route handler covering success and error cases
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 3.1, 3.2, 3.3, 5.1, 5.2, 6.1, 6.2_

- [ ] 4. Define Lambda function and API Gateway in CDK stack
    - Create Lambda function resource pointing to `src/lambda/index.mjs` with Node.js 20.x runtime
    - Pass `TABLE_NAME` environment variable to Lambda
    - Create REST API in API Gateway with `/products` resource and `{productId}` child resource
    - Add GET and POST methods on `/products`, GET method on `/products/{productId}`
    - Grant Lambda read/write permissions on the DynamoDB table
    - Enable CORS on API Gateway
    - Write unit test to verify API Gateway routes and Lambda integration are configured correctly
    - _Requirements: 1.1, 1.3, 2.1, 3.1_

- [ ] 5. Seed sample data into DynamoDB via CDK custom resource
    - Define at least 5 sample product records with diverse categories, brands, and flexible attributes (e.g., weight, dimensions, color, material, connectivity)
    - Create an `AwsCustomResource` in CDK that calls DynamoDB `BatchWriteItem` on create/update
    - Ensure the custom resource depends on the DynamoDB table
    - Write unit test to verify sample data records are well-formed and the custom resource is defined
    - _Requirements: 4.1, 4.2, 5.1_

- [ ] 6. Deploy and validate
    - Run `cdk synth` to verify CloudFormation template generation
    - Run `cdk deploy` to deploy the stack
    - Invoke `GET /products` endpoint to verify sample data is returned
    - Invoke `GET /products/{productId}` with a valid ID to verify single product retrieval
    - Invoke `POST /products` with a new product JSON body to verify creation
    - Invoke `GET /products/{productId}` with an invalid ID to verify 404 response
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 3.1, 3.2, 4.1, 6.1, 6.2_
